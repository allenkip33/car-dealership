# Car dealership

A website for selling cars. Customers walk around each car in 3D, choose colours, wheels and interior, and pay in full, with a deposit or monthly. If nothing suits them, they can ask staff to find a car.

## Start it on your computer

You need Node.js 20.9 or newer (24 to run the tests) and PostgreSQL.

```bash
npm install
createdb car_dealer
cp .env.example .env.local     # then fill in ADMIN_PASSWORD and SESSION_SECRET
npm run db:setup               # creates the tables; safe to run again
npm run db:seed                # optional: made-up sample cars with real photos and 3D models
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

Put photos in `public/images/cars` and `.glb` files in `public/models`, then enter them on the car's staff page, for example `/images/cars/golf-1.jpg`. On a live site, files added there need a new build; `https://` links don't. A car with neither photos nor a 3D file shows "No photo yet".

### Example photos from Unsplash

The sample cars show real photos of the same model from Unsplash. Put your Unsplash Access Key in `.env.local` as `UNSPLASH_ACCESS_KEY`, then:

```bash
npm run photos -- find 3 7                # lists candidate photos for cars 3 and 7 (or every car without photos)
npm run photos -- find 3="BMW M4 F82"     # searches with your own words
npm run photos -- use 3=photoId,photoId   # attaches those photos to car 3
npm run photos -- hero photoId            # the home page photo
```

Check each photo before using it: searches often return the wrong model or generation. The site credits each photographer, loads photos from Unsplash as its rules require, and labels them as example photos of the model. For cars you really sell, use your own photos. A new Unsplash key allows 50 requests an hour; the script waits when it runs out. Apply for production access in your Unsplash dashboard for more.

### Real 3D cars

Each car can show a real 3D model: a `.glb` file. Shrink it first, which often cuts it to a tenth of the size:

```bash
npm run model -- ~/Downloads/corolla.glb public/models/corolla.glb
```

Then enter `/models/corolla.glb` as the car's 3D file link in the staff area. Compressed files (Draco, Meshopt, KTX2) work; the decoders are copied into `public/decoders` on every `npm install`. The site turns the car to face the right way, scales it to 4.6 m and stands it on the turntable. Aim for under 10 MB per file, since phones download all of it.

The car only moves when a customer drags it: there is no automatic spinning. On the customization page, the site repaints the real model by finding its paint: a material named like paint, or the largest one close to the car's listed colour. Wheels and interior choices are priced but not shown.

To download free models from Sketchfab, put your API token from sketchfab.com/settings/password in `.env.local` as `SKETCHFAB_API_TOKEN`, then:

```bash
npm run models -- use 3=<model uid>   # downloads, shrinks, credits and attaches it to car 3
npm run db:export-seed                # saves the current cars as the sample data
```

Only CC0 and CC BY models are accepted, because the others forbid business use or changes. The site credits each model's author and licence, as CC BY requires.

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
