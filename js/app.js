// --- GLOBAL STATE ---
let globalProducts = [];
let cart = JSON.parse(localStorage.getItem('pickle_cart')) || [];

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    // Determine which page we are on and run logic
    if (document.getElementById('product-grid')) {
        fetchProducts(); // Shop/Index Page
    }

    if (document.getElementById('cart-items-container')) {
        renderCartPage(); // Cart Page
    }

    checkLoginStatus();
    updateCartCount();
});

// --- 1. FETCH PRODUCTS FROM DATABASE ---
async function fetchProducts() {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '<p style="text-align:center; width:100%;">Loading fresh pickles...</p>';

    try {
        const response = await fetch('api_products.php');
        const products = await response.json();

        globalProducts = products; // Save for filtering
        renderProducts(globalProducts);
    } catch (error) {
        console.error("Error fetching products:", error);
        grid.innerHTML = '<p style="color:red; text-align:center;">Failed to connect to database.</p>';
    }
}

// --- 2. RENDER PRODUCTS ---
function renderProducts(products) {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = "";

    if (products.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center;">No pickles found!</p>`;
        return;
    }

    products.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="card-img">${p.image}</div>
            <div class="card-details">
                <div class="card-title">${p.name}</div>
                <div class="card-meta">${p.weight} • ${(p.ingredients || "").substring(0, 20)}...</div>
                <div class="card-price">৳${p.price}</div>
                <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// --- 3. FILTER & SEARCH ---
// --- AI SEARCH LOGIC ---
let searchTimeout = null; // Debounce timer

async function handleSearch(query) {
    const grid = document.getElementById('product-grid');
    
    // 1. Reset if empty
    if (!query.trim()) {
        fetchProducts(); // Reload all original products
        return;
    }

    // 2. Debounce (Wait for user to stop typing for 800ms)
    // This prevents calling the expensive AI API on every single keystroke.
    clearTimeout(searchTimeout);
    
    searchTimeout = setTimeout(async () => {
        grid.innerHTML = '<p style="text-align:center; width:100%;">Thinking... 🤖🥒</p>';

        try {
            // 3. Call the AI API
            const response = await fetch('api_ai_search.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: query })
            });

            const aiResults = await response.json();

            // 4. Render Results
            if (aiResults.status === 'error' || aiResults.length === 0) {
                grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center;">Our AI couldn't find a perfect match. Try "Spicy" or "Sweet".</p>`;
            } else {
                renderProducts(aiResults); // Reuse your existing render function
            }

        } catch (error) {
            console.error("AI Search Error:", error);
            grid.innerHTML = '<p style="color:red; text-align:center;">AI is taking a nap. Please try again.</p>';
        }
    }, 800); 
}

function filterProducts() {
    const sweet = document.getElementById('cat-sweet').checked;
    const spicy = document.getElementById('cat-spicy').checked;
    const oil = document.getElementById('cat-oil').checked;

    if (!sweet && !spicy && !oil) {
        renderProducts(globalProducts);
        return;
    }

    const filtered = globalProducts.filter(p => {
        if (sweet && p.category === 'sweet') return true;
        if (spicy && p.category === 'spicy') return true;
        if (oil && p.category === 'oil') return true;
        return false;
    });
    renderProducts(filtered);
}

// --- 4. CART LOGIC ---
function addToCart(id) {
    const product = globalProducts.find(p => p.id == id);
    if (!product) return;

    const existingItem = cart.find(item => item.id == id);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem('pickle_cart', JSON.stringify(cart));
    updateCartCount();

    // UI Feedback
    const btn = event.target;
    const originalText = btn.innerText;
    btn.innerText = "Added!";
    btn.style.background = "#333";
    setTimeout(() => {
        btn.innerText = originalText;
        btn.style.background = "";
    }, 1000);
}

function updateCartCount() {
    const count = cart.reduce((acc, item) => acc + item.quantity, 0);
    const badge = document.getElementById('cart-count');
    if (badge) badge.innerText = count;
}

// --- 5. CART PAGE RENDERING ---
function renderCartPage() {
    const container = document.getElementById('cart-items-container');
    const subtotalEl = document.getElementById('subtotal-price');
    const totalEl = document.getElementById('total-price');

    if (!container) return;

    cart = JSON.parse(localStorage.getItem('pickle_cart')) || [];

    if (cart.length === 0) {
        container.innerHTML = '<p>Your cart is empty.</p>';
        if (subtotalEl) subtotalEl.innerText = "৳0.00";
        if (totalEl) totalEl.innerText = "৳0.00";
        return;
    }

    container.innerHTML = '';
    let subtotal = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        const row = document.createElement('div');
        row.className = 'cart-item-row';
        row.innerHTML = `
            <div class="item-img">${item.image}</div>
            <div class="item-details">
                <div class="item-name">${item.name}</div>
                <div class="item-price">৳${item.price} x ${item.quantity}</div>
            </div>
            <div class="item-controls">
                <button class="qty-btn" onclick="updateQty(${index}, -1)">-</button>
                <span class="qty-display">${item.quantity}</span>
                <button class="qty-btn" onclick="updateQty(${index}, 1)">+</button>
            </div>
            <div style="font-weight:bold; margin-left:15px;">৳${itemTotal}</div>
            <button class="remove-btn" onclick="removeItem(${index})">Remove</button>
        `;
        container.appendChild(row);
    });

    const shipping = 60;
    if (subtotalEl) subtotalEl.innerText = `৳${subtotal}`;
    if (totalEl) totalEl.innerText = `৳${subtotal + shipping}`;
}

function updateQty(index, change) {
    cart = JSON.parse(localStorage.getItem('pickle_cart')) || [];
    if (cart[index].quantity + change > 0) {
        cart[index].quantity += change;
    }
    localStorage.setItem('pickle_cart', JSON.stringify(cart));
    renderCartPage();
    updateCartCount();
}

function removeItem(index) {
    cart = JSON.parse(localStorage.getItem('pickle_cart')) || [];
    cart.splice(index, 1);
    localStorage.setItem('pickle_cart', JSON.stringify(cart));
    renderCartPage();
    updateCartCount();
}

// --- 6. LOGIN FUNCTION ---
async function loginUser(email, password) {
    try {
        const response = await fetch('api_auth.php?action=login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const result = await response.json();

        if (result.status === 'success') {
            localStorage.setItem('pickle_user', JSON.stringify(result.user));
            alert("Login Successful!");
            window.location.href = "index.html";
        } else {
            alert("Login Failed: " + result.message);
        }
    } catch (error) {
        console.error("Login Error:", error);
    }
}

function checkLoginStatus() {
    const user = JSON.parse(localStorage.getItem('pickle_user'));
    const loginBtns = document.querySelectorAll('.login-btn');

    if (user) {
        loginBtns.forEach(btn => {
            btn.innerText = "Hi, " + user.username.split(' ')[0];
            btn.href = "dashboard.html";
            btn.style.background = "#FFDB58";
            btn.style.color = "#5D4037";
            btn.style.border = "none";
        });
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch('api_auth.php?action=login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const result = await response.json();

        if (result.status === 'success') {
            localStorage.setItem('pickle_user', JSON.stringify(result.user));
            alert("Login Successful!");
            window.location.href = "index.html";
        } else {
            alert("Error: " + result.message);
        }
    } catch (error) {
        console.error("Login Error:", error);
    }
}


// ... (Keep your existing product/cart functions at the top) ...

// --- AUTHENTICATION FUNCTIONS ---

// 1. Handle Login
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch('api_auth.php?action=login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const result = await response.json();

        if (result.status === 'success') {
            localStorage.setItem('pickle_user', JSON.stringify(result.user));
            alert("Login Successful!");
            window.location.href = "index.html";
        } else {
            alert("Login Failed: " + result.message);
        }
    } catch (error) {
        console.error("Login Error:", error);
        alert("Server connection failed.");
    }
}

// --- ADD THIS TO THE BOTTOM OF js/app.js ---

// 2. HANDLE REGISTER
// --- HANDLE REGISTER (Connects to account_creation.html) ---
async function handleRegister(e) {
    e.preventDefault();

    const nameInput = document.getElementById('reg-name');
    const emailInput = document.getElementById('reg-email');
    const passInput = document.getElementById('reg-password');

    const name = nameInput.value;
    const email = emailInput.value;
    const password = passInput.value;

    try {
        const response = await fetch('api_auth.php?action=register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: name,
                email: email,
                password: password
            })
        });

        const result = await response.json();

        if (result.status === 'success') {
            alert("Account created successfully! Please log in.");
            window.location.href = "login.html"; // Redirect user back to login page
        } else {
            alert("Registration Failed: " + result.message);
        }

    } catch (error) {
        console.error("Register Error:", error);
        alert("Server connection failed.");
    }
}