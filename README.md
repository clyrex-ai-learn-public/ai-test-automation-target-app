# Little Wild storefront

A responsive ecommerce storefront built with Next.js App Router, React, TypeScript and Tailwind CSS. All catalogue content is local JSON. The checkout saves an order in the current browser and does not collect payment information.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. `npm run build` creates a production build; run it with `npm start`.

## Sample accounts

- `alex@example.com` / `summer2025`
- `jamie@example.com` / `winter2025`

These fixture accounts are for local development only. The JSON-backed sign-in and its signed HTTP-only cookie are not production identity or security mechanisms. For deployment, set the session secret environment variable to a private random value.

## Routes

- `/` — storefront and featured products
- `/collections/summer`, `/collections/winter` — collection listings
- `/products` and `/products/[slug]` — catalogue and product details
- `/login` — sign-in
- `/cart` and `/checkout` — local cart and simulated order placement
- `/orders` and `/orders/[id]` — browser-local order history and details
- `/order-success/[id]` — confirmation

## Data and checkout behavior

Static catalogue and account fixtures live in `src/data/`. The cart stores product IDs and quantities in LocalStorage. Orders are validated against the local catalogue, then saved in LocalStorage in the current browser only; they are not shared across browsers or devices. Clear this browser's LocalStorage and session cookie to reset the local data. No real charge, shipment, or inventory update occurs.
