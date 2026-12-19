# Production integration setup

The code in this branch now contains a Supabase data model, a Google OAuth browser flow, an authenticated admin overview API, and a signature-verified GitHub release webhook. These integrations remain inactive until the project owner configures the required accounts and environment variables.

## 1. Supabase
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. In Authentication → URL Configuration, set the site URL to the deployed website and add the exact callback URL `https://YOUR-DOMAIN/auth.html` to Redirect URLs.
4. In Authentication → Providers → Google, enable Google and enter the OAuth Client ID and Client Secret from Google Cloud.
5. Set the public project URL and anon/publishable key in `assets/js/supabase-config.js`. The anon key is intended for browser use; never put the service-role key there.

## 2. Vercel environment variables
Configure these in Vercel Project → Settings → Environment Variables:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only; never expose to browser)
- `GITHUB_WEBHOOK_SECRET` (random secret used only by GitHub and Vercel)

Redeploy after adding or changing variables.

## 3. Google OAuth
In Google Cloud Console, create a Web application OAuth client. Add the Supabase Google provider callback URL shown in the Supabase dashboard as an Authorized redirect URI. Add the production website origin to Authorized JavaScript origins. Keep the OAuth client secret inside Supabase only.

## 4. GitHub release webhook
In the GitHub repository settings → Webhooks, add:
- Payload URL: `https://YOUR-DOMAIN/api/github-webhook`
- Content type: `application/json`
- Secret: the same value as Vercel `GITHUB_WEBHOOK_SECRET`
- Event: Releases only

Use GitHub's test delivery and verify a release event returns HTTP 200. Do not expose the webhook secret in frontend code.

## 5. First administrator
After signing in once with the intended owner Google account, use the Supabase SQL Editor to promote that exact account:
```sql
update public.profiles
set role = 'admin'
where email = 'YOUR-VERIFIED-OWNER-EMAIL';
```
Only an authorized project owner should run this statement. Never accept an admin role from a browser form.

## Current limitations
- This repository does not contain your Google OAuth credentials, Supabase project keys, Vercel environment variables, or webhook secret.
- The homepage and About page currently use the existing `assets/images/profile.jpg` portrait. Confirm it is the intended CEO image before production launch; the `profile.png` asset is also retained in the repository.
- Do not merge this draft PR or advertise authentication/admin/release webhooks as live until the configuration and end-to-end tests pass.
