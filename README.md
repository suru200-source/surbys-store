# Surby's storefront

Photo-led product storefront with a Razorpay Standard Checkout integration scaffold. The server calculates the total from its own catalog, creates Razorpay orders, verifies the checkout signature, and confirms the captured payment before marking an order paid.

## Run locally

Requires Node.js 20 or newer.

1. Open a terminal in this folder and run `npm install`.
2. Copy `.env.example` to `.env`.
3. In Razorpay Dashboard, switch to **Test Mode** and create a test API key pair. Put the Test Key ID and Test Key Secret in `.env`. Keep the secret in this server-side file; do not put it in `script.js`, publish it, or send it in chat.
4. Keep `RAZORPAY_MODE=test`. The example delivery charge of `0` is for test checkout only.
5. Run `npm start` and open `http://localhost:3000`. Do not open `index.html` directly as a `file:///` URL; checkout needs the server.

## Production container

The included Dockerfile builds the storefront and Node server together and keeps order data under `/data`, which must be mounted to persistent private storage by the host. For a local container, build with `docker build -t surbys-store .` and run with `docker run --env-file .env -p 3000:3000 -v surbys-order-data:/data surbys-store`. The health endpoint is `/healthz`.

Do not deploy without a persistent volume for `/data`; a container rebuild or restart on ephemeral storage can otherwise lose order records.

Test mode does not charge real money. Follow Razorpay's current test credentials and test payment details in its Dashboard documentation.

## Before accepting live orders

- Wait until Razorpay marks the merchant account active and enables live payments.
- Deploy this Node server and storefront together on a host that supports Node.js 20+, HTTPS, environment secrets, and persistent storage. The order log contains customer delivery details; keep it outside the public website directory and restrict access. Set `ORDER_DATA_DIR` to a persistent private location on the host.
- Add live Razorpay keys only to the host's private environment settings. Set `RAZORPAY_MODE=live` there. Never commit `.env` or expose `RAZORPAY_KEY_SECRET` in browser code.
- Configure a Razorpay webhook to `https://YOUR-DOMAIN/api/razorpay/webhook`, subscribe to `payment.captured`, and place its separate webhook secret in `RAZORPAY_WEBHOOK_SECRET`. Webhook signatures use the raw request body and the webhook secret, not the API key secret.
- Turn on automatic payment capture in the Razorpay Dashboard. This integration verifies captured payments before recording an order as paid.
- Set `SHIPPING_FEE_RUPEES` to the actual delivery charge. If delivery is free, set `LIVE_FREE_SHIPPING_CONFIRM=yes` as a deliberate live configuration.
- Add the real store contact details, dispatch/delivery expectations, returns/refunds, privacy notice, and terms before sending the public URL to Razorpay or customers. These details need the owner's choices and must not be guessed.
- Place a test order and confirm a captured payment and fulfillment record before opening the store to customers.

The payment API uses the server-side create-order and signature-verification flow. The browser's success callback alone is not treated as proof of payment. See [Razorpay Standard Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/), [Razorpay's payment verification notes](https://github.com/razorpay/razorpay-node/blob/master/documents/paymentVerfication.md), and [Razorpay's webhook guidance](https://razorpay.com/docs/webhooks/).

## Order records

Verified and pending orders are appended to `orders.jsonl` under the private data directory (by default one folder above this website). Each record includes the selected products, order/payment references, status, and shipping details. Fulfil paid orders from this private file; it is not served to website visitors.

