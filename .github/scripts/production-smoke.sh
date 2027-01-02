#!/usr/bin/env bash
# Post-deploy production smoke checks for Gebya.
#
# Verifies the deployed frontend shell + security headers, API database
# readiness, and one safe critical API flow: OTP request validation. The OTP
# call deliberately sends an invalid phone number, so it exercises routing,
# JSON parsing and validation without sending a real Telegram/SMS message.
set -uo pipefail

WEB_URL="${GEBYA_WEB_URL:-https://gebya-notebook-addis-gebya.vercel.app}"
API_URL="${GEBYA_API_URL:-https://gebya-notebook-addis-api-server.vercel.app}"
ATTEMPTS="${SMOKE_ATTEMPTS:-8}"
DELAY="${SMOKE_DELAY_SECONDS:-15}"

failures=0
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

fail() {
  echo "::error::$1"
  failures=$((failures + 1))
}

pass() {
  echo "ok - $1"
}

# fetch URL HEADERS_OUT BODY_OUT [METHOD] [BODY]
# Retries on 000/5xx/404 so a fresh Vercel deployment can finish propagating.
fetch() {
  local url="$1" headers="$2" body="$3" method="${4:-GET}" data="${5:-}"
  local attempt code
  for attempt in $(seq 1 "$ATTEMPTS"); do
    if [ "$method" = "POST" ]; then
      code="$(curl -sS -m 20 -D "$headers" -o "$body" -w '%{http_code}' \
        -X POST -H 'Content-Type: application/json' --data "$data" "$url" 2>"$tmp/curl.err" || true)"
    else
      code="$(curl -sS -m 20 -D "$headers" -o "$body" -w '%{http_code}' "$url" 2>"$tmp/curl.err" || true)"
    fi
    retry=false
    case "$code" in
      000|5*|429) retry=true ;;
      404) [ "$method" = "GET" ] && retry=true ;;
    esac
    if [ "$retry" = false ]; then
      echo "$code"
      return 0
    fi
    echo "  attempt $attempt/$ATTEMPTS for $url returned HTTP ${code:-000}; retrying in ${DELAY}s" >&2
    if [ "$attempt" -lt "$ATTEMPTS" ]; then sleep "$DELAY"; fi
  done
  echo "${code:-000}"
}

header_value() {
  # Case-insensitive lookup; strips CR and leading whitespace after the colon.
  awk -v key="$(echo "$1" | tr '[:upper:]' '[:lower:]')" '
    BEGIN { IGNORECASE=1 }
    {
      line = $0
      sub(/\r$/, "", line)
      idx = index(line, ":")
      if (idx > 0) {
        name = tolower(substr(line, 1, idx - 1))
        if (name == key) {
          value = substr(line, idx + 1)
          sub(/^[ \t]+/, "", value)
          print value
          exit
        }
      }
    }
  ' "$2"
}

check_header_equals() {
  local name="$1" expected="$2" file="$3" actual
  actual="$(header_value "$name" "$file")"
  if [ "$actual" = "$expected" ]; then
    pass "$name is $expected"
  else
    fail "$name expected '$expected' but got '${actual:-<missing>}'"
  fi
}

check_header_contains() {
  local name="$1" needle="$2" file="$3" actual
  actual="$(header_value "$name" "$file")"
  if [ -n "$actual" ] && printf '%s' "$actual" | grep -Fq -- "$needle"; then
    pass "$name contains $needle"
  else
    fail "$name missing '$needle' (got '${actual:-<missing>}')"
  fi
}

echo "== Frontend: $WEB_URL =="
web_code="$(fetch "$WEB_URL/" "$tmp/web.headers" "$tmp/web.body")"
if [ "$web_code" = "200" ]; then
  pass "frontend shell returns HTTP 200"
else
  fail "frontend shell expected HTTP 200 but got ${web_code:-000}"
fi
if [ -s "$tmp/web.body" ] && grep -qi '<!doctype html' "$tmp/web.body"; then
  pass "frontend shell returns HTML"
else
  fail "frontend response does not look like an HTML shell"
fi
check_header_equals "Permissions-Policy" "camera=(self), microphone=(self), geolocation=()" "$tmp/web.headers"
check_header_equals "X-Frame-Options" "DENY" "$tmp/web.headers"
check_header_equals "X-Content-Type-Options" "nosniff" "$tmp/web.headers"
check_header_equals "Referrer-Policy" "strict-origin-when-cross-origin" "$tmp/web.headers"
check_header_contains "Strict-Transport-Security" "max-age=31536000" "$tmp/web.headers"
check_header_contains "Content-Security-Policy" "default-src 'self'" "$tmp/web.headers"
check_header_contains "Content-Security-Policy" "script-src 'self'" "$tmp/web.headers"
check_header_contains "Content-Security-Policy" "frame-ancestors 'none'" "$tmp/web.headers"

echo "== API readiness: $API_URL/api/readyz =="
ready_code="$(fetch "$API_URL/api/readyz" "$tmp/ready.headers" "$tmp/ready.body")"
if [ "$ready_code" = "200" ]; then
  pass "/api/readyz returns HTTP 200"
else
  fail "/api/readyz expected HTTP 200 but got ${ready_code:-000}"
fi
if python3 - "$tmp/ready.body" <<'PY'
import json, sys
try:
    data = json.load(open(sys.argv[1], encoding="utf-8"))
except Exception:
    sys.exit(1)
sys.exit(0 if data.get("status") == "ready" and data.get("db") == "ok" else 1)
PY
then
  pass "/api/readyz reports status=ready and db=ok"
else
  fail "/api/readyz body did not report ready/ok: $(head -c 300 "$tmp/ready.body" 2>/dev/null | tr '\n' ' ')"
fi

echo "== Critical API flow: OTP request validation (invalid phone, no message sent) =="
otp_code="$(fetch "$API_URL/api/auth/otp" "$tmp/otp.headers" "$tmp/otp.body" POST '{"phone_number":"1"}')"
if [ "$otp_code" = "400" ]; then
  pass "/api/auth/otp rejects invalid phone_number with HTTP 400"
else
  fail "/api/auth/otp expected HTTP 400 for invalid phone_number but got ${otp_code:-000}; body: $(head -c 300 "$tmp/otp.body" 2>/dev/null | tr '\n' ' ')"
fi
if python3 - "$tmp/otp.body" <<'PY'
import json, sys
try:
    data = json.load(open(sys.argv[1], encoding="utf-8"))
except Exception:
    sys.exit(1)
sys.exit(0 if data.get("error") == "phone_number is required" else 1)
PY
then
  pass "/api/auth/otp validation error matches the expected contract"
else
  fail "/api/auth/otp validation body was not the expected contract: $(head -c 300 "$tmp/otp.body" 2>/dev/null | tr '\n' ' ')"
fi

if [ "$failures" -ne 0 ]; then
  echo "Production smoke failed with $failures check(s) failing."
  exit 1
fi
echo "Production smoke passed."
