# K SPACE QR Code setup

## 1) Install the QR renderer

Run `npm install` in the project folder. The project uses the `qrcode` package to generate real PNG QR images in the browser.

## 2) Apply the database migration

Run `supabase/migrations/004_purchase_qr_access.sql` in Supabase SQL Editor after migrations 001–003.

## 3) Creator product QR

A creator enables **إتاحة المنتج عبر QR Code** while creating/editing a product. The QR is displayed in Creator Dashboard only after the product status becomes `published`. The QR opens `/qr/product/<product-id>` and shows the published product title, creator display name, category/type, description, and price. The route rejects unpublished products and products without QR enabled.

Set `NEXT_PUBLIC_SITE_URL` to the public website origin in production if server-generated absolute links are needed elsewhere. The QR component resolves its relative path against the browser's current origin.

## 4) Buyer purchase QR — payment integration requirement

The buyer QR appears on `/my-purchases` only for rows in `purchase_access` whose `payment_status` is `paid`. The QR opens `/qr/purchase/<access-token>`. That page requires the buyer to be signed in as the same account that owns the purchase, shows the product/file name, creator name, buyer name, and creates a five-minute signed Storage URL for the purchased file.

**Important:** this repository currently has no checkout/payment gateway or verified payment webhook. Do not insert a `paid` row from browser code. The payment provider's trusted server-side webhook (or a server using the Supabase service-role key) must insert a row into `purchase_access` only after independently verifying successful payment. Populate `buyer_id`, `product_id`, `buyer_name`, `creator_name`, `product_title`, and set `payment_status='paid'`, `paid_at=now()`. The table deliberately grants no insert/update privileges to browser users.

Example server-side insert shape (service role only):

```ts
await adminSupabase.from("purchase_access").insert({
  buyer_id: verifiedBuyerId,
  product_id: verifiedProductId,
  buyer_name: verifiedBuyerName,
  creator_name: verifiedCreatorName,
  product_title: verifiedProductTitle,
  payment_status: "paid",
  paid_at: new Date().toISOString(),
});
```

Never expose the service-role key in a `NEXT_PUBLIC_` variable or client component. The purchase QR is a bearer-like secret, but this implementation additionally requires the original buyer account to be signed in before displaying purchase details or a download link.
