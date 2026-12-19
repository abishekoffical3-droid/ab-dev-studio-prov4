# Security baseline

- Never put OAuth client secrets, GitHub PATs, webhook secrets, database credentials or private keys in frontend code or Git.
- Public catalog uses unauthenticated public GitHub endpoints only.
- Google sign-in is not implemented by a frontend-only button. Use a backend OIDC flow with state, nonce, PKCE where supported, exact callback URLs and secure session cookies.
- Authorize admin actions on every backend request. Use a server-side role allowlist and least privilege.
- Protect state-changing requests with CSRF defenses; rate-limit authentication, admin and webhook endpoints.
- Verify GitHub webhook HMAC signatures with constant-time comparison and reject stale/invalid payloads.
- Validate input, output-encode user content, set security headers and restrictive CORS.
- Keep audit logs for admin changes, release sync and account role changes.
- Rotate secrets immediately if ever exposed; do not commit .env files.
- Add dependency scanning, secret scanning, backup/restore tests and security review before production launch.
