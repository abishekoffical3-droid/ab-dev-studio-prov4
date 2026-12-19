# AB DEV STUDIO authentication

The old localStorage demo authentication has been retired. It stored passwords in browser storage and was not safe for real accounts. The current login page uses Supabase Auth with Google OAuth, but remains inactive until the project owner completes the configuration.

Follow [docs/PRODUCTION-SETUP.md](docs/PRODUCTION-SETUP.md):
- Create a Supabase project and run `supabase/schema.sql`.
- Configure Google as an OAuth provider in Supabase.
- Add the Supabase project URL and anon/publishable key to `assets/js/supabase-config.js`.
- Add server-only Vercel environment variables for the service-role key and GitHub webhook secret.
- Promote the verified owner account to admin using the documented SQL.

Never commit service-role keys, OAuth client secrets, or webhook secrets. Do not treat login, admin, or service requests as production-ready until the configured flow has passed end-to-end tests.
