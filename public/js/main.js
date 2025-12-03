// Main JavaScript - Common functions across all pages

// Check authentication status
async function checkAuth() {
    try {
        const response = await fetch('/api/auth/status', {
            credentials: 'include'
        });
        const data = await response.json();
        console.log("checkAuth | data: ", data);

        if (data.authenticated) {
            const userGreeting = document.getElementById('userGreeting');
            if (userGreeting) userGreeting.textContent = data.user.username;

            const loginLink = document.getElementById('loginLink');
            if (loginLink) loginLink.style.display = 'none';

            const accountLink = document.getElementById('accountLink');
            if (accountLink) accountLink.style.display = 'block';

            const logoutLink = document.getElementById('logoutLink');
            if (logoutLink) logoutLink.style.display = 'block';

            if (data.user.isAdmin) {
                const adminLink = document.getElementById('adminLink');
                if (adminLink) adminLink.style.display = 'block';
            }

            return data.user;
        } else {
            const userGreeting = document.getElementById('userGreeting');
            if (userGreeting) userGreeting.textContent = 'Guest';

            const loginLink = document.getElementById('loginLink');
            if (loginLink) loginLink.style.display = 'block';

            const accountLink = document.getElementById('accountLink');
            if (accountLink) accountLink.style.display = 'none';

            const logoutLink = document.getElementById('logoutLink');
            if (logoutLink) logoutLink.style.display = 'none';

            const adminLink = document.getElementById('adminLink');
            if (adminLink) adminLink.style.display = 'none';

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
        await fetch('/api/logout', {
            method: 'POST',
            credentials: 'include'
        });
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout failed:', error);
    }
}

// Update cart count
async function updateCartCount() {
    try {
        const response = await fetch('/api/cart', {
            credentials: 'include'
        });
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

// Search products
function searchProducts() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput && searchInput.value.trim()) {
        window.location.href = `products.html?search=${encodeURIComponent(searchInput.value.trim())}`;
    }
}

// User menu dropdown toggle (Login/My Account/Logout)
document.addEventListener('DOMContentLoaded', () => {
    const userMenu = document.querySelector('.user-menu');
    const dropdown = document.querySelector('.user-menu .dropdown');
    if (userMenu && dropdown) {
        userMenu.addEventListener('click', function(e) {
            e.stopPropagation();
            dropdown.style.display = (dropdown.style.display === 'block') ? 'none' : 'block';
        });
        // Hide dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (dropdown.style.display === 'block') {
                dropdown.style.display = 'none';
            }
        });
        // Prevent dropdown from closing when clicking inside
        dropdown.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }
});

// Initialize common functionality
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    updateCartCount();

    // Handle search on Enter key
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchProducts();
            }
        });
    }
});
