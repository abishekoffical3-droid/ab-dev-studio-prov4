# AB DEV STUDIO — Enterprise Upgrade

## Approved direction
- Company-first identity; premium black/white/purple/green visual system.
- CEO & Founder display name: KARAN BAHADUR BHUSAL D.
- Public GitHub repositories may be listed publicly. Private repository names, metadata, source, tokens and secrets must never be exposed.
- Google-only sign-in for the initial release.
- Custom domain target: abdevstudio.com.np (DNS and domain ownership must be verified before activation).

## Architecture
1. Existing static website remains the production baseline while migration is staged.
2. Public GitHub catalog and release metadata are read from GitHub's public REST API.
3. Production Google authentication must be implemented server-side using a vetted OAuth/OIDC library, verified ID tokens, secure HttpOnly/Secure/SameSite cookies, CSRF protection, strict redirect allowlists and server-side authorization.
4. Admin privileges must be assigned from a server-side allowlist or database role; never trust a client-supplied role, email string, localStorage value or hidden UI.
5. GitHub webhooks must be signature-verified using a server-only secret. Webhook events should update a database-backed release catalog.
6. Release assets should link to the canonical GitHub release asset/download URL. Validate repository allowlists and asset metadata; do not proxy arbitrary URLs.
7. Secrets belong only in deployment environment variables. Never commit OAuth secrets, GitHub tokens, database credentials or webhook secrets.

## Migration phases
- Phase 1: establish this upgrade branch and document safe architecture.
- Phase 2: company branding, navigation, SEO, accessible responsive design; preserve existing pages and useful scripts.
- Phase 3: public repository and release catalog with clear loading/error/empty states.
- Phase 4: backend, database, Google OIDC and server-enforced admin/user roles.
- Phase 5: signed GitHub webhook ingestion, release history, audit logs, backup and monitoring.
- Phase 6: test, security review, deploy preview, verify custom domain and only then merge.

## Acceptance criteria
- Main branch remains unchanged until review and approval.
- No private repository data or credentials are exposed to visitors.
- No fake login: protected routes and APIs reject unauthenticated requests server-side.
- Google OAuth callback validates issuer, audience, signature, nonce and state.
- Release listing handles pagination, rate limits, drafts and prereleases explicitly.
- All pages work on mobile, keyboard navigation and reduced-motion settings.
- Existing useful pages and features are checked before removal.
