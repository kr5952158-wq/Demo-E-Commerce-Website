// Simple product data (replace/extend as needed)
const PRODUCTS = [
  { id: 'p1', name: 'Blue Hoodie', price: 899, img: 'images/shopping.webp', desc: 'Comfortable cotton hoodie, unisex.' },
  { id: 'p2', name: 'Minimalist Lamp', price: 1299, img: 'images/Lamp.webp', desc: 'Stylish desk lamp with warm light.' },
  { id: 'p3', name: 'Canvas Tote Bag', price: 299, img: 'images/tote bag.webp', desc: 'Eco-friendly reusable bag.' },
  { id: 'p4', name: 'Wireless Earbuds', price: 2199, img: 'images/earbuds.webp', desc: 'Compact true wireless earbuds.' },
  { id: 'p5', name: 'Ceramic Mug', price: 249, img: 'images/bug.webp', desc: 'Handmade feel, 350ml.' },
  { id: 'p6', name: 'Plant Pot', price: 399, img: 'images/Pot.webp', desc: 'Small indoor plant pot.' }
];

// Elements
const productsGrid = document.getElementById('products-grid');
const cartCount = document.getElementById('cart-count');
const openCartBtn = document.getElementById('open-cart');
const cartModal = document.getElementById('cart-modal');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsEl = document.getElementById('cart-items');
const cartSubtotalEl = document.getElementById('cart-subtotal');
const clearCartBtn = document.getElementById('clear-cart');
const checkoutBtn = document.getElementById('checkout');
const yearEl = document.getElementById('year');

// App state (cart stored as {productId: qty})
let cart = {};

// Helpers for localStorage
const STORAGE_KEY = 'komalshop_cart_v1';
function saveCart() { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }
function loadCart() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try { cart = JSON.parse(raw) || {}; } catch(e){ cart = {}; }
  } else cart = {};
}

// Render products
function renderProducts(){
  productsGrid.innerHTML = '';
  PRODUCTS.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.img}" alt="${escapeHtml(p.name)}" />
      <div class="name">${escapeHtml(p.name)}</div>
      <div class="desc">${escapeHtml(p.desc)}</div>
      <div class="price-row">
        <div class="price">₹${p.price.toLocaleString('en-IN')}</div>
        <div>
          <button class="btn add" data-id="${p.id}">Add</button>
        </div>
      </div>
    `;
    productsGrid.appendChild(card);
  });
  // attach handlers
  document.querySelectorAll('.btn.add').forEach(b=>{
    b.addEventListener('click', e=>{
      const id = e.currentTarget.dataset.id;
      addToCart(id);
    });
  });
}

// XSS-safe simple escape
function escapeHtml(s = '') {
  return String(s).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m]; });
}

// Cart functions
function addToCart(id, qty = 1){
  cart[id] = (cart[id] || 0) + qty;
  saveCart();
  updateUI();
  // small feedback
  animateCartCount();
}

function removeFromCart(id){
  delete cart[id];
  saveCart();
  updateUI();
}

function changeQty(id, newQty){
  if (newQty <= 0) removeFromCart(id);
  else cart[id] = newQty;
  saveCart();
  updateUI();
}

function clearCart(){
  cart = {};
  saveCart();
  updateUI();
}

function getCartItemsDetailed(){
  const items = [];
  let subtotal = 0;
  for(const id in cart){
    const product = PRODUCTS.find(p=>p.id===id);
    if (!product) continue;
    const qty = cart[id];
    const total = product.price * qty;
    subtotal += total;
    items.push({ ...product, qty, total });
  }
  return { items, subtotal };
}

// UI updates
function updateUI(){
  // cart count
  const totalCount = Object.values(cart).reduce((s,q)=>s+q,0);
  cartCount.textContent = totalCount;
  // cart drawer
  renderCartPanel();
}

function renderCartPanel(){
  const { items, subtotal } = getCartItemsDetailed();
  cartItemsEl.innerHTML = '';
  if (items.length === 0) {
    cartItemsEl.innerHTML = `<div class="muted">Your cart is empty. Add something nice! 😊</div>`;
    cartSubtotalEl.textContent = `₹0`;
    return;
  }
  items.forEach(it=>{
    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `
      <img src="${it.img}" alt="${escapeHtml(it.name)}" />
      <div class="meta">
        <div style="font-weight:700">${escapeHtml(it.name)}</div>
        <div class="muted">₹${it.price.toLocaleString('en-IN')} × ${it.qty} = ₹${it.total.toLocaleString('en-IN')}</div>
      </div>
      <div class="qty-controls">
        <button class="qty-decrease" data-id="${it.id}">−</button>
        <div style="min-width:28px;text-align:center">${it.qty}</div>
        <button class="qty-increase" data-id="${it.id}">+</button>
        <button class="remove" data-id="${it.id}" title="Remove" style="margin-left:8px">🗑️</button>
      </div>
    `;
    cartItemsEl.appendChild(row);
  });

  // attach qty handlers
  cartItemsEl.querySelectorAll('.qty-decrease').forEach(b=>{
    b.addEventListener('click', e=>{
      const id = e.currentTarget.dataset.id;
      changeQty(id, (cart[id] || 0) - 1);
    });
  });
  cartItemsEl.querySelectorAll('.qty-increase').forEach(b=>{
    b.addEventListener('click', e=>{
      const id = e.currentTarget.dataset.id;
      changeQty(id, (cart[id] || 0) + 1);
    });
  });
  cartItemsEl.querySelectorAll('.remove').forEach(b=>{
    b.addEventListener('click', e=>{
      const id = e.currentTarget.dataset.id;
      removeFromCart(id);
    });
  });

  cartSubtotalEl.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
}

// Small animation for cart count (visual feedback)
function animateCartCount(){
  cartCount.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease' });
}

// Modal controls
openCartBtn.addEventListener('click', ()=>{ cartModal.classList.add('show'); cartModal.setAttribute('aria-hidden','false'); });
closeCartBtn.addEventListener('click', ()=>{ cartModal.classList.remove('show'); cartModal.setAttribute('aria-hidden','true'); });
cartModal.addEventListener('click', (e)=>{ if (e.target === cartModal) { cartModal.classList.remove('show'); cartModal.setAttribute('aria-hidden','true'); } });

// Clear & Checkout
clearCartBtn.addEventListener('click', ()=>{
  if (confirm('Are you sure you want to clear the cart?')) clearCart();
});
checkoutBtn.addEventListener('click', ()=>{
  const { items, subtotal } = getCartItemsDetailed();
  if (items.length === 0) { alert('Cart is empty. Add some products first.'); return; }
  // Simple mock checkout
  alert(`Thank you! Your order total is ₹${subtotal.toLocaleString('en-IN')}. (This is a demo checkout.)`);
  clearCart();
  cartModal.classList.remove('show');
});

// Contact form (mock)
document.getElementById('contact-form').addEventListener('submit', e=>{
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();
  if (!name || !email || !message) { alert('Please fill all fields.'); return; }
  // In real app, send to backend. Here, just show toast.
  alert('Message sent — thank you! 🎉');
  e.target.reset();
});

// Init
function init(){
  loadCart();
  renderProducts();
  updateUI();
  yearEl.textContent = new Date().getFullYear();
}
init();
