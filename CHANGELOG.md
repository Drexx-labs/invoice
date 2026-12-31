# Changelog

## 1.6.0

- Create and edit invoice: custom payment provider and fee for that invoice only. Needs backend 1.4.0
- Toasts now appear at the top, and save errors show as toasts instead of at the bottom of the form

## 1.5.0

- New app icons
- Installed app: zoom disabled, pull to refresh added

## 1.4.0

- Installable as an app (manifest, icons, service worker)
- Settings, This device: payment alerts by FCM push. Needs the NEXT_PUBLIC_FIREBASE_* values and backend 1.3.0
- Saved customer details are used at checkout

## 1.3.0

- Settings: Credo replaced with PocketFi. API keys sheet has base URL (with Test and Live shortcuts), business ID, public key and secret key. Needs backend 1.2.0

## 1.2.0

- Theme changed from indigo to Drexx green (`#16A34A`), including the dark panels, nav, detail card, calendar and sheets. Class names `purple-card` and `tile-on-purple` are now `brand-card` and `tile-on-brand`
- Avatars now use DiceBear `notionists`, generated from the email, for the signed in user, invoice list and detail, customers and payments
- Added `@dicebear/core` and `@dicebear/styles`. Run `npm install`. Node 22+ is now required

## 1.1.0

- Settings: new owner only "API keys" card and sheet for the Paystack and Credo keys. Fields are write-only, show only the last 4 characters of saved keys, allow removing a key, and ask for the password before saving

## 1.0.0

Initial release.

- Next.js 16.4.5 with Tailwind CSS 4
- Admin: dashboard with calendar and totals, invoices split view, payments filter, customers, settings
- Bottom sheet on phones and drawer on larger screens for all forms
- Invoice form with items, notes, due date and installment preview (duration and IPP)
- Public pay page with idempotent checkout and payment result page with PDF receipt
