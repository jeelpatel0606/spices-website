// Load products and render cards
const productsContainer = document.getElementById('products');
const searchInput = document.getElementById('search');
let products = [];

fetch('products.json')
  .then(r => r.json())
  .then(data => { products = data; renderProducts(products); })
  .catch(err => { productsContainer.innerHTML = '<div class="col-12">Failed to load products.</div>'; console.error(err); });

function renderProducts(list) {
  if (!list.length) { productsContainer.innerHTML = '<div class="col-12">No products found.</div>'; return; }
  productsContainer.innerHTML = '';
  list.forEach(p => {
    const col = document.createElement('div'); col.className = 'col-sm-6 col-md-4';
    col.innerHTML = `
      <div class="card h-100">
        <img src="${p.image}" class="card-img-top" alt="${p.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${p.name}</h5>
          <p class="card-text small text-muted">${p.description}</p>
          <div class="mt-auto d-flex justify-content-between align-items-center">
            <div class="product-price">$${p.price} <small class="text-muted">/${p.unit}</small></div>
            <div>
              <button class="btn btn-sm btn-success snipcart-add-item"
                data-item-id="${p.id}"
                data-item-name="${p.name}"
                data-item-price="${p.price}"
                data-item-url="index.html"
                data-item-description="${p.description}"
                data-item-image="${p.image}">
                Add to cart
              </button>
              <button class="btn btn-outline-primary btn-sm ms-2" onclick="openOrderModal('${p.id}')">Request / Order</button>
            </div>
          </div>
        </div>
      </div>`;
    productsContainer.appendChild(col);
  });
}

searchInput && searchInput.addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  if (!q) return renderProducts(products);
  const filtered = products.filter(p => (p.name + ' ' + p.description).toLowerCase().includes(q));
  renderProducts(filtered);
});

// Order modal logic
const orderModal = new bootstrap.Modal(document.getElementById('orderModal'));
function openOrderModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  document.getElementById('order-product-id').value = product.id;
  document.getElementById('order-product-name').value = product.name + ' — $' + product.price + '/' + product.unit;
  orderModal.show();
}

// NOTE: Replace FORM_ENDPOINT with your actual Formspree endpoint (https://formspree.io/f/xxxx)
const FORM_ENDPOINT = 'https://formspree.io/f/your-form-id';

function submitOrderForm(e) {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form).entries());
  // add product name for convenience
  const pid = data.product_id;
  const product = products.find(p => p.id === pid);
  if (product) data.product = product.name;

  fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => {
    if (res.ok) {
      alert('Request sent! We will contact you soon.');
      form.reset(); orderModal.hide();
    } else {
      alert('Failed to send request. Please try email: contact@spicecraft.example');
    }
  }).catch(err => { console.error(err); alert('Network error. Please send an email to contact@spicecraft.example'); });
  return false;
}

function submitContactForm(e) {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form).entries());
  fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => {
    if (res.ok) { alert('Message sent — thanks!'); form.reset(); }
    else { alert('Failed to send. Please email contact@spicecraft.example'); }
  }).catch(err => { console.error(err); alert('Network error. Please email contact@spicecraft.example'); });
  return false;
}
