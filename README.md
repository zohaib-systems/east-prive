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

- Product search, cart, product reviews, COD request preparation, and request
  lookup work in the current browser using local storage. Starter reviews appear
  on the home page and on Zarar and Janan; reviews submitted through the form
  stay in that browser.
- A COD request is prepared as a WhatsApp message. It is not confirmed until
  the customer sends it and East Privé replies.
- Card and Easypaisa are interface placeholders. No payment details are
  collected and no payments are processed.
- Live order and courier tracking need a connected backend and shipping
  provider. The current tracking page only finds locally prepared requests.
- Search metadata, product structured data, `robots.txt`, and `sitemap.xml` are
  included. The sitemap and absolute canonical URLs use `NEXT_PUBLIC_SITE_URL`.
