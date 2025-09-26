// Sample product data
const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    price: 299.99,
    image: "https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=400",
    description: "Premium noise-canceling wireless headphones with 30-hour battery life",
    category: "electronics",
    stock: 50
  },
  {
    id: 2,
    name: "Smart Watch",
    price: 399.99,
    image: "https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=400",
    description: "Advanced fitness tracking with heart rate monitor and GPS",
    category: "electronics",
    stock: 30
  },
  {
    id: 3,
    name: "Casual T-Shirt",
    price: 29.99,
    image: "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=400",
    description: "Comfortable cotton t-shirt perfect for everyday wear",
    category: "clothing",
    stock: 100
  },
  {
    id: 4,
    name: "Denim Jeans",
    price: 79.99,
    image: "https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg?auto=compress&cs=tinysrgb&w=400",
    description: "Classic slim-fit denim jeans with stretch comfort",
    category: "clothing",
    stock: 75
  },
  {
    id: 5,
    name: "Programming Book",
    price: 49.99,
    image: "https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=400",
    description: "Complete guide to modern web development",
    category: "books",
    stock: 60
  },
  {
    id: 6,
    name: "Coffee Table",
    price: 199.99,
    image: "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400",
    description: "Modern glass coffee table with metal frame",
    category: "home",
    stock: 15
  },
  {
    id: 7,
    name: "Bluetooth Speaker",
    price: 89.99,
    image: "https://images.pexels.com/photos/3394651/pexels-photo-3394651.jpeg?auto=compress&cs=tinysrgb&w=400",
    description: "Portable wireless speaker with crystal clear sound",
    category: "electronics",
    stock: 45
  },
  {
    id: 8,
    name: "Running Shoes",
    price: 129.99,
    image: "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=400",
    description: "Lightweight running shoes with advanced cushioning",
    category: "clothing",
    stock: 55
  }
];

// Global variables
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let isLoginMode = true;
let currentProduct = null;
let currentQuantity = 1;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
  updateCartCount();
  initializePage();
  setupEventListeners();
});

function initializePage() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  
  switch(currentPage) {
    case 'index.html':
    case '':
      // Home page is already set up
      break;
    case 'products.html':
      loadProducts();
      break;
    case 'cart.html':
      loadCart();
      break;
    case 'login.html':
      // Login page is already set up
      break;
    case 'orders.html':
      loadOrders();
      break;
  }
}

function setupEventListeners() {
  // Mobile menu toggle
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }

  // Search functionality
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', filterProducts);
  }

  // Filter functionality
  const categoryFilter = document.getElementById('categoryFilter');
  const sortFilter = document.getElementById('sortFilter');
  
  if (categoryFilter) {
    categoryFilter.addEventListener('change', filterProducts);
  }
  
  if (sortFilter) {
    sortFilter.addEventListener('change', filterProducts);
  }

  // Auth form
  const authForm = document.getElementById('authForm');
  if (authForm) {
    authForm.addEventListener('submit', handleAuth);
  }

  // Modal close
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => {
    const closeBtn = modal.querySelector('.close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
      });
    }
    
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.style.display = 'none';
      }
    });
  });
}

// Product functions
function loadProducts() {
  const productsGrid = document.getElementById('productsGrid');
  if (!productsGrid) return;

  displayProducts(products);
}

function displayProducts(productsToShow) {
  const productsGrid = document.getElementById('productsGrid');
  if (!productsGrid) return;

  productsGrid.innerHTML = productsToShow.map(product => `
    <div class="product-card">
      <img src="${product.image}" alt="${product.name}" />
      <div class="product-info">
        <h3>${product.name}</h3>
        <p class="product-price">$${product.price.toFixed(2)}</p>
        <div style="display: flex; gap: 0.5rem;">
          <button class="btn btn-small btn-secondary" onclick="showProductDetails(${product.id})">View Details</button>
          <button class="btn btn-small btn-primary" onclick="addToCartFromList(${product.id})">Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('');
}

function filterProducts() {
  const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
  const categoryFilter = document.getElementById('categoryFilter')?.value || 'all';
  const sortFilter = document.getElementById('sortFilter')?.value || 'name';

  let filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                         product.description.toLowerCase().includes(searchTerm);
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  // Sort products
  filteredProducts.sort((a, b) => {
    switch(sortFilter) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      default:
        return 0;
    }
  });

  displayProducts(filteredProducts);
}

function showProductDetails(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  currentProduct = product;
  currentQuantity = 1;

  const modal = document.getElementById('productModal');
  document.getElementById('modalImage').src = product.image;
  document.getElementById('modalTitle').textContent = product.name;
  document.getElementById('modalPrice').textContent = `$${product.price.toFixed(2)}`;
  document.getElementById('modalDescription').textContent = product.description;
  document.getElementById('quantity').textContent = currentQuantity;

  modal.style.display = 'block';
}

function changeQuantity(change) {
  const newQuantity = currentQuantity + change;
  if (newQuantity >= 1 && newQuantity <= (currentProduct?.stock || 1)) {
    currentQuantity = newQuantity;
    document.getElementById('quantity').textContent = currentQuantity;
  }
}

function addToCartFromList(productId) {
  addToCartById(productId, 1);
}

function addToCart() {
  if (currentProduct) {
    addToCartById(currentProduct.id, currentQuantity);
    document.getElementById('productModal').style.display = 'none';
  }
}

function addToCartById(productId, quantity) {
  if (!currentUser) {
    alert('Please login to add items to cart');
    window.location.href = 'login.html';
    return;
  }

  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      id: productId,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: quantity
    });
  }

  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  
  // Show success message
  showMessage('Product added to cart!', 'success');
}

// Cart functions
function loadCart() {
  const cartItems = document.getElementById('cartItems');
  const emptyCart = document.getElementById('emptyCart');
  
  if (!currentUser) {
    if (emptyCart) {
      emptyCart.innerHTML = `
        <div class="empty-cart-content">
          <div class="empty-cart-icon">🔒</div>
          <h2>Please login to view your cart</h2>
          <a href="login.html" class="btn btn-primary">Login</a>
        </div>
      `;
      emptyCart.style.display = 'block';
    }
    return;
  }

  if (cart.length === 0) {
    if (emptyCart) emptyCart.style.display = 'block';
    if (cartItems) cartItems.style.display = 'none';
    return;
  }

  if (emptyCart) emptyCart.style.display = 'none';
  if (cartItems) {
    cartItems.style.display = 'block';
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="cart-item-info">
          <h3>${item.name}</h3>
          <p class="cart-item-price">$${item.price.toFixed(2)}</p>
          <div class="quantity-controls">
            <button class="quantity-btn" onclick="updateCartQuantity(${item.id}, -1)">-</button>
            <span>${item.quantity}</span>
            <button class="quantity-btn" onclick="updateCartQuantity(${item.id}, 1)">+</button>
          </div>
        </div>
        <div class="cart-item-total">
          <p>$${(item.price * item.quantity).toFixed(2)}</p>
          <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
        </div>
      </div>
    `).join('');
  }

  updateCartSummary();
}

function updateCartQuantity(productId, change) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;

  item.quantity += change;
  
  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  localStorage.setItem('cart', JSON.stringify(cart));
  loadCart();
  updateCartCount();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  localStorage.setItem('cart', JSON.stringify(cart));
  loadCart();
  updateCartCount();
}

function updateCartSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const subtotalEl = document.getElementById('subtotal');
  const shippingEl = document.getElementById('shipping');
  const taxEl = document.getElementById('tax');
  const totalEl = document.getElementById('total');

  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (shippingEl) shippingEl.textContent = subtotal >= 50 ? 'Free' : `$${shipping.toFixed(2)}`;
  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

function updateCartCount() {
  const cartCount = document.querySelector('.cart-count');
  if (cartCount) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
  }
}

function checkout() {
  if (!currentUser) {
    alert('Please login to checkout');
    window.location.href = 'login.html';
    return;
  }

  if (cart.length === 0) {
    alert('Your cart is empty');
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const order = {
    id: Date.now(),
    userId: currentUser.id,
    items: [...cart],
    subtotal: subtotal,
    shipping: shipping,
    tax: tax,
    total: total,
    status: 'pending',
    date: new Date().toISOString()
  };

  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));

  // Clear cart
  cart = [];
  localStorage.setItem('cart', JSON.stringify(cart));

  alert('Order placed successfully!');
  window.location.href = 'orders.html';
}

// Auth functions
function toggleAuthMode() {
  isLoginMode = !isLoginMode;
  
  const authTitle = document.getElementById('authTitle');
  const authSubtitle = document.getElementById('authSubtitle');
  const authButton = document.getElementById('authButton');
  const switchText = document.getElementById('switchText');
  const confirmPasswordGroup = document.getElementById('confirmPasswordGroup');

  if (isLoginMode) {
    authTitle.textContent = 'Sign In to Your Account';
    authSubtitle.textContent = 'Welcome back!';
    authButton.textContent = 'Sign In';
    switchText.innerHTML = 'Don\'t have an account? <button type="button" class="link-button" onclick="toggleAuthMode()">Sign Up</button>';
    confirmPasswordGroup.style.display = 'none';
  } else {
    authTitle.textContent = 'Create New Account';
    authSubtitle.textContent = 'Join MyShop today';
    authButton.textContent = 'Sign Up';
    switchText.innerHTML = 'Already have an account? <button type="button" class="link-button" onclick="toggleAuthMode()">Sign In</button>';
    confirmPasswordGroup.style.display = 'block';
  }

  // Clear form
  document.getElementById('authForm').reset();
  clearAuthMessage();
}

function handleAuth(e) {
  e.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  if (isLoginMode) {
    // Login
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      currentUser = user;
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      showAuthMessage('Login successful!', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    } else {
      showAuthMessage('Invalid email or password', 'error');
    }
  } else {
    // Sign up
    if (password !== confirmPassword) {
      showAuthMessage('Passwords do not match', 'error');
      return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    if (users.find(u => u.email === email)) {
      showAuthMessage('Email already exists', 'error');
      return;
    }

    const newUser = {
      id: Date.now(),
      email: email,
      password: password
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    showAuthMessage('Account created successfully!', 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1000);
  }
}

function togglePassword() {
  const passwordInput = document.getElementById('password');
  const passwordToggle = document.querySelector('.password-toggle');
  
  if (passwordInput.type === 'password') {
    passwordInput.type = 'text';
    passwordToggle.textContent = '🙈';
  } else {
    passwordInput.type = 'password';
    passwordToggle.textContent = '👁️';
  }
}

function showAuthMessage(message, type) {
  const messageEl = document.getElementById('authMessage');
  messageEl.textContent = message;
  messageEl.className = `auth-message ${type}`;
  messageEl.style.display = 'block';
}

function clearAuthMessage() {
  const messageEl = document.getElementById('authMessage');
  messageEl.style.display = 'none';
}

// Orders functions
function loadOrders() {
  const ordersContainer = document.getElementById('ordersContainer');
  const emptyOrders = document.getElementById('emptyOrders');
  
  if (!currentUser) {
    if (emptyOrders) {
      emptyOrders.innerHTML = `
        <div class="empty-orders-content">
          <div class="empty-orders-icon">🔒</div>
          <h2>Please login to view your orders</h2>
          <a href="login.html" class="btn btn-primary">Login</a>
        </div>
      `;
      emptyOrders.style.display = 'block';
    }
    return;
  }

  const userOrders = orders.filter(order => order.userId === currentUser.id);

  if (userOrders.length === 0) {
    if (emptyOrders) emptyOrders.style.display = 'block';
    if (ordersContainer) ordersContainer.style.display = 'none';
    return;
  }

  if (emptyOrders) emptyOrders.style.display = 'none';
  if (ordersContainer) {
    ordersContainer.style.display = 'block';
    ordersContainer.innerHTML = userOrders.map(order => `
      <div class="order-card">
        <div class="order-header">
          <div class="order-info">
            <h3>Order #${order.id}</h3>
            <div class="order-meta">
              <span>📅 ${new Date(order.date).toLocaleDateString()}</span>
              <span>📦 ${order.items.length} items</span>
            </div>
          </div>
          <span class="order-status status-${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
        </div>
        
        <div class="order-items-preview">
          ${order.items.slice(0, 3).map(item => `
            <img src="${item.image}" alt="${item.name}" class="order-item-image" />
          `).join('')}
          ${order.items.length > 3 ? `<div class="more-items">+${order.items.length - 3}</div>` : ''}
        </div>
        
        <div class="order-actions">
          <div class="order-total">Total: $${order.total.toFixed(2)}</div>
          <button class="view-details-btn" onclick="showOrderDetails(${order.id})">View Details</button>
        </div>
      </div>
    `).join('');
  }
}

function showOrderDetails(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;

  const modal = document.getElementById('orderModal');
  const orderDetails = document.getElementById('orderDetails');

  orderDetails.innerHTML = `
    <div class="order-details-header">
      <h2>Order #${order.id}</h2>
      <span class="order-status status-${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
    </div>
    
    <div class="order-details-info">
      <p><strong>Date:</strong> ${new Date(order.date).toLocaleDateString()}</p>
      <p><strong>Items:</strong> ${order.items.length}</p>
    </div>
    
    <div class="order-items-detailed">
      <h3>Items</h3>
      ${order.items.map(item => `
        <div class="order-item-detailed">
          <img src="${item.image}" alt="${item.name}" />
          <div class="item-info">
            <h4>${item.name}</h4>
            <p>Quantity: ${item.quantity}</p>
            <p>Price: $${item.price.toFixed(2)} each</p>
          </div>
          <div class="item-total">
            $${(item.price * item.quantity).toFixed(2)}
          </div>
        </div>
      `).join('')}
    </div>
    
    <div class="order-summary-detailed">
      <div class="summary-row">
        <span>Subtotal:</span>
        <span>$${order.subtotal.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Shipping:</span>
        <span>${order.shipping === 0 ? 'Free' : '$' + order.shipping.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Tax:</span>
        <span>$${order.tax.toFixed(2)}</span>
      </div>
      <div class="summary-row total">
        <span>Total:</span>
        <span>$${order.total.toFixed(2)}</span>
      </div>
    </div>
  `;

  modal.style.display = 'block';
}

// Utility functions
function showMessage(message, type) {
  // Create a temporary message element
  const messageEl = document.createElement('div');
  messageEl.className = `message ${type}`;
  messageEl.textContent = message;
  messageEl.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 2rem;
    border-radius: 8px;
    color: white;
    font-weight: 600;
    z-index: 3000;
    animation: slideIn 0.3s ease;
  `;
  
  if (type === 'success') {
    messageEl.style.backgroundColor = '#10b981';
  } else if (type === 'error') {
    messageEl.style.backgroundColor = '#ef4444';
  }

  document.body.appendChild(messageEl);

  setTimeout(() => {
    messageEl.remove();
  }, 3000);
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  .order-details-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .order-details-info {
    margin-bottom: 2rem;
  }
  
  .order-items-detailed h3 {
    margin-bottom: 1rem;
  }
  
  .order-item-detailed {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 0;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .order-item-detailed img {
    width: 60px;
    height: 60px;
    object-fit: cover;
    border-radius: 6px;
  }
  
  .order-item-detailed .item-info {
    flex: 1;
  }
  
  .order-item-detailed .item-info h4 {
    margin-bottom: 0.25rem;
  }
  
  .order-item-detailed .item-total {
    font-weight: 600;
    color: #2563eb;
  }
  
  .order-summary-detailed {
    margin-top: 2rem;
    padding-top: 1rem;
    border-top: 1px solid #e5e7eb;
  }
  
  .more-items {
    width: 50px;
    height: 50px;
    background: #f3f4f6;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.875rem;
    color: #6b7280;
  }
    
`;
document.head.appendChild(style);
