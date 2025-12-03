// Cart page functionality

let cartItems = [];

// Load cart items
async function loadCart() {
    try {
        const response = await fetch('/api/cart', {
            credentials: 'include'
        });

        if (response.status === 401) {
            window.location.href = 'login.html';
            return;
        }

        cartItems = await response.json();
        displayCart();
        updateCartSummary();
    } catch (error) {
        console.error('Failed to load cart:', error);
    }
}

// Display cart items
function displayCart() {
    const container = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    const cartContainer = document.querySelector('.cart-container');

    if (cartItems.length === 0) {
        container.style.display = 'none';
        cartContainer.style.display = 'none';
        emptyCart.style.display = 'block';
        return;
    }

    container.style.display = 'block';
    cartContainer.style.display = 'grid';
    emptyCart.style.display = 'none';

    container.innerHTML = cartItems.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">
                <img src="${item.image_url || 'https://via.placeholder.com/100x100'}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <h3>${item.name}</h3>
                <p>${item.brand}</p>
                ${item.size ? `<p>Size: ${item.size}</p>` : ''}
                <div class="cart-item-price">${formatCurrency(item.price)}</div>
            </div>
            <div class="cart-item-actions">
                <div class="cart-item-quantity">
                    <button onclick="updateQuantity(${item.cart_id}, ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.cart_id}, ${item.quantity + 1})">+</button>
                </div>
                <div class="cart-item-price">${formatCurrency(item.price * item.quantity)}</div>
                <button class="remove-btn" onclick="removeFromCart(${item.cart_id})">Remove</button>
            </div>
        </div>
    `).join('');
}

// Update cart summary
function updateCartSummary() {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 10.00;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('shipping').textContent = formatCurrency(shipping);
    document.getElementById('tax').textContent = formatCurrency(tax);
    document.getElementById('total').textContent = formatCurrency(total);
}

// Update quantity
async function updateQuantity(cartId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(cartId);
        return;
    }

    try {
        const response = await fetch(`/api/cart/${cartId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ quantity: newQuantity })
        });

        if (response.ok) {
            loadCart();
            updateCartCount();
        }
    } catch (error) {
        console.error('Failed to update quantity:', error);
    }
}

// Remove from cart
async function removeFromCart(cartId) {
    if (!confirm('Remove this item from cart?')) {
        return;
    }

    try {
        const response = await fetch(`/api/cart/${cartId}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        if (response.ok) {
            loadCart();
            updateCartCount();
        }
    } catch (error) {
        console.error('Failed to remove item:', error);
    }
}

// Proceed to checkout
function proceedToCheckout() {
    if (cartItems.length === 0) {
        alert('Your cart is empty');
        return;
    }

    const modal = document.getElementById('checkoutModal');
    modal.classList.add('show');

    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 10.00;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    document.getElementById('modalTotal').textContent = formatCurrency(total);
}

// Close checkout modal
function closeCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    modal.classList.remove('show');
}

// Handle checkout
async function handleCheckout(event) {
    event.preventDefault();
    hideError('checkoutError');

    const shippingAddress = document.getElementById('shippingAddress').value;
    const paymentMethod = document.getElementById('paymentMethod').value;

    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 10.00;
    const tax = subtotal * 0.08;
    const totalAmount = subtotal + shipping + tax;

    const orderItems = cartItems.map(item => ({
        product_id: item.product_id,
        size: item.size,
        quantity: item.quantity,
        price: item.price
    }));

    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                shipping_address: shippingAddress,
                payment_method: paymentMethod,
                items: orderItems,
                total_amount: totalAmount
            })
        });

        if (response.ok) {
            const data = await response.json();
            alert(`Order placed successfully! Order ID: ${data.orderId}`);
            window.location.href = 'account.html';
        } else {
            const data = await response.json();
            showError('checkoutError', data.error || 'Failed to place order');
        }
    } catch (error) {
        console.error('Checkout failed:', error);
        showError('checkoutError', 'Failed to place order. Please try again.');
    }
}

// Close modal on outside click
window.onclick = function(event) {
    const modal = document.getElementById('checkoutModal');
    if (event.target === modal) {
        closeCheckoutModal();
    }
}

// Initialize cart page
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
});
