document.addEventListener('DOMContentLoaded', () => {

    // --- Common: Mobile Menu ---
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('open');
            menuToggle.classList.toggle('active');
        });

        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('open');
            });
        });
    }

    // --- Common: Scroll Animation ---
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal, .fade-in, .fade-in-up').forEach(el => {
        observer.observe(el);
    });

    // --- Common: Cart Drawer Logic ---
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCartBtn = document.querySelector('.close-cart');
    const cartBtns = document.querySelectorAll('.cart-btn'); // Start using Generic Class if stored multiple places

    // Open/Close Functions
    window.toggleCart = function (isOpen) {
        if (!cartDrawer || !cartOverlay) return;

        if (isOpen) {
            renderDrawer();
            cartDrawer.classList.add('open');
            cartOverlay.classList.add('open');
            document.body.style.overflow = 'hidden'; // Prevent scrolling
        } else {
            cartDrawer.classList.remove('open');
            cartOverlay.classList.remove('open');
            document.body.style.overflow = '';
        }
    }

    if (closeCartBtn) closeCartBtn.addEventListener('click', () => toggleCart(false));
    if (cartOverlay) cartOverlay.addEventListener('click', () => toggleCart(false));

    // Nav Cart Button
    cartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault(); // Stop navigation if it's a link
            toggleCart(true);
        });
    });

    // Drawer Checkout Button
    const drawerCheckoutBtn = document.getElementById('checkout-btn');
    if (drawerCheckoutBtn) {
        drawerCheckoutBtn.addEventListener('click', () => {
            window.location.href = 'checkout.html';
        });
    }

    function renderDrawer() {
        const cartItemsContainer = document.getElementById('cart-items-container');
        const drawerSubtotal = document.getElementById('drawer-subtotal');
        const cart = JSON.parse(localStorage.getItem('lumina_cart')) || { qty: 0 };

        if (!cartItemsContainer || !drawerSubtotal) return;

        cartItemsContainer.innerHTML = ''; // Clear

        if (!cart.qty || cart.qty === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty.</p>';
            drawerSubtotal.textContent = '$0.00';
            toggleCartFooter(false);
            return;
        }

        toggleCartFooter(true);

        const price = 85.00;
        const total = (cart.qty * price).toFixed(2);

        // Use data-attribute for easier logic, though currently single product
        const itemHTML = `
            <div class="cart-item" data-id="lumina-essence">
                <img src="assets/images/hero.png" alt="Lumina Essence">
                <div class="item-details">
                    <h4>Lumina Essence Daily Serum</h4>
                    <span class="variant">30ml / 1.0 fl oz</span>
                    <div class="item-bottom">
                         <div class="drawer-qty-selector">
                            <button class="drawer-qty-btn minus" aria-label="Decrease quantity">−</button>
                            <span class="drawer-qty-value">${cart.qty}</span>
                            <button class="drawer-qty-btn plus" aria-label="Increase quantity">+</button>
                        </div>
                        <span class="item-price">$${total}</span>
                    </div>
                </div>
            </div>
        `;

        cartItemsContainer.innerHTML = itemHTML;
        drawerSubtotal.textContent = `$${total}`;

        // Bind Events specific to this render
        bindDrawerEvents();

        // Update Cart Count in Nav safely
        updateNavCount(cart.qty);
    }

    function toggleCartFooter(show) {
        const footer = document.querySelector('.cart-footer');
        if (footer) footer.style.display = show ? 'block' : 'none';
    }

    function bindDrawerEvents() {
        const cartItemsContainer = document.getElementById('cart-items-container');

        // Single listener delegation could be used, but direct binding for now
        const minusBtns = cartItemsContainer.querySelectorAll('.drawer-qty-btn.minus');
        const plusBtns = cartItemsContainer.querySelectorAll('.drawer-qty-btn.plus');

        minusBtns.forEach(btn => {
            btn.addEventListener('click', () => updateDrawerQty(-1));
        });

        plusBtns.forEach(btn => {
            btn.addEventListener('click', () => updateDrawerQty(1));
        });
    }

    function updateDrawerQty(change) {
        let cart = JSON.parse(localStorage.getItem('lumina_cart')) || { qty: 0 };
        const newQty = (cart.qty || 0) + change;

        if (newQty < 0) return; // Prevention (0 is allowed -> remove)

        if (newQty === 0) {
            // Optional: Confirm before removing? For now just remove
            cart.qty = 0;
        } else {
            cart.qty = newQty;
        }

        localStorage.setItem('lumina_cart', JSON.stringify(cart));
        renderDrawer(); // Re-render to show new state
    }

    function updateNavCount(qty) {
        const cartCount = document.getElementById('cart-count');
        if (cartCount) cartCount.textContent = qty;
    }


    // --- Page Routing Logic ---
    if (document.getElementById('add-to-cart')) {
        initProductPage();
    } else if (document.querySelector('.checkout-page')) {
        initCheckoutPage();
    } else {
        // Just update cart count if on other pages
        const cart = JSON.parse(localStorage.getItem('lumina_cart')) || { qty: 0 };
        const cartCount = document.getElementById('cart-count');
        if (cartCount) cartCount.textContent = cart.qty;
    }

    // --- Functions ---

    function initProductPage() {
        // Quantity Selector
        const qtyInput = document.getElementById('qty-input');
        const btnMinus = document.querySelector('.qty-btn.minus');
        const btnPlus = document.querySelector('.qty-btn.plus');

        if (btnMinus) {
            btnMinus.addEventListener('click', () => {
                let val = parseInt(qtyInput.value);
                if (val > 1) qtyInput.value = val - 1;
            });
        }

        if (btnPlus) {
            btnPlus.addEventListener('click', () => {
                let val = parseInt(qtyInput.value);
                qtyInput.value = val + 1;
            });
        }

        // Add to Cart Logic
        const addToCartBtn = document.getElementById('add-to-cart');
        const cartCount = document.getElementById('cart-count');

        // Initialize Cart State
        let cart = JSON.parse(localStorage.getItem('lumina_cart')) || { qty: 0 };
        cartCount.textContent = cart.qty;

        addToCartBtn.addEventListener('click', () => {
            const qtyToAdd = parseInt(qtyInput.value);
            cart.qty = (cart.qty || 0) + qtyToAdd;
            localStorage.setItem('lumina_cart', JSON.stringify(cart));
            cartCount.textContent = cart.qty;

            // Open Drawer instead of redirecting
            toggleCart(true);
        });
    }

    function initCheckoutPage() {
        // Load Cart State
        let cart = JSON.parse(localStorage.getItem('lumina_cart')) || { qty: 1 };

        // Handle case where user goes directly to checkout without adding anything
        if (!cart.qty || cart.qty === 0) {
            cart.qty = 1;
        }

        const pricePerUnit = 85.00;

        const checkoutQty = document.getElementById('checkout-qty');
        const checkoutSubtotal = document.getElementById('checkout-subtotal');
        const checkoutTotal = document.getElementById('checkout-total');

        if (checkoutQty) checkoutQty.textContent = cart.qty;

        const total = (cart.qty * pricePerUnit).toFixed(2);
        if (checkoutSubtotal) checkoutSubtotal.textContent = `$${total}`;
        if (checkoutTotal) checkoutTotal.textContent = `$${total}`;

        // Payment Simulation
        const form = document.getElementById('checkout-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');

            btn.textContent = 'Processing...';
            btn.disabled = true;
            btn.style.opacity = '0.7';

            setTimeout(() => {
                alert(`Thank you for your order! Your payment of $${total} has been processed.`);
                localStorage.removeItem('lumina_cart'); // Clear cart
                window.location.href = 'index.html';
            }, 2000);
        });
    }
    // --- Custom Cursor Logic ---
    const cursorDot = document.querySelector('[data-cursor-dot]');
    const cursorOutline = document.querySelector('[data-cursor-outline]');

    if (cursorDot && cursorOutline) {
        window.addEventListener('mousemove', function (e) {
            const posX = e.clientX;
            const posY = e.clientY;

            // Dot follows instantly
            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;

            // Outline follows with slight lag (animation)
            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 500, fill: "forwards" });
        });
    }

});
