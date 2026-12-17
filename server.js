require('dotenv').config();

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const Razorpay = require('razorpay');
const products = require('./catalog.js');

const app = express();
const port = Number(process.env.PORT || 3000);
const mode = (process.env.RAZORPAY_MODE || 'test').toLowerCase();
const keyId = process.env.RAZORPAY_KEY_ID || '';
const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
const shippingFeeText = process.env.SHIPPING_FEE_RUPEES;
const shippingFeeRupees = shippingFeeText === undefined || shippingFeeText === '' ? null : Number(shippingFeeText);
const dataDirectory = process.env.ORDER_DATA_DIR || path.resolve(__dirname, '..', '.surby-order-data');
const ordersFile = path.join(dataDirectory, 'orders.jsonl');
const productById = new Map(products.map(product => [product.id, product]));
const orders = new Map();
let writeQueue = Promise.resolve();

const gateway = keyId && keySecret ? new Razorpay({ key_id: keyId, key_secret: keySecret }) : null;

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.post('/api/razorpay/webhook', express.raw({ type: 'application/json', limit: '64kb' }), async (req, res) => {
  if (!webhookSecret) return res.status(503).send('Webhook secret is not configured.');
  const signature = String(req.get('x-razorpay-signature') || '');
  const expected = crypto.createHmac('sha256', webhookSecret).update(req.body).digest('hex');
  if (!safeEqualHex(expected, signature)) return res.status(400).send('Invalid webhook signature.');

  let event;
  try {
    event = JSON.parse(req.body.toString('utf8'));
  } catch (_) {
    return res.status(400).send('Invalid webhook body.');
  }
  if (event.event !== 'payment.captured') return res.status(200).json({ received: true });

  const payment = event.payload && event.payload.payment && event.payload.payment.entity;
  if (!payment || payment.status !== 'captured' || !payment.order_id) return res.status(400).send('Captured payment details are missing.');
  const order = orders.get(payment.order_id);
  if (!order) return res.status(503).send('Order record is not available yet.');
  if (payment.amount !== order.amountPaise || payment.currency !== 'INR') return res.status(400).send('Payment does not match the order.');
  if (order.status !== 'paid') {
    await saveOrder({ ...order, status: 'paid', paymentId: payment.id, paidAt: new Date().toISOString(), paidVia: 'webhook' });
  }
  return res.status(200).json({ received: true });
});

app.use(express.json({ limit: '32kb' }));

app.get('/healthz', (req, res) => res.status(200).json({ status: 'ok' }));

function safeEqualHex(left, right) {
  if (!/^[a-f0-9]{64}$/i.test(left || '') || !/^[a-f0-9]{64}$/i.test(right || '')) return false;
  const a = Buffer.from(left, 'hex');
  const b = Buffer.from(right, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function originGuard(req, res, next) {
  const origin = req.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== req.get('host')) return res.status(403).json({ error: 'Request origin not allowed.' });
    } catch (_) {
      return res.status(403).json({ error: 'Request origin not allowed.' });
    }
  }
  next();
}

function requirePaymentSetup(res) {
  if (!gateway || !keyId || !keySecret) {
    res.status(503).json({ error: 'Checkout is not configured yet. Add Razorpay API keys to the server environment.' });
    return false;
  }
  if (mode !== 'test' && mode !== 'live') {
    res.status(503).json({ error: 'Set RAZORPAY_MODE to test or live on the server.' });
    return false;
  }
  if ((mode === 'test' && !keyId.startsWith('rzp_test_')) || (mode === 'live' && !keyId.startsWith('rzp_live_'))) {
    res.status(503).json({ error: 'The Razorpay key prefix does not match the configured payment mode.' });
    return false;
  }
  if (!Number.isFinite(shippingFeeRupees) || shippingFeeRupees < 0) {
    res.status(503).json({ error: 'Set a valid SHIPPING_FEE_RUPEES value before enabling checkout.' });
    return false;
  }
  if (mode === 'live' && shippingFeeRupees === 0 && process.env.LIVE_FREE_SHIPPING_CONFIRM !== 'yes') {
    res.status(503).json({ error: 'Set your delivery fee for live checkout. If delivery is intentionally free, set LIVE_FREE_SHIPPING_CONFIRM=yes.' });
    return false;
  }
  return true;
}

function validateCustomer(customer) {
  if (!customer || typeof customer !== 'object') return 'Enter your delivery details.';
  const name = String(customer.name || '').trim();
  const email = String(customer.email || '').trim();
  const phone = String(customer.phone || '').replace(/\D/g, '');
  const address = String(customer.address || '').trim();
  const city = String(customer.city || '').trim();
  const state = String(customer.state || '').trim();
  const postalCode = String(customer.postalCode || '').trim();
  if (name.length < 2 || name.length > 100) return 'Enter the recipient’s name.';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.';
  if (phone.length < 10 || phone.length > 13) return 'Enter a valid phone number.';
  if (address.length < 5 || address.length > 250) return 'Enter a complete delivery address.';
  if (city.length < 2 || city.length > 80 || state.length < 2 || state.length > 80) return 'Enter your city and state.';
  if (!/^\d{6}$/.test(postalCode)) return 'Enter a 6 digit Indian PIN code.';
  return null;
}

function normalizeItems(items) {
  if (!Array.isArray(items) || items.length < 1 || items.length > products.length) return { error: 'Your bag is empty or contains too many products.' };
  const counts = new Map();
  for (const item of items) {
    const id = String(item && item.id || '');
    const quantity = Number(item && item.quantity);
    if (!productById.has(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return { error: 'One or more bag items are invalid. Please refresh and try again.' };
    counts.set(id, (counts.get(id) || 0) + quantity);
    if (counts.get(id) > 20) return { error: 'The quantity limit is 20 per product.' };
  }
  return {
    items: Array.from(counts, ([id, quantity]) => {
      const product = productById.get(id);
      return { id, name: product.name, quantity, unitPriceRupees: product.price, lineTotalRupees: product.price * quantity };
    })
  };
}

async function saveOrder(order) {
  writeQueue = writeQueue.then(async () => {
    await fs.promises.mkdir(dataDirectory, { recursive: true });
    await fs.promises.appendFile(ordersFile, `${JSON.stringify(order)}\n`, { encoding: 'utf8', mode: 0o600 });
    orders.set(order.gatewayOrderId, order);
  });
  await writeQueue;
}

async function loadOrders() {
  try {
    const text = await fs.promises.readFile(ordersFile, 'utf8');
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim()) continue;
      try {
        const order = JSON.parse(line);
        if (order.gatewayOrderId) orders.set(order.gatewayOrderId, order);
      } catch (_) {
        // Ignore a truncated final record; the previous records remain usable.
      }
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

app.post('/api/create-order', originGuard, async (req, res) => {
  if (!requirePaymentSetup(res)) return;
  const customerError = validateCustomer(req.body.customer);
  if (customerError) return res.status(400).json({ error: customerError });
  const normalized = normalizeItems(req.body.items);
  if (normalized.error) return res.status(400).json({ error: normalized.error });

  const items = normalized.items;
  const subtotalRupees = items.reduce((sum, item) => sum + item.lineTotalRupees, 0);
  const totalRupees = subtotalRupees + shippingFeeRupees;
  const receipt = `SB${Date.now()}${crypto.randomBytes(3).toString('hex')}`.slice(0, 40);

  try {
    const razorOrder = await gateway.orders.create({
      amount: Math.round(totalRupees * 100),
      currency: 'INR',
      receipt,
      notes: { store: "Surby's", item_count: String(items.reduce((n, item) => n + item.quantity, 0)) }
    });
    const customer = req.body.customer;
    const order = {
      gatewayOrderId: razorOrder.id,
      receipt,
      status: 'created',
      mode,
      currency: 'INR',
      amountPaise: razorOrder.amount,
      subtotalRupees,
      shippingFeeRupees,
      totalRupees,
      items,
      customer: {
        name: String(customer.name).trim(),
        email: String(customer.email || '').trim(),
        phone: String(customer.phone).replace(/\D/g, ''),
        address: String(customer.address).trim(),
        city: String(customer.city).trim(),
        state: String(customer.state).trim(),
        postalCode: String(customer.postalCode).trim()
      },
      createdAt: new Date().toISOString()
    };
    await saveOrder(order);
    res.json({ keyId, orderId: razorOrder.id, amount: razorOrder.amount, currency: razorOrder.currency, receipt, subtotalRupees, shippingFeeRupees, totalRupees });
  } catch (error) {
    console.error('Razorpay order creation failed:', error.statusCode || error.name || 'provider error');
    res.status(502).json({ error: 'Razorpay could not create the payment order. Please try again shortly.' });
  }
});

app.post('/api/verify-payment', originGuard, async (req, res) => {
  if (!requirePaymentSetup(res)) return;
  const orderId = String(req.body.razorpay_order_id || '');
  const paymentId = String(req.body.razorpay_payment_id || '');
  const signature = String(req.body.razorpay_signature || '');
  const order = orders.get(orderId);
  if (!order || !paymentId || !signature) return res.status(400).json({ error: 'Payment details could not be matched to an order.' });
  if (order.status === 'paid') return res.json({ success: true, receipt: order.receipt, totalRupees: order.totalRupees });

  const expected = crypto.createHmac('sha256', keySecret).update(`${orderId}|${paymentId}`).digest('hex');
  if (!safeEqualHex(expected, signature)) return res.status(400).json({ error: 'Payment signature check failed.' });

  try {
    const payment = await gateway.payments.fetch(paymentId);
    if (payment.order_id !== orderId || payment.amount !== order.amountPaise || payment.currency !== 'INR') {
      return res.status(400).json({ error: 'Payment details do not match this order.' });
    }
    if (payment.status !== 'captured') {
      return res.status(409).json({ error: 'Payment is not captured yet. Please contact the store before trying again.' });
    }
    const paidOrder = { ...order, status: 'paid', paymentId, paidAt: new Date().toISOString() };
    await saveOrder(paidOrder);
    res.json({ success: true, receipt: order.receipt, totalRupees: order.totalRupees });
  } catch (error) {
    console.error('Razorpay payment verification failed:', error.statusCode || error.name || 'provider error');
    res.status(502).json({ error: 'We could not verify the payment yet. Please keep your payment reference and contact the store.' });
  }
});

app.use(express.static(__dirname, { dotfiles: 'ignore', index: 'index.html' }));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

loadOrders().then(() => {
  app.listen(port, () => console.log(`Surby's storefront listening on port ${port} (${mode} mode)`));
}).catch(error => {
  console.error('Could not load private order data:', error.code || error.name);
  process.exitCode = 1;
});
