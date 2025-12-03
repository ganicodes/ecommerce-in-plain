// Product details page functionality

let currentProduct = null;
let selectedSize = '';
let quantity = 1;

// Get product ID from URL
function getProductId() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

// Load product details
async function loadProductDetails() {
    const productId = getProductId();
    if (!productId) {
        window.location.href = 'products.html';
        return;
    }

    try {
        const response = await fetch(`/api/products/${productId}`, {
            credentials: 'include'
        });
        if (!response.ok) {
            throw new Error('Product not found');
        }

        currentProduct = await response.json();
        displayProductDetails();
    } catch (error) {
        console.error('Failed to load product:', error);
        alert('Product not found');
        window.location.href = 'products.html';
    }
}

// Display product details
function displayProductDetails() {
    const container = document.getElementById('productDetails');

    // Parse sizes
    const sizes = currentProduct.sizes ?
        currentProduct.sizes.split(',').map(s => {
            const [size, stock] = s.split(':');
            return { size, stock: parseInt(stock) };
        }).filter(s => s.stock > 0) : [];

    container.innerHTML = `
        <div class="product-details-image">
            <img src="${currentProduct.image_url || 'https://via.placeholder.com/600x600?text=No+Image'}"
                 alt="${currentProduct.name}">
        </div>
        <div class="product-details-info">
            <div class="product-details-brand">${currentProduct.brand}</div>
            <h1>${currentProduct.name}</h1>
            <div class="product-details-price">${formatCurrency(currentProduct.price)}</div>
            <p class="product-details-description">${currentProduct.description || 'No description available.'}</p>

            ${sizes.length > 0 ? `
                <div class="size-selector">
                    <label>Select Size:</label>
                    <div class="size-options">
                        ${sizes.map(s => `
                            <div class="size-option" onclick="selectSize('${s.size}')">
                                ${s.size}
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}

            <div class="quantity-selector">
                <label>Quantity:</label>
                <button onclick="decreaseQuantity()">-</button>
                <input type="number" id="quantity" value="1" min="1" readonly>
                <button onclick="increaseQuantity()">+</button>
            </div>

            <div class="product-actions">
                <button class="btn btn-primary" onclick="addToCart()" style="flex: 1;">
                    Add to Cart
                </button>
                <button class="wishlist-btn" onclick="addToWishlist()" title="Add to Wishlist">
                    ❤
                </button>
            </div>

            <div style="margin-top: 20px;">
                <p><strong>Stock:</strong> ${currentProduct.stock_quantity} available</p>
                <p><strong>Category:</strong> ${currentProduct.category || currentProduct.brand}</p>
            </div>
        </div>
    `;
}

// Select size
function selectSize(size) {
    selectedSize = size;
    document.querySelectorAll('.size-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    event.target.classList.add('selected');
}

// Increase quantity
function increaseQuantity() {
    quantity++;
    document.getElementById('quantity').value = quantity;
}

// Decrease quantity
function decreaseQuantity() {
    if (quantity > 1) {
        quantity--;
        document.getElementById('quantity').value = quantity;
    }
}

// Add to cart
async function addToCart() {
    // Check if user is logged in
    const user = await checkAuth();
    if (!user) {
        alert('Please login to add items to cart');
        window.location.href = 'login.html';
        return;
    }

    // Check if size is selected (if sizes are available)
    const sizes = currentProduct.sizes ? currentProduct.sizes.split(',') : [];
    if (sizes.length > 0 && !selectedSize) {
        alert('Please select a size');
        return;
    }

    try {
        const response = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                product_id: currentProduct.product_id,
                size: selectedSize || null,
                quantity: quantity
            })
        });

        if (response.ok) {
            alert('Added to cart!');
            updateCartCount();
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to add to cart');
        }
    } catch (error) {
        console.error('Failed to add to cart:', error);
        alert('Failed to add to cart');
    }
}

// Add to wishlist
async function addToWishlist() {
    // Check if user is logged in
    const user = await checkAuth();
    if (!user) {
        alert('Please login to add items to wishlist');
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch('/api/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                product_id: currentProduct.product_id
            })
        });

        if (response.ok) {
            alert('Added to wishlist!');
        } else {
            const data = await response.json();
            alert(data.error || 'Failed to add to wishlist');
        }
    } catch (error) {
        console.error('Failed to add to wishlist:', error);
        alert('Failed to add to wishlist');
    }
}

// Initialize product details page
document.addEventListener('DOMContentLoaded', () => {
    loadProductDetails();
});
