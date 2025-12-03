// Account page functionality

let currentTab = 'orders';

// Check if user is authenticated
async function checkAccountAuth() {
    const user = await checkAuth();
    if (!user) {
        window.location.href = 'login.html';
    }
}

// Show tab
function showTab(tabName) {
    currentTab = tabName;

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });

    if (tabName === 'orders') {
        document.getElementById('ordersTab').classList.add('active');
        loadOrders();
    } else if (tabName === 'wishlist') {
        document.getElementById('wishlistTab').classList.add('active');
        loadWishlist();
    }
}

// Load orders
async function loadOrders() {
    try {
        const response = await fetch('/api/orders', {
            credentials: 'include'
        });
        const orders = await response.json();

        const container = document.getElementById('ordersList');
        const noOrders = document.getElementById('noOrders');

        if (orders.length === 0) {
            container.style.display = 'none';
            noOrders.style.display = 'block';
            return;
        }

        container.style.display = 'block';
        noOrders.style.display = 'none';

        container.innerHTML = orders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <div>
                        <h3>Order #${order.order_id}</h3>
                        <p>${formatDate(order.created_at)}</p>
                    </div>
                    <div>
                        <span class="order-status ${order.status.toLowerCase()}">${order.status}</span>
                    </div>
                </div>
                <div style="margin-bottom: 15px;">
                    <p><strong>Total Amount:</strong> ${formatCurrency(order.total_amount)}</p>
                    <p><strong>Items:</strong> ${order.item_count}</p>
                    <p><strong>Payment Method:</strong> ${order.payment_method}</p>
                </div>
                <button class="btn btn-secondary" onclick="viewOrderDetails(${order.order_id})">
                    View Details
                </button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Failed to load orders:', error);
    }
}

// View order details
async function viewOrderDetails(orderId) {
    try {
        const response = await fetch(`/api/orders/${orderId}`, {
            credentials: 'include'
        });
        const order = await response.json();

        const modal = document.getElementById('orderDetailsModal');
        const content = document.getElementById('orderDetailsContent');

        content.innerHTML = `
            <h2>Order #${order.order_id}</h2>
            <div style="margin: 20px 0;">
                <p><strong>Date:</strong> ${formatDate(order.created_at)}</p>
                <p><strong>Status:</strong> <span class="order-status ${order.status.toLowerCase()}">${order.status}</span></p>
                <p><strong>Payment Method:</strong> ${order.payment_method}</p>
                <p><strong>Shipping Address:</strong></p>
                <p style="margin-left: 20px;">${order.shipping_address}</p>
            </div>

            <h3>Order Items</h3>
            <div style="margin: 20px 0;">
                ${order.items.map(item => `
                    <div class="cart-item" style="margin-bottom: 15px; padding: 15px; border: 1px solid #f0f0f0; border-radius: 5px;">
                        <div style="display: flex; gap: 15px; align-items: center;">
                            <img src="${item.image_url}" alt="${item.name}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 5px;">
                            <div style="flex: 1;">
                                <h4>${item.name}</h4>
                                <p>${item.brand}</p>
                                ${item.size ? `<p>Size: ${item.size}</p>` : ''}
                                <p>Quantity: ${item.quantity}</p>
                            </div>
                            <div>
                                <p style="font-size: 18px; font-weight: bold; color: #667eea;">
                                    ${formatCurrency(item.price * item.quantity)}
                                </p>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>

            <div style="border-top: 2px solid #f0f0f0; padding-top: 15px; margin-top: 20px;">
                <h3>Total: ${formatCurrency(order.total_amount)}</h3>
            </div>
        `;

        modal.classList.add('show');
    } catch (error) {
        console.error('Failed to load order details:', error);
    }
}

// Close order modal
function closeOrderModal() {
    const modal = document.getElementById('orderDetailsModal');
    modal.classList.remove('show');
}

// Load wishlist
async function loadWishlist() {
    try {
        const response = await fetch('/api/wishlist', {
            credentials: 'include'
        });
        const wishlist = await response.json();

        const container = document.getElementById('wishlistGrid');
        const noWishlist = document.getElementById('noWishlist');

        if (wishlist.length === 0) {
            container.style.display = 'none';
            noWishlist.style.display = 'block';
            return;
        }

        container.style.display = 'grid';
        noWishlist.style.display = 'none';

        container.innerHTML = wishlist.map(item => `
            <div class="product-card">
                <img src="${item.image_url || 'https://via.placeholder.com/400x400'}"
                     alt="${item.name}"
                     class="product-image"
                     onclick="window.location.href='product-details.html?id=${item.product_id}'">
                <div class="product-info">
                    <div class="product-brand">${item.brand}</div>
                    <h3 class="product-name">${item.name}</h3>
                    <div class="product-footer">
                        <span class="product-price">${formatCurrency(item.price)}</span>
                    </div>
                    <div class="product-actions">
                        <button class="btn btn-primary" onclick="window.location.href='product-details.html?id=${item.product_id}'">
                            View Details
                        </button>
                        <button class="btn btn-danger" onclick="removeFromWishlist(${item.wishlist_id})">
                            Remove
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Failed to load wishlist:', error);
    }
}

// Remove from wishlist
async function removeFromWishlist(wishlistId) {
    if (!confirm('Remove this item from wishlist?')) {
        return;
    }

    try {
        const response = await fetch(`/api/wishlist/${wishlistId}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        if (response.ok) {
            loadWishlist();
        }
    } catch (error) {
        console.error('Failed to remove from wishlist:', error);
    }
}

// Close modal on outside click
window.onclick = function(event) {
    const modal = document.getElementById('orderDetailsModal');
    if (event.target === modal) {
        closeOrderModal();
    }
}

// Initialize account page
document.addEventListener('DOMContentLoaded', () => {
    checkAccountAuth();
    loadOrders();
});
