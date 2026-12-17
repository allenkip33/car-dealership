# Car dealership

A website for selling cars. Customers walk around each car in 3D, choose colours, wheels and interior, and pay in full, with a deposit or monthly. If nothing suits them, they can ask staff to find a car.

## Start it on your computer

You need Node.js 20.9 or newer (24 to run the tests) and PostgreSQL.

```bash
npm install
createdb car_dealer
cp .env.example .env.local     # then fill in ADMIN_PASSWORD and SESSION_SECRET
npm run db:setup               # creates the tables; safe to run again
npm run db:seed                # optional: six made-up sample cars
npm run dev                    # http://localhost:3000
```

The staff area is at `/admin`. The password is `ADMIN_PASSWORD` in `.env.local`.

## Payments

| `PAYMENT_PROVIDER` | What customers can do |
|---|---|
| `test` | Pretend payments, for trying things out. Switched off automatically on a live site. |
| `stripe` | Pay online. Also set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`. |
| empty | Bank transfer or cash only, which staff record in `/admin/payments`. |

For Stripe, add a webhook for `https://your-site/api/payments/webhook` with these events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`. To use another company, write a new `PaymentProvider` in `src/lib/payments.ts`.

How it behaves:

- An order doesn't hold a car. The first confirmed payment does.
- A deposit reserves the car until the hold ends. Staff then extend the hold or cancel the order; nothing is released automatically.
- A full payment or a down payment marks the car as sold.
- If two people pay for one car, the first gets it. The other payment appears in `/admin/payments` to refund. Refunds are made in the provider's own dashboard or by bank, then marked there.
- Deposit size, down payment, interest, months and hold days are in `/admin/settings`.

## Photos and 3D files

Put photos in `public/images/cars` and `.glb` files in `public/models`, then enter them on the car's staff page, for example `/images/cars/golf-1.jpg`. On a live site, files added there need a new build; `https://` links don't. Without a 3D file, the site draws the car's body shape in its colour.

Extras and their prices are in `src/lib/customization.ts`. Colours of the site are in `src/styles/theme.css`.

## Checks

```bash
npm run typecheck
createdb car_dealer_test
TEST_DATABASE_URL="postgresql:///car_dealer_test?host=/var/run/postgresql" npm test
```

The order tests wipe the database they run on, so give them their own.

## Before going live

- Choose the payment company and currency for your country, and make one small real payment.
- Check your country's rules on selling by installments.
- The site sends no emails. Customers return through the link to their order page.
- Use HTTPS, a strong `ADMIN_PASSWORD`, and set `SITE_URL` and `TIME_ZONE`.
- Run it behind a proxy that sets `X-Forwarded-For` itself, since limits on repeated tries rely on it.
