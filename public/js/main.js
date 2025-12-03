// Main JavaScript - Common functions across all pages

// Check authentication status
async function checkAuth() {
    try {
        const response = await fetch('/api/auth/status');
        const data = await response.json();
        console.log("checkAuth | data: ", data);

        if (data.authenticated) {
            document.getElementById('userGreeting')?.textContent = data.user.username;
            document.getElementById('loginLink')?.style.display = 'none';
            document.getElementById('accountLink')?.style.display = 'block';
            document.getElementById('logoutLink')?.style.display = 'block';

            if (data.user.isAdmin) {
                document.getElementById('adminLink')?.style.display = 'block';
            }

            return data.user;
        } else {
            document.getElementById('userGreeting')?.textContent = 'Guest';
            document.getElementById('loginLink')?.style.display = 'block';
            document.getElementById('accountLink')?.style.display = 'none';
            document.getElementById('logoutLink')?.style.display = 'none';
            document.getElementById('adminLink')?.style.display = 'none';
            return null;
        }
    } catch (error) {
        console.error('Auth check failed:', error);
        return null;
    }
}

// Logout function
async function logout() {
    try {
        await fetch('/api/logout', { method: 'POST' });
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout failed:', error);
    }
}

// Update cart count
async function updateCartCount() {
    try {
        const response = await fetch('/api/cart');
        if (response.ok) {
            const cartItems = await response.json();
            const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
            const cartCountEl = document.getElementById('cartCount');
            if (cartCountEl) {
                cartCountEl.textContent = count;
            }
        }
    } catch (error) {
        console.error('Failed to update cart count:', error);
    }
}

// Search products
function searchProducts() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput && searchInput.value.trim()) {
        window.location.href = `products.html?search=${encodeURIComponent(searchInput.value.trim())}`;
    }
}

// Handle search on Enter key
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchProducts();
            }
        });
    }
});

// Format currency
function formatCurrency(amount) {
    return `$${parseFloat(amount).toFixed(2)}`;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Show error message
function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('show');
        errorEl.style.display = 'block';
    }
}

// Hide error message
function hideError(elementId) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.remove('show');
        errorEl.style.display = 'none';
    }
}

// Initialize common functionality
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    updateCartCount();
});
