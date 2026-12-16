# Shopify Partner Website

## Local preview

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173`.

## Application forms

Both application forms submit to the Formspree endpoint configured in `config.js`. The program form also submits the agent ID when opened from an agent's unique link. Configure notifications and spam protection in the Formspree account that owns the endpoint.

Application submissions are handled by Formspree and are not stored in Supabase. The Formspree endpoint is public in browser code; do not put private tokens or credentials in `config.js`.

## Supabase partner directory

The migrations create the `partners` table, admin-only table policies, updated-at trigger, and public functions for partner verification and agent contacts. The initial migration inserts the `Masive Digitals` partner record if that partner code is not already present.

The app is configured for the Supabase project `tksqbstywaejqvqwcwhm`. To link a local checkout and apply migrations:

```bash
npx supabase link --project-ref tksqbstywaejqvqwcwhm
npx supabase db push --remote
```

The browser uses only the project's publishable key in `config.js`; never put a `service_role` or secret API key in browser code.

Create an admin user in **Authentication → Users**, confirm the email, and set the user's `app_metadata` role from the SQL Editor:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'admin@example.com'
returning id, email, raw_app_meta_data;
```

Only authenticated users with `app_metadata.role = 'admin'` can manage partner records and onboard agents. Each active agent must have a partner WhatsApp URL, developer name, and developer WhatsApp URL before the admin portal enables their unique link. WhatsApp links must use HTTPS on `wa.me`, `wa.link`, or `api.whatsapp.com`. The link opens `/program.html?agent=<partner-uuid>`; successful Formspree submissions carry the agent ID through to the confirmation page, which loads that agent's contact details using the public `get_agent_contacts` function. Only active records with complete contacts are returned.

Public partner verification is available by partner code and returns the partner's `personal_email`; only store email addresses approved for public display.

## Vercel deployment

The static site is configured to deploy from the repository root; no package installation or build command is required. `vercel.json` rewrites `/admin` to `/admin.html`. Push the project files to the connected GitHub production branch to trigger a deployment.

## Pages

- `/` - homepage
- `/partners.html` - partner pathways and application form
- `/program.html` - program information and application form
- `/verify.html` - public partner verification
- `/admin` and `/admin.html` - Supabase admin portal
- `/application-progress.html` - post-submission steps
- `/application-contacts.html` - agent-specific contact options after submission
