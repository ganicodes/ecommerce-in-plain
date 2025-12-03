// Home page functionality

// Load featured products
async function loadFeaturedProducts() {
    try {
        const response = await fetch('/api/products', {
            credentials: 'include'
        });
        const products = await response.json();

        // Display first 8 products as featured
        const featuredProducts = products.slice(0, 8);
        displayProducts(featuredProducts, 'featuredProducts');
    } catch (error) {
        console.error('Failed to load products:', error);
    }
}

// Display products in grid
function displayProducts(products, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = products.map(product => `
        <div class="product-card" onclick="window.location.href='product-details.html?id=${product.product_id}'">
            <img src="${product.image_url || 'https://via.placeholder.com/400x400?text=No+Image'}"
                 alt="${product.name}"
                 class="product-image">
            <div class="product-info">
                <div class="product-brand">${product.brand}</div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description || ''}</p>
                <div class="product-footer">
                    <span class="product-price">${formatCurrency(product.price)}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Initialize home page
document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedProducts();
});
