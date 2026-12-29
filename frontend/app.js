const api = async (path, options = {}) => {
    const headers = { ...(options.headers || {}) };
    const token = localStorage.getItem("shopind_token");
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`/api${path}`, {
        ...options,
        headers
    });
    const data = await response.json().catch(() => ({ message: "Unexpected server response" }));
    if (!response.ok) throw new Error(data.message || "Something went wrong");
    return data;
};

const state = {
    products: [],
    cart: JSON.parse(localStorage.getItem("shopind_cart") || "[]"),
    user: JSON.parse(localStorage.getItem("shopind_user") || "null")
};

const grid = document.querySelector("#productGrid");
const empty = document.querySelector("#productEmpty");
const modalBackdrop = document.querySelector("#modalBackdrop");
const modal = document.querySelector("#modal");

const money = value => new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
}).format(value);

function toast(message) {
    const element = document.querySelector("#toast");
    element.textContent = message;
    element.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => element.classList.remove("show"), 2600);
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
}

function renderProducts(items = state.products) {
    grid.innerHTML = items.map(product => `
        <article class="product-card">
            <div class="product-image">
                <img src="${escapeHtml(product.imageURL)}" alt="${escapeHtml(product.name)}" loading="lazy">
            </div>
            <div class="product-info">
                <div class="product-meta">
                    <span>${escapeHtml(product.category)}</span>
                    <span>${Number(product.rating || 0).toFixed(1)} / 5</span>
                </div>
                <h3>${escapeHtml(product.name)}</h3>
                <p>${escapeHtml(product.description)}</p>
                <div class="product-footer">
                    <span class="price">${money(product.price)}</span>
                    <button class="add-button" data-add="${escapeHtml(product._id)}"
                        ${product.stock < 1 ? "disabled" : ""}>
                        ${product.stock < 1 ? "Out of stock" : "Add to cart"}
                    </button>
                </div>
            </div>
        </article>
    `).join("");
    empty.hidden = items.length > 0;
}

async function loadProducts() {
    grid.innerHTML = '<p>Loading products...</p>';
    try {
        state.products = await api("/products");
        renderProducts();
    } catch (error) {
        grid.innerHTML = "";
        empty.hidden = false;
        empty.textContent = "Unable to load products. Please try again.";
        console.error(error);
    }
}

function updateCartCount() {
    document.querySelector("#cartCount").textContent =
        state.cart.reduce((total, item) => total + item.quantity, 0);
}

function saveCart() {
    localStorage.setItem("shopind_cart", JSON.stringify(state.cart));
    updateCartCount();
}

function addToCart(id) {
    const product = state.products.find(item => item._id === id);
    if (!product || product.stock < 1) return;
    const item = state.cart.find(entry => entry.product === id);
    if (item) item.quantity += 1;
    else state.cart.push({ product: id, name: product.name, price: product.price, imageURL: product.imageURL, quantity: 1 });
    saveCart();
    toast(`${product.name} added to cart`);
}

function openModal(content) {
    modal.innerHTML = content;
    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modal.querySelector(".close-button")?.focus();
}

function closeModal() {
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
}

function cartContent() {
    const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return `
        <div class="modal-head">
            <h2>Your cart</h2>
            <button class="close-button" type="button" aria-label="Close">&times;</button>
        </div>
        ${state.cart.length ? `
            ${state.cart.map(item => `
                <div class="cart-item">
                    <img src="${escapeHtml(item.imageURL)}" alt="">
                    <div><h4>${escapeHtml(item.name)}</h4><small>${item.quantity} x ${money(item.price)}</small></div>
                    <button type="button" class="icon-button" data-remove="${escapeHtml(item.product)}">Remove</button>
                </div>
            `).join("")}
            <div class="cart-total"><span>Total</span><span>${money(total)}</span></div>
            <button id="checkoutButton" class="form-button" type="button">Continue to checkout</button>
        ` : '<p>Your cart is empty. Add a few favorites to get started.</p>'}
    `;
}

function checkoutContent() {
    if (!state.user) {
        openModal(authContent(true));
        return;
    }
    openModal(`
        <div class="modal-head">
            <h2>Checkout</h2>
            <button class="close-button" type="button" aria-label="Close">&times;</button>
        </div>
        <form id="checkoutForm">
            <label class="field"><span>Full name</span><input name="fullname" required></label>
            <label class="field"><span>Street address</span><input name="street" required></label>
            <label class="field"><span>City</span><input name="city" required></label>
            <label class="field"><span>State</span><input name="state" required></label>
            <label class="field"><span>Country</span><input name="country" value="India" required></label>
            <button class="form-button" type="submit">Place order</button>
        </form>
    `);
}

function authContent(register = false) {
    return `
        <div class="modal-head">
            <h2>${register ? "Create account" : "Welcome back"}</h2>
            <button class="close-button" type="button" aria-label="Close">&times;</button>
        </div>
        <form id="authForm" data-register="${register}">
            ${register ? '<label class="field"><span>Name</span><input name="name" required></label>' : ""}
            <label class="field"><span>Email</span><input name="email" type="email" required></label>
            <label class="field"><span>Password</span><input name="password" type="password" minlength="6" required></label>
            <button class="form-button" type="submit">${register ? "Create account" : "Sign in"}</button>
        </form>
        <p class="form-switch">
            ${register ? "Already have an account?" : "New to Shopind?"}
            <button type="button" data-auth-switch="${!register}">${register ? "Sign in" : "Create account"}</button>
        </p>
    `;
}

async function submitAuth(form) {
    const values = Object.fromEntries(new FormData(form));
    const endpoint = form.dataset.register === "true" ? "/auth/register" : "/auth/login";
    const data = await api(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
    });
    state.user = data.user || { id: data._id, name: data.name, email: data.email, role: data.role };
    localStorage.setItem("shopind_user", JSON.stringify(state.user));
    localStorage.setItem("shopind_token", data.token);
    document.querySelector("#accountButton").textContent = state.user.name;
    closeModal();
    toast(`Welcome${state.user.name ? `, ${state.user.name}` : ""}`);
}

async function submitOrder(form) {
    const address = Object.fromEntries(new FormData(form));
    const products = state.cart.map(item => ({
        product: item.product,
        quantity: item.quantity,
        price: item.price
    }));
    const totalAmount = products.reduce((sum, item) => sum + item.price * item.quantity, 0);
    await api("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products, totalAmount, address, paymentMethod: "Cash on Delivery" })
    });
    state.cart = [];
    saveCart();
    closeModal();
    toast("Order placed successfully");
}

document.querySelector("#searchInput").addEventListener("input", event => {
    const query = event.target.value.trim().toLowerCase();
    renderProducts(state.products.filter(product =>
        `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query)
    ));
});

document.addEventListener("click", async event => {
    if (event.target.dataset.add) addToCart(event.target.dataset.add);
    if (event.target.dataset.remove) {
        state.cart = state.cart.filter(item => item.product !== event.target.dataset.remove);
        saveCart();
        openModal(cartContent());
    }
    if (event.target.dataset.authSwitch) openModal(authContent(event.target.dataset.authSwitch === "true"));
    if (event.target.closest(".close-button") || event.target === modalBackdrop) closeModal();
    if (event.target.id === "cartButton") openModal(cartContent());
    if (event.target.id === "checkoutButton") checkoutContent();
    if (event.target.id === "accountButton") {
        if (state.user) {
            openModal(`
                <div class="modal-head"><h2>Account</h2><button class="close-button" type="button">&times;</button></div>
                <p><strong>${escapeHtml(state.user.name)}</strong><br>${escapeHtml(state.user.email)}</p>
                <button id="signOutButton" class="form-button" type="button">Sign out</button>
            `);
        } else openModal(authContent());
    }
    if (event.target.id === "signOutButton") {
        state.user = null;
        localStorage.removeItem("shopind_user");
        localStorage.removeItem("shopind_token");
        document.querySelector("#accountButton").textContent = "Sign in";
        closeModal();
    }
});

modal.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.target;
    const submit = form.querySelector("[type=submit]");
    submit.disabled = true;
    try {
        if (form.id === "authForm") await submitAuth(form);
        if (form.id === "checkoutForm") await submitOrder(form);
    } catch (error) {
        toast(error.message);
        submit.disabled = false;
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
});

document.querySelector("#year").textContent = new Date().getFullYear();
if (state.user) document.querySelector("#accountButton").textContent = state.user.name;
updateCartCount();
loadProducts();
