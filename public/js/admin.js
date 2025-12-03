// Admin page functionality

let currentAdminTab = 'products';
let allProducts = [];
let allOrders = [];
let allUsers = [];
let editingProductId = null;
let currentProductImage = null; // Store current image URL for editing

// Preview image before upload
function previewImage(input) {
    const preview = document.getElementById('imagePreview');

    if (input.files && input.files[0]) {
        const reader = new FileReader();

        reader.onload = function(e) {
            preview.innerHTML = `
                <img src="${e.target.result}"
                     style="max-width: 200px; max-height: 200px; border-radius: 5px; border: 1px solid #ddd;">
            `;
        };

        reader.readAsDataURL(input.files[0]);
    } else {
        preview.innerHTML = '';
    }
}

// Check if user is admin
async function checkAdminAuth() {
    const user = await checkAuth();
    console.log('user: ', user);
    if (!user || !user.isAdmin) {
        alert('Access denied. Admin privileges required.');
        window.location.href = 'index.html';
    }
}

// Show admin tab
function showAdminTab(tabName) {
    currentAdminTab = tabName;

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });

    if (tabName === 'products') {
        document.getElementById('productsTab').classList.add('active');
        loadAdminProducts();
    } else if (tabName === 'orders') {
        document.getElementById('ordersTab').classList.add('active');
        loadAdminOrders();
    } else if (tabName === 'users') {
        document.getElementById('usersTab').classList.add('active');
        loadAdminUsers();
    }
}

// ==================== PRODUCTS ====================

// Load admin products
async function loadAdminProducts() {
    try {
        const response = await fetch('/api/products', {
            credentials: 'include'
        });
        allProducts = await response.json();
        displayAdminProducts();
    } catch (error) {
        console.error('Failed to load products:', error);
    }
}

// Display admin products
function displayAdminProducts() {
    const container = document.getElementById('productsTable');

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Brand</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${allProducts.map(product => `
                    <tr>
                        <td>${product.product_id}</td>
                        <td>${product.name}</td>
                        <td>${product.brand}</td>
                        <td>${formatCurrency(product.price)}</td>
                        <td>${product.stock_quantity}</td>
                        <td>
                            <button class="btn btn-secondary" onclick="editProduct(${product.product_id})" style="padding: 5px 10px; margin-right: 5px;">
                                Edit
                            </button>
                            <button class="btn btn-danger" onclick="deleteProduct(${product.product_id})" style="padding: 5px 10px;">
                                Delete
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Show add product form
function showAddProductForm() {
    editingProductId = null;
    currentProductImage = null;
    document.getElementById('formTitle').textContent = 'Add New Product';
    document.getElementById('productForm').style.display = 'block';

    // Clear form
    document.getElementById('productId').value = '';
    document.getElementById('productName').value = '';
    document.getElementById('productBrand').value = 'Nike';
    document.getElementById('productDescription').value = '';
    document.getElementById('productPrice').value = '';
    document.getElementById('productStock').value = '';
    document.getElementById('productImage').value = '';
    document.getElementById('productCategory').value = '';
    document.getElementById('imagePreview').innerHTML = '';
}

// Hide product form
function hideProductForm() {
    document.getElementById('productForm').style.display = 'none';
    editingProductId = null;
    currentProductImage = null;
    document.getElementById('imagePreview').innerHTML = '';
}

// Edit product
function editProduct(productId) {
    const product = allProducts.find(p => p.product_id === productId);
    if (!product) return;

    editingProductId = productId;
    currentProductImage = product.image_url;
    document.getElementById('formTitle').textContent = 'Edit Product';
    document.getElementById('productForm').style.display = 'block';

    document.getElementById('productId').value = product.product_id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productBrand').value = product.brand;
    document.getElementById('productDescription').value = product.description || '';
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock_quantity;
    document.getElementById('productImage').value = '';
    document.getElementById('productCategory').value = product.category || '';

    // Show current image preview
    const preview = document.getElementById('imagePreview');
    if (product.image_url) {
        preview.innerHTML = `
            <div>
                <p style="font-size: 12px; color: #666; margin-bottom: 5px;">Current Image:</p>
                <img src="${product.image_url}"
                     style="max-width: 200px; max-height: 200px; border-radius: 5px; border: 1px solid #ddd;">
                <p style="font-size: 12px; color: #666; margin-top: 5px;">Upload a new image to replace it</p>
            </div>
        `;
    }

    // Scroll to form
    document.getElementById('productForm').scrollIntoView({ behavior: 'smooth' });
}

// Handle product submit
async function handleProductSubmit(event) {
    event.preventDefault();

    const formData = new FormData();
    formData.append('name', document.getElementById('productName').value);
    formData.append('brand', document.getElementById('productBrand').value);
    formData.append('description', document.getElementById('productDescription').value);
    formData.append('price', parseFloat(document.getElementById('productPrice').value));
    formData.append('stock_quantity', parseInt(document.getElementById('productStock').value));
    formData.append('category', document.getElementById('productCategory').value);

    // Add image file if selected
    const imageInput = document.getElementById('productImage');
    if (imageInput.files && imageInput.files[0]) {
        formData.append('image', imageInput.files[0]);
    } else if (currentProductImage) {
        // Keep existing image URL when editing
        formData.append('image_url', currentProductImage);
    }

    try {
        let response;
        if (editingProductId) {
            // Update product
            response = await fetch(`/api/admin/products/${editingProductId}`, {
                method: 'PUT',
                credentials: 'include',
                body: formData // Send as FormData, not JSON
            });
        } else {
            // Add new product
            response = await fetch('/api/admin/products', {
                method: 'POST',
                credentials: 'include',
                body: formData // Send as FormData, not JSON
            });
        }

        if (response.ok) {
            alert(editingProductId ? 'Product updated successfully!' : 'Product added successfully!');
            hideProductForm();
            loadAdminProducts();
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to save product');
        }
    } catch (error) {
        console.error('Failed to save product:', error);
        alert('Failed to save product');
    }
}

// Delete product
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }

    try {
        const response = await fetch(`/api/admin/products/${productId}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        if (response.ok) {
            alert('Product deleted successfully!');
            loadAdminProducts();
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to delete product');
        }
    } catch (error) {
        console.error('Failed to delete product:', error);
        alert('Failed to delete product');
    }
}

// ==================== ORDERS ====================

// Load admin orders
async function loadAdminOrders() {
    try {
        const response = await fetch('/api/admin/orders', {
            credentials: 'include'
        });
        allOrders = await response.json();
        displayAdminOrders();
    } catch (error) {
        console.error('Failed to load orders:', error);
    }
}

// Display admin orders
function displayAdminOrders() {
    const container = document.getElementById('ordersTable');

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Total</th>
                    <th>Items</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${allOrders.map(order => `
                    <tr>
                        <td>#${order.order_id}</td>
                        <td>${order.username}</td>
                        <td>${order.email}</td>
                        <td>${formatCurrency(order.total_amount)}</td>
                        <td>${order.item_count}</td>
                        <td>
                            <span class="order-status ${order.status.toLowerCase()}">${order.status}</span>
                        </td>
                        <td>${formatDate(order.created_at)}</td>
                        <td>
                            <select onchange="updateOrderStatus(${order.order_id}, this.value)" style="padding: 5px;">
                                <option value="">Change Status</option>
                                <option value="Pending">Pending</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Update order status
async function updateOrderStatus(orderId, status) {
    if (!status) return;

    try {
        const response = await fetch(`/api/admin/orders/${orderId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ status })
        });

        if (response.ok) {
            alert('Order status updated!');
            loadAdminOrders();
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to update order');
        }
    } catch (error) {
        console.error('Failed to update order:', error);
        alert('Failed to update order');
    }
}

// ==================== USERS ====================

// Load admin users
async function loadAdminUsers() {
    try {
        const response = await fetch('/api/admin/users', {
            credentials: 'include'
        });
        allUsers = await response.json();
        displayAdminUsers();
    } catch (error) {
        console.error('Failed to load users:', error);
    }
}

// Display admin users
function displayAdminUsers() {
    const container = document.getElementById('usersTable');

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Full Name</th>
                    <th>Phone</th>
                    <th>Admin</th>
                    <th>Joined</th>
                </tr>
            </thead>
            <tbody>
                ${allUsers.map(user => `
                    <tr>
                        <td>${user.user_id}</td>
                        <td>${user.username}</td>
                        <td>${user.email}</td>
                        <td>${user.full_name || 'N/A'}</td>
                        <td>${user.phone || 'N/A'}</td>
                        <td>${user.is_admin ? 'Yes' : 'No'}</td>
                        <td>${formatDate(user.created_at)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Initialize admin page
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    loadAdminProducts();
});
