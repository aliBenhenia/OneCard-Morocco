# OneCard Morocco

A demo store for gift cards and game credits with prices in Moroccan dirhams (MAD).

**Live demo:** https://onecard-morocco.netlify.app

You can browse the catalog, create an account, add cards to your cart, check out and see your orders in your profile.
Checkout is simulated: no card details are asked for, nothing is charged and no real codes are sent.

## What's inside

- **Next.js 15 (App Router)** for the pages and the API (`frontend/app/api`)
- **Accounts and orders** in MongoDB when `MONGODB_URI` is set, otherwise in Netlify Blobs (no setup needed on Netlify)
- **JWT** login tokens, passwords hashed with bcrypt
- Prices are read from the server catalog at checkout, never trusted from the browser
- Tailwind CSS, Radix UI and Framer Motion for the interface

## Run it locally

```bash
cd frontend
cp .env.example .env.local   # then fill in MONGODB_URI and JWT_SECRET
npm install --legacy-peer-deps
npm run dev
```

Open http://localhost:3000. A health check lives at `/api/health`.

## Deploy

**Netlify (simplest):** import the repo, set the base directory to `frontend`. Nothing else is needed: accounts and orders go to Netlify Blobs and the login secret is created on first use.

**Vercel:** root directory `frontend`, and set `MONGODB_URI` and `JWT_SECRET`.
