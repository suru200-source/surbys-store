const products = window.SURBY_PRODUCTS || [];

const grid = document.getElementById('productGrid');
const itemCount = document.getElementById('itemCount');
const noResults = document.getElementById('noResults');
const searchInput = document.getElementById('searchInput');
const bagCount = document.getElementById('bagCount');
const bagDrawer = document.getElementById('bagDrawer');
const overlay = document.getElementById('overlay');
const bagItems = document.getElementById('bagItems');
const bagEmpty = document.getElementById('bagEmpty');
const bagFooter = document.getElementById('bagFooter');
const toast = document.getElementById('toast');
const quickView = document.getElementById('quickView');
const checkoutDialog = document.getElementById('checkoutDialog');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutStatus = document.getElementById('checkoutStatus');
const payButton = document.getElementById('payButton');
const checkoutSuccess = document.getElementById('checkoutSuccess');
let activeFilter = 'all';
let bag = [];
let toastTimer;

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = products.filter(product => (activeFilter === 'all' || product.category === activeFilter) && (!query || `${product.name} ${product.category} ${product.note}`.toLowerCase().includes(query)));
  itemCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'piece' : 'pieces'}`;
  noResults.hidden = filtered.length !== 0;
  grid.innerHTML = filtered.map(product => `
    <article class="product-card" data-id="${product.id}">
      <div class="product-image-wrap" data-open="${product.id}" tabindex="0" role="button" aria-label="View ${product.name}">
        <img class="product-image${product.imageMode === 'contain' ? ' product-image--contain' : ''}" src="assets/${product.image}" alt="${product.alt}" loading="lazy">
        <span class="product-tag">${product.label}</span>
        <button class="heart-button" aria-label="Save ${product.name}" aria-pressed="false">♡</button>
      </div>
      <div class="product-info"><div><h3>${product.name}</h3><p>${product.note}</p><strong class="product-price">₹${product.price}</strong></div><button class="discover-button" data-open="${product.id}">Discover ↗</button></div>
    </article>`).join('');
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function setFilter(filter) {
  activeFilter = filter;
  document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.toggle('active', chip.dataset.filter === filter));
  renderProducts();
}

function productById(id) { return products.find(product => product.id === id); }

function openQuickView(id) {
  const product = productById(id);
  if (!product) return;
  const modalImage = document.getElementById('modalImage');
  modalImage.src = `assets/${product.image}`;
  modalImage.alt = product.alt;
  modalImage.classList.toggle('product-image--contain', product.imageMode === 'contain');
  document.getElementById('modalCategory').textContent = product.label;
  document.getElementById('modalTitle').textContent = product.name;
  document.getElementById('modalDescription').textContent = `${product.note}. A lovely little finishing touch for the moments, big and small, that make up your day.`;
  document.getElementById('modalPrice').textContent = `₹${product.price}`;
  document.getElementById('modalAdd').dataset.add = id;
  quickView.showModal();
}

function renderBag() {
  bagCount.textContent = bag.length;
  bagEmpty.hidden = bag.length > 0;
  bagFooter.hidden = bag.length === 0;
  const subtotal = bag.reduce((sum, id) => sum + (productById(id)?.price || 0), 0);
  document.getElementById('bagSubtotal').textContent = `₹${subtotal}`;
  bagItems.innerHTML = bag.map((id, index) => {
    const product = productById(id);
    return `<div class="bag-item"><img class="${product.imageMode === 'contain' ? 'product-image--contain' : ''}" src="assets/${product.image}" alt=""><div><strong>${product.name}</strong><small>${product.note}</small><small class="bag-price">₹${product.price}</small></div><button data-remove="${index}" aria-label="Remove ${product.name}">×</button></div>`;
  }).join('');
}

function openBag() {
  renderBag();
  overlay.hidden = false;
  requestAnimationFrame(() => bagDrawer.classList.add('open'));
  bagDrawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeBag() {
  bagDrawer.classList.remove('open');
  bagDrawer.setAttribute('aria-hidden', 'true');
  overlay.hidden = true;
  document.body.style.overflow = '';
}

document.querySelectorAll('.filter-chip').forEach(chip => chip.addEventListener('click', () => setFilter(chip.dataset.filter)));
document.querySelectorAll('[data-filter-link]').forEach(link => link.addEventListener('click', () => setFilter(link.dataset.filterLink)));
searchInput.addEventListener('input', renderProducts);
document.getElementById('searchToggle').addEventListener('click', () => {
  const box = document.getElementById('searchBox');
  box.classList.toggle('search-open');
  if (box.classList.contains('search-open')) searchInput.focus();
});
document.getElementById('menuToggle').addEventListener('click', () => document.querySelector('.desktop-nav').classList.toggle('open'));
document.querySelectorAll('.desktop-nav a').forEach(link => link.addEventListener('click', () => document.querySelector('.desktop-nav').classList.remove('open')));
document.getElementById('bagButton').addEventListener('click', openBag);
document.querySelector('.close-bag').addEventListener('click', closeBag);
overlay.addEventListener('click', closeBag);
document.getElementById('continueShopping').addEventListener('click', closeBag);
document.querySelector('.modal-close').addEventListener('click', () => quickView.close());
quickView.addEventListener('click', event => { if (event.target === quickView) quickView.close(); });

grid.addEventListener('click', event => {
  const heart = event.target.closest('.heart-button');
  if (heart) {
    const liked = heart.classList.toggle('liked');
    heart.textContent = liked ? '♥' : '♡';
    heart.setAttribute('aria-pressed', liked);
    if (liked) showToast('Saved to your favourites');
    return;
  }
  const opener = event.target.closest('[data-open]');
  if (opener) openQuickView(opener.dataset.open);
});
grid.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.product-image-wrap')) {
    event.preventDefault();
    openQuickView(event.target.dataset.open);
  }
});
document.getElementById('modalAdd').addEventListener('click', event => {
  const id = event.currentTarget.dataset.add;
  bag.push(id);
  renderBag();
  quickView.close();
  showToast('A lovely little thing was added to your bag');
});
bagItems.addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  bag.splice(Number(button.dataset.remove), 1);
  renderBag();
});

function setCheckoutStatus(message, isError) {
  checkoutStatus.textContent = message;
  checkoutStatus.classList.toggle('error', Boolean(isError));
  checkoutStatus.classList.toggle('visible', Boolean(message));
}

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Razorpay checkout could not load. Check your connection and try again.'));
    document.head.appendChild(script);
  });
}

document.getElementById('startCheckout').addEventListener('click', () => {
  closeBag();
  checkoutForm.reset();
  setCheckoutStatus('', false);
  checkoutDialog.showModal();
});
document.getElementById('checkoutClose').addEventListener('click', () => checkoutDialog.close());
checkoutDialog.addEventListener('click', event => { if (event.target === checkoutDialog) checkoutDialog.close(); });
document.getElementById('finishCheckout').addEventListener('click', () => checkoutSuccess.close());

checkoutForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!bag.length) {
    setCheckoutStatus('Your bag is empty. Add something lovely first.', true);
    return;
  }
  if (location.protocol === 'file:') {
    setCheckoutStatus('Checkout needs the store server. Follow the local setup steps in README.md, then open http://localhost:3000.', true);
    return;
  }

  payButton.disabled = true;
  payButton.textContent = 'Preparing secure payment…';
  setCheckoutStatus('', false);
  const formData = new FormData(checkoutForm);
  const customer = Object.fromEntries(formData.entries());
  const counts = new Map();
  bag.forEach(id => counts.set(id, (counts.get(id) || 0) + 1));
  const items = Array.from(counts, ([id, quantity]) => ({ id, quantity }));

  try {
    const orderResponse = await fetch('/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, customer })
    });
    const order = await orderResponse.json();
    if (!orderResponse.ok) throw new Error(order.error || 'Could not prepare your order.');
    await loadRazorpayCheckout();
    setCheckoutStatus(`Your total is ₹${order.totalRupees}, including ₹${order.shippingFeeRupees} delivery.`, false);

    const checkout = new Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: "Surby's",
      description: `${items.reduce((sum, item) => sum + item.quantity, 0)} little things`,
      order_id: order.orderId,
      prefill: { name: customer.name, email: customer.email, contact: customer.phone },
      notes: { receipt: order.receipt },
      theme: { color: '#79564b' },
      handler: async payment => {
        payButton.disabled = true;
        setCheckoutStatus('Confirming your payment securely…', false);
        try {
          const verifyResponse = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payment)
          });
          const verified = await verifyResponse.json();
          if (!verifyResponse.ok || !verified.success) throw new Error(verified.error || 'Payment confirmation is still pending.');
          document.getElementById('successDetails').textContent = `Order ${verified.receipt} · Total ₹${verified.totalRupees}. Keep this reference for your records.`;
          checkoutDialog.close();
          bag = [];
          renderBag();
          checkoutSuccess.showModal();
        } catch (error) {
          setCheckoutStatus(`${error.message} Please keep your Razorpay payment reference and contact the store before retrying.`, true);
        } finally {
          payButton.disabled = false;
          payButton.innerHTML = 'Continue to secure payment <span>↗</span>';
        }
      },
      modal: { ondismiss: () => setCheckoutStatus('Payment was not completed. Your items are still in your bag.', true) }
    });
    checkout.on('payment.failed', response => {
      const description = response.error && response.error.description;
      setCheckoutStatus(description || 'Payment was not completed. Your items are still in your bag.', true);
    });
    checkout.open();
  } catch (error) {
    setCheckoutStatus(error.message || 'Checkout could not start. Please try again.', true);
  } finally {
    payButton.disabled = false;
    payButton.innerHTML = 'Continue to secure payment <span>↗</span>';
  }
});

renderProducts();
