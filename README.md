# Atlas Uganda Explorers website

The website and its dashboard for https://atlasugandaexplorers.com. Next.js on Vercel, with Supabase for the database, sign-in and photo files.

## Everyday changes

Open `/admin` and sign in. Packages, prices, photos, bookings, visitor numbers and team access are all there, and saving updates the public pages straight away.

Contact details, service descriptions and the river stops are in `lib/site.ts`. Page wording is in `app/(site)`.

## Run it

1. Copy `.env.example` to `.env.local` and fill in the two public Supabase values.
2. `npm install`, then `npm run dev`.

`npm run typecheck` and `npm run build` should both pass before you deploy.

## Set up a new Supabase project

1. In the SQL editor, run the file in `supabase/migrations`, then `supabase/seed.sql`.
2. Add the first person: `insert into public.admins (email) values ('someone@example.com');` in small letters.
3. Under Authentication, URL configuration, set the site URL to the website's address and add `https://<address>/admin` to the redirect URLs. Keep "Confirm email" on, because access depends on a confirmed address.
4. That person opens `/admin` and chooses "First time here".

Supabase's built-in email only reaches members of the Supabase organization. Connect an email provider under Authentication before adding people from outside it.

## How it fits together

- The app uses only the public Supabase key. Row level security in the migration decides who can read and change what, so never add the secret key.
- Visitors and booking requests go through database functions (`track`, `track_time`, `request_booking`), which check the input and limit repeats. Booking totals are worked out in the database.
- Visitor counting uses no cookies and stores no internet addresses. If that changes, update `app/(site)/privacy/page.tsx`.
- Public pages are built ahead of time. `app/api/refresh` rebuilds them after a dashboard change, and they refresh hourly in any case.
- The picture shown when a page is shared (WhatsApp, Facebook and so on) is drawn by `app/share/[...file]` from the page's title and first photo. `lib/share.ts` holds the wording for pages that are not packages or guides.
- Answers on the questions page that mention prices, transport or group sizes are written from the packages in `lib/questions.ts`.
