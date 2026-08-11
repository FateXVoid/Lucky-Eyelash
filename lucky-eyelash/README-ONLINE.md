# Lucky Eyelash — Supabase Online Version

This build is already configured with the supplied Supabase Project URL and publishable key.

## What changed
- Customer bookings are inserted into `public.bookings` in Supabase.
- Admin bookings are read/edited/deleted from the same online database.
- Staff login uses Supabase Auth; passwords are no longer hard-coded inside `auth.js`.
- The admin page validates the Supabase session before showing the dashboard.
- The public publishable key is in `supabase-config.js`. No secret/service-role key is included.

## Staff usernames used by the website
The login page accepts these usernames and internally maps them to email-based Supabase Auth accounts:

- `FateXVoid` -> `fatexvoid@staff.luckyeyelash.com`
- `LuckyStaff` -> `luckystaff@staff.luckyeyelash.com`

Create these two users in Supabase Authentication > Users using the passwords you chose, then run `SUPABASE_STEP2_PROFILES.sql`.

## Important
Staff account creation/password resets are intentionally not done from public browser JavaScript. Manage Auth users in Supabase Authentication. The admin Staff page reads the real `profiles` table.

## Deploy
Upload all files in this folder to your GitHub repository, then deploy that repository with Vercel.
