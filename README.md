# East Privé storefront

## Run locally

```bash
npm install
npm run dev
```

The storefront is built with Next.js App Router. Product details and prices are
in `src/lib/products.ts`; the WhatsApp contact number is in `src/lib/brand.ts`.
For production canonical links, Open Graph images, and the sitemap, set
`NEXT_PUBLIC_SITE_URL` to the live HTTPS origin before building (see
`.env.example`).

## Prototype behavior

- Without Supabase environment variables, the catalog and COD request flow use
  the original browser-local prototype behavior.
- When Supabase is configured, products and COD orders use the database;
  customers can look up an order using its reference and checkout phone number.
- Starter reviews appear on the home page and on Zarar and Janan. Reviews
  submitted through the form remain in that browser.
- Card and Easypaisa are interface placeholders. No payment details are
  collected and no payments are processed.
- Order status is managed by the store team. Live courier tracking still needs
  a shipping provider.
- Search metadata, product structured data, `robots.txt`, and `sitemap.xml` are
  included. The sitemap and absolute canonical URLs use `NEXT_PUBLIC_SITE_URL`.

## Supabase setup

1. Create a Supabase project and copy its project URL and publishable key into
   `.env.local` using the names in `.env.example`. Never expose a service-role
   key in this app.
2. Open the Supabase SQL Editor and run
   `supabase/migrations/20261220000000_store_and_admin.sql`. This migration
   creates the product catalog, COD orders, order items, admin access table,
   storage bucket and row-level security policies. It seeds the four existing
   perfumes. Configure the Supabase variables before building so Next.js can
   allow the project's product-image host.

3. In Supabase Authentication, invite the first admin by email. After the
   invitee appears under **Authentication → Users**, add the production and
   local `/auth/callback` URLs to the allowed redirect URLs, then copy their
   user UUID and run this in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   values ('AUTH_USER_UUID');
   ```

   Only add trusted staff. There is no public signup or role-management UI.
4. Visit `/admin/login` and request a one-time sign-in link for the invited
   email. The admin portal can add/archive products, upload product images,
   and update order statuses.

Products are public-read and admin-write. Customer address and phone data are
visible only to admins; public order lookups require both the order reference
and the phone number used at checkout. COD totals are calculated in the
database from current product prices, not from browser-supplied prices.
