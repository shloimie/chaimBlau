# ShopSmart Price Comparison (Next.js Template)

This is a Next.js version of the ShopSmart starter—a retail price comparison UI with mocked data and ready-to-wire integrations for real retailer APIs. Frontend and backend now deploy together on Vercel (or any Node-capable host).

## Features
- Search experience that fans out to 10 major U.S. retailers (Amazon, Walmart, Target, Best Buy, eBay, Costco, Home Depot, Macy's, Kohl's, Wayfair).
- Card-based highlight view showing lowest price, average, and price spread.
- Detailed comparison table surfacing shipping costs, availability, delivery estimates, and ratings.
- Serverless `/api/search` route that calls whichever provider modules have credentials configured; gracefully falls back to demo data.

## Getting Started

```bash
npm install
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000) by default. The UI hits the built-in `/api/search` route, so there is no separate Express server to manage.

## Environment Setup

Copy the example file and fill in whatever credentials you have:

```bash
cp .env.example .env.local
```

- `BESTBUY_API_KEY` – enables live pricing from Best Buy’s Product API.
- `EBAY_BROWSE_AUTH_TOKEN` – paste an OAuth user access token for the eBay Browse API.
- Amazon/Walmart values are placeholders until you implement those providers (both require account approval).

Next.js automatically loads `.env.local` for API routes. Do **not** prefix these variables with `NEXT_PUBLIC_`—they should remain server-only.

## Project Structure

```
.
├── .env.example
├── .eslintrc.json
├── app
│   ├── api
│   │   └── search
│   │       └── route.js
│   ├── globals.css
│   ├── layout.jsx
│   └── page.jsx
├── jsconfig.json
├── lib
│   └── providers
│       ├── amazon.js
│       ├── bestbuy.js
│       ├── ebay.js
│       ├── index.js
│       ├── target.js
│       └── walmart.js
├── package-lock.json
└── package.json
```

- `app/page.jsx` contains the client UI, mock data helper, and integration status widget.
- `app/api/search/route.js` runs on the server, loads provider modules, and returns normalized results.
- `lib/providers/` hosts one module per retailer—swap in real SDK calls, scraping services, or affiliate feeds as you secure access.
- `app/globals.css` holds the responsive styling shared across the page.

## Tailoring the Template
1. Plug in live credentials for providers that offer official APIs (Best Buy, eBay, Amazon PAAPI, Walmart Marketplace, etc.).
2. Expand `lib/providers/` with additional modules—each should export `{ id, name, isConfigured, getDisabledReason, search }`.
3. Add caching (Redis, Upstash, Vercel KV) so repeated searches don’t hit upstream rate limits.
4. Layer on filters (Prime-eligible, same-day delivery, refurbished) and richer merchandising data (images, badges, affiliate tracking).

## Production Checklist
- Add error boundaries/loading states or skeletons for the client UI.
- Protect sensitive keys by keeping them server-side; use Vercel’s dashboard to manage production secrets.
- Build integration tests around the provider modules with recorded fixtures or sandbox credentials.
- Track conversion with analytics/telemetry before going live.

## Do I need to sign up for the retailer APIs?

Yes—each retailer requires its own developer or affiliate account:

- **Amazon** – Product Advertising API (associate account + approval, signed requests).
- **Walmart** – Marketplace APIs using OAuth client credentials.
- **eBay** – Browse API with OAuth user token.
- **Best Buy** – Product API key (public sign-up).
- Others (Target, Costco, etc.) lack public APIs and typically require partner feeds or an external scraping service.

Once keys are in place, redeploy (or restart `npm run dev`) and the `/api/search` route will automatically surface live data; the UI still falls back to mock metrics when none are available.

Happy building!
