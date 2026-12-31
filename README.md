# Drexx Invoice

Next.js 16.4.5 (App Router, Node 22+) admin and customer pay pages for the Drexx invoice app. It never talks to Firebase or any gateway. Every call goes to `/api/*`, which Next forwards to the `drexx-invoice-backend` Fastify server.

## Setup

```bash
npm install
cp .env.example .env.local      # set BACKEND_URL
cp /path/to/logo.png public/logo.png
npm run dev
```

Run the backend first (see its README) and create the first admin with `npm run create-admin` there.

## Pages

| Route | What it does |
| --- | --- |
| `/login` | Admin sign in |
| `/dashboard` | Total paid, still unpaid, overdue, due soon, monthly chart, calendar view, payments for the chosen day or month |
| `/invoices` | Filters, tabs, list and detail card. Create, edit, send, copy link, mark paid, void |
| `/payments` | Successful payments filtered by day, month or year |
| `/customers` | Create and edit customers (name, phone, email, company, role) |
| `/settings` | Provider (Paystack or PocketFi), fees, business details |
| `/pay/:id?t=TOKEN` | Public invoice page. Customer enters email, name and phone, then goes to the gateway |
| `/pay/r/:reference` | Where the gateway returns. Confirms with the backend and offers the PDF receipt |

## Design notes

- Forms open in a sheet that slides up from the bottom on phones and a right drawer on larger screens (`components/Sheet.js`).
- The layout fills the screen width like the inspiration: floating pill nav and filter row on desktop, bottom tab bar on phones, list plus detail side by side on large screens and a sheet for detail on small ones.
- No blurred or translucent backdrops. Cards use solid colours, and sheets use a border and shadow instead of a dimmed overlay.
- Money from the API is integer kobo. Forms take naira and convert.
- Theme is Drexx green (`#16A34A`). Colour tokens live in `app/globals.css`. Fills that carry white text use the darker `brand-600` for contrast.
- Avatars are DiceBear (v10, `notionists` style), generated in the browser from the person's email, so the same email always gets the same face. Used for the signed in admin, invoice lists and details, customers and payments. See `Avatar` in `components/ui.js`.

## Production

Set `BACKEND_URL` to the public backend URL. Serve over HTTPS so the secure session cookie works. Gateway webhooks point at the backend, not this app. Gateway return URLs use `FRONTEND_URL` from the backend env.
