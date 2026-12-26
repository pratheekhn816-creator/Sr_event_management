# SR Events – Shree Rama website

Next.js (App Router), TypeScript, Tailwind, Framer Motion, React Three Fiber and Supabase.

## 1. Run it on your computer
Needs Node.js 22.18 or newer.

```bash
npm install
cp .env.example .env.local     # fill in the values below
npm run dev                    # http://localhost:3000
```
Without Supabase keys the public pages still work; the enquiry form asks visitors to use WhatsApp, and admin sign-in is disabled.

## 2. Set up Supabase (database, login, photo storage)
1. Create a project at supabase.com.
2. SQL Editor: run `supabase/migrations/0001_init.sql`, then `supabase/migrations/0002_event_time.sql`, then `supabase/seed.sql` (each once). Existing installations need only the new `0002_event_time.sql` migration.
3. Authentication → Sign In / Providers: turn **off** "Allow new users to sign up".
4. Authentication → Users → Add user (your email and a strong password, auto-confirmed).
5. Make that user the administrator, in the SQL Editor:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'YOU@EXAMPLE.COM');
   ```
6. Project Settings → API: copy the URL, anon (publishable) key and service_role (secret) key into `.env.local`.

| Variable | Value |
|---|---|
| NEXT_PUBLIC_SITE_URL | Your live address, e.g. `https://www.yourdomain.in` |
| NEXT_PUBLIC_SUPABASE_URL | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | anon / publishable key |
| SUPABASE_SERVICE_ROLE_KEY | secret key. Server only, never share or commit it |
| IP_HASH_SALT | any long random text (used for spam limits) |
| RESEND_API_KEY | optional, from resend.com, for email |
| EMAIL_FROM | e.g. `SR Events <hello@yourdomain.in>` (domain verified in Resend) |
| ENQUIRY_NOTIFY_EMAIL | optional; defaults to `pratheek2552@gmail.com` for new enquiry notifications |
| ERROR_WEBHOOK_URL | optional Slack or Discord webhook for server errors |

Email notifications require both `RESEND_API_KEY` and `EMAIL_FROM`. New enquiries include the selected date and time in the admin email and the prefilled WhatsApp message. Visitors must press Send in WhatsApp; automatic WhatsApp delivery requires a configured WhatsApp Business messaging provider.

## 3. Admin (`/admin`)
- **Enquiries**: new ones appear live; call, WhatsApp or email the customer; set pending, contacted, accepted or rejected.
- **Services, Categories, Rentals**: add, edit, hide or delete. Leave price blank to show "Ask for price".
- **Gallery**: upload photos. They are resized, converted to WebP (removing location data) and published at once. Mark each as genuine work, concept or stock. Only upload photos the customer agreed to, especially ones showing children or names.
- **Settings**: homepage text, phones, email, address, Instagram, hero image.

## 4. Put it on GitHub and Vercel
```bash
git init && git add . && git commit -m "SR Events website"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/sr-events.git
git push -u origin main
```
On vercel.com: Add New → Project → import the repository → add the variables from the table → Deploy. Each later push redeploys. Changing a `NEXT_PUBLIC_` value needs a redeploy.

## 5. Custom domain
Vercel project → Settings → Domains → add your domain, then create the DNS records Vercel shows at your domain seller. HTTPS is automatic. Then set `NEXT_PUBLIC_SITE_URL` to the domain and redeploy.

## 6. After going live
- Send a test enquiry and check it in `/admin`; upload and delete a test photo.
- Add `/sitemap.xml` in Google Search Console.
- Create a Google Business Profile with the same name, address and phone. It matters a lot for local searches.
- Turn on Vercel logs or set `ERROR_WEBHOOK_URL`.

## Checks
```bash
npm run typecheck && npm run lint && npm run build
DATABASE_URL=postgres://... npm run test:db   # new, empty LOCAL database only
```

## Folders
`src/app/(site)` public pages · `src/app/admin` dashboard · `src/app/api/enquiry` enquiry API · `src/components` UI · `src/lib` data, validation, email · `supabase` schema, seed, security tests
