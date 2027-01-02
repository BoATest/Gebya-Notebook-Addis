import { getSyncApiBase } from './apiBase.js';

const AUTH_API_BASE = getSyncApiBase();

// ─── Silent session refresh ───
//
// The web session lives in an httpOnly cookie; browser code never sees or
// stores the JWT. /api/auth/refresh rotates that cookie. Concurrent 401s share
// one in-flight refresh so they do not stampede the endpoint.
let _refreshInFlight = null;
export function _resetRefreshForTest() {
  _refreshInFlight = null;
}

export async function ensureFreshToken() {
  if (_refreshInFlight) return _refreshInFlight;
  _refreshInFlight = (async () => {
    const res = await fetch(`${AUTH_API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });
    if (!res.ok) {
      if (res.status === 401) {
        const { clearSession } = await import('./syncEngine.js');
        await clearSession().catch(() => {});
      }
      const err = new Error(`refresh_failed_${res.status}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  })().finally(() => {
    _refreshInFlight = null;
  });
  return _refreshInFlight;
}

/**
 * Wrap a fetch call: cookies are always sent, and a 401 triggers one silent
 * refresh + retry. Bounded — never loops. No Authorization header is built.
 */
export async function authedFetch(url, options = {}) {
  const doFetch = () => fetch(url, {
    ...options,
    headers: { ...(options.headers || {}) },
    credentials: 'include',
  });

  const res = await doFetch();
  if (res.status !== 401) return res;
  try {
    await ensureFreshToken();
  } catch {
    return res; // refresh failed; surface the original 401
  }
  return doFetch(); // retry once with the refreshed cookie
}

// ─── Request OTP ───
export async function requestOtp(phoneNumber) {
  const res = await fetch(`${AUTH_API_BASE}/auth/otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ phone_number: phoneNumber }),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || data.error || 'Failed to send OTP');
    err.status = res.status;
    // R-5: OTP_DELIVERY_FAILED means the server could not reach Telegram/SMS;
    // callers can show a localized retry hint instead of the raw server copy.
    err.code = data.code;
    throw err;
  }
  return data;
}

// ─── Verify OTP ───
export async function verifyOtp(phoneNumber, otp) {
  const res = await fetch(`${AUTH_API_BASE}/auth/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ phone_number: phoneNumber, otp: String(otp).trim() }),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || data.error || 'Invalid OTP');
    err.status = res.status;
    throw err;
  }
  return data;
}

// ─── Link device (cookie-authenticated) ───
export async function linkDevice(deviceId, deviceName) {
  const res = await fetch(`${AUTH_API_BASE}/auth/link-device`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ device_id: deviceId, device_name: deviceName || null }),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || data.error || 'Failed to link device');
    err.status = res.status;
    throw err;
  }
  return data;
}

// ─── Get current user (cookie-authenticated) ───
export async function getCurrentUser() {
  const res = await fetch(`${AUTH_API_BASE}/auth/me`, {
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || data.error || 'Failed to get user');
    err.status = res.status;
    throw err;
  }
  return data;
}

// ─── Login with phone password ───
export async function loginWithPassword(phoneNumber, password) {
  const res = await fetch(`${AUTH_API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ phone_number: phoneNumber, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || data.error || 'Login failed');
    err.status = res.status;
    throw err;
  }
  return data;
}

// ─── Set password (cookie-authenticated) ───
export async function setPassword(password) {
  const res = await fetch(`${AUTH_API_BASE}/auth/set-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ password }),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || data.error || 'Failed to set password');
    err.status = res.status;
    throw err;
  }
  return data;
}

// ─── Remove password (cookie-authenticated) ───
export async function removePassword() {
  const res = await fetch(`${AUTH_API_BASE}/auth/remove-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || data.error || 'Failed to remove password');
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function logoutSession() {
  const res = await fetch(`${AUTH_API_BASE}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  return res.ok;
}
