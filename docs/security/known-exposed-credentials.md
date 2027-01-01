# Known Exposed Credentials (Historical Git Objects)

Repo: `BoATest/Gebya-Notebook-Addis` (public).
Found by: gitleaks full-history scan during the first security-gate run (2027-01-02).

## What is exposed

A deleted audit plan file, `.mimocode/plans/1784469814689-witty-meadow.md`, was committed on 2026-07-19 in commit `682b0c066a8eda40a8c18647d280ea4d9bfa58d7`. It quoted two values from a then-local `.env`:

| Variable | Exposure | Action |
| --- | --- | --- |
| `SMS_ETHIOPIA_API_KEY` | Plaintext value in a public git object | Revoke/rotate with the SMS provider, update the API project env, remove any local copy. |
| `VAPID_PRIVATE_KEY` | Plaintext value in a public git object | Generate a new VAPID key pair, update the API private key and the frontend public key, redeploy both, and expect existing push subscriptions to be replaced on next subscribe. |

The current tree does not contain the file or these values, and `.env` is ignored. Deleted files remain readable in public git history and in caches/forks, so **rotation is required**; deleting the file or rewriting history alone is not sufficient.

## Why gitleaks still passes

`.gitleaks.toml` allowlists only the deleted file's historical path, plus an unrelated fake JWT test fixture. This lets the gate catch new secrets while the rotation above is completed. Remove the `.mimocode/...` path from the allowlist after rotation and any history purge so the historical finding becomes visible again.

## Verification after rotation

1. Re-run the old SMS provider key against the provider (should fail) and confirm the new key sends a test OTP/message.
2. Re-run the old VAPID private key check (should fail) and verify a browser can subscribe and receive a test push with the new pair.
3. Update this document with the rotation date and operator (do not record the values).

## Optional history purge

If the team decides to remove the objects from `master` history, coordinate with all forks/clones and force-push all refs. This is disruptive and still requires the rotations above; treat it as a separate, approved task.
