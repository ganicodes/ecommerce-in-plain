// Products page functionality

let allProducts = [];
let currentBrand = "";
let currentSearch = "";

// Get URL parameters
function getURLParams() {
  const params = new URLSearchParams(window.location.search);
  currentBrand = params.get("brand") || "";
  currentSearch = params.get("search") || "";
  // Set search box value if search param exists
  const searchInput = document.getElementById("searchInput");
  if (searchInput && currentSearch) {
    searchInput.value = currentSearch;
  }
}

// Load products
async function loadProducts() {
  try {
    let url = "/api/products?";
    if (currentBrand) url += `brand=${currentBrand}&`;
    if (currentSearch) url += `search=${currentSearch}&`;

    const response = await fetch(url, {
      credentials: "include",
    });
    allProducts = await response.json();

    updatePageTitle();
    displayProducts();

    // Set filter dropdown values
    if (currentBrand) {
      document.getElementById("brandFilter").value = currentBrand;
    }
    // Set search box value after loading products (in case of navigation)
    const searchInput = document.getElementById("searchInput");
    if (searchInput && currentSearch) {
      searchInput.value = currentSearch;
    }
  } catch (error) {
    console.error("Failed to load products:", error);
  }
}

// Update page title based on filters
function updatePageTitle() {
  const titleEl = document.getElementById("pageTitle");
  if (currentBrand) {
    titleEl.textContent = `${currentBrand} Sneakers`;
  } else if (currentSearch) {
    titleEl.textContent = `Search Results for "${currentSearch}"`;
  } else {
    titleEl.textContent = "All Products";
  }
}

// Display products
function displayProducts() {
  const container = document.getElementById("productsContainer");
  const noProducts = document.getElementById("noProducts");

  if (allProducts.length === 0) {
    container.style.display = "none";
    noProducts.style.display = "block";
    return;
  }

  container.style.display = "grid";
  noProducts.style.display = "none";

  container.innerHTML = allProducts
    .map(
      (product) => `
        <div class="product-card" onclick="window.location.href='product-details.html?id=${
          product.product_id
        }'">
            <img src="${
              product.image_url ||
              "https://via.placeholder.com/400x400?text=No+Image"
            }"
                 alt="${product.name}"
                 class="product-image">
            <div class="product-info">
                <div class="product-brand">${product.brand}</div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description || ""}</p>
                <div class="product-footer">
                    <span class="product-price">${formatCurrency(
                      product.price
                    )}</span>
                </div>
            </div>
        </div>
    `
    )
    .join("");
}

// Apply filters
function applyFilters() {
  const brand = document.getElementById("brandFilter").value;

  let url = "products.html?";
  if (brand) url += `brand=${brand}&`;
  if (currentSearch) url += `search=${currentSearch}&`;

  window.location.href = url;
}

// Apply sort
function applySort() {
  const sortValue = document.getElementById("sortFilter").value;

  if (sortValue === "price-low") {
    allProducts.sort((a, b) => a.price - b.price);
  } else if (sortValue === "price-high") {
    allProducts.sort((a, b) => b.price - a.price);
  } else if (sortValue === "name") {
    allProducts.sort((a, b) => a.name.localeCompare(b.name));
  }

  displayProducts();
}

// Clear search function
function clearSearch() {
  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = "";
  // Remove search param from URL and reload
  const params = new URLSearchParams(window.location.search);
  params.delete("search");
  let url = "products.html?";
  if (params.get("brand")) url += `brand=${params.get("brand")}&`;
  window.location.href = url;
}

// Initialize products page
document.addEventListener("DOMContentLoaded", () => {
  getURLParams();
  loadProducts();

  // Show/hide clear button based on input value
  const clearBtn = document.getElementById("clearSearchBtn");
  const searchInput = document.getElementById("searchInput");
  if (clearBtn && searchInput) {
    clearBtn.addEventListener("click", clearSearch);
    // Toggle clear button visibility
    function toggleClearBtn() {
      clearBtn.style.display = searchInput.value ? "block" : "none";
    }
    searchInput.addEventListener("input", toggleClearBtn);
    // Initial state
    toggleClearBtn();
  }
});
