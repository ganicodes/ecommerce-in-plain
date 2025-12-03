const express = require("express");
const mysql = require("mysql2");
const session = require("express-session");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, "public/uploads");
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, "product-" + uniqueSuffix + ext);
  },
});

const fileFilter = (req, file, cb) => {
  // Accept only image files
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Database Connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err);
    return;
  }
  console.log("Connected to MySQL database");
});

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      httpOnly: true,
      secure: false, // Set to true only if using HTTPS
      sameSite: 'lax'
    }
  })
);
app.use(express.static("public"));

// Authentication Middleware
const isAuthenticated = (req, res, next) => {
  if (req.session.userId) {
    next();
  } else {
    res.status(401).json({ error: "Unauthorized" });
  }
};

const isAdmin = (req, res, next) => {
  if (req.session.userId && req.session.isAdmin) {
    next();
  } else {
    res.status(403).json({ error: "Forbidden - Admin access required" });
  }
};

// ==================== AUTH ROUTES ====================

// Register
app.post("/api/register", async (req, res) => {
  const { username, email, password, full_name, phone, address } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query =
      "INSERT INTO users (username, email, password, full_name, phone, address) VALUES (?, ?, ?, ?, ?, ?)";

    db.query(
      query,
      [username, email, hashedPassword, full_name, phone, address],
      (err, result) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return res
              .status(400)
              .json({ error: "Username or email already exists" });
          }
          return res.status(500).json({ error: "Registration failed" });
        }
        res.json({
          message: "Registration successful",
          userId: result.insertId,
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// Login
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const query = "SELECT * FROM users WHERE username = ? OR email = ?";
  db.query(query, [username, username], async (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Login failed" });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = results[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    req.session.userId = user.user_id;
    req.session.username = user.username;
    req.session.isAdmin = user.is_admin;

    // Save session explicitly
    req.session.save((err) => {
      if (err) {
        console.error('Session save error:', err);
        return res.status(500).json({ error: "Session error" });
      }

      res.json({
        message: "Login successful",
        user: {
          id: user.user_id,
          username: user.username,
          isAdmin: user.is_admin,
        },
      });
    });
  });
});

// Logout
app.post("/api/logout", (req, res) => {
  req.session.destroy();
  res.json({ message: "Logout successful" });
});

// Check Auth Status
app.get("/api/auth/status", (req, res) => {
  if (req.session.userId) {
    res.json({
      authenticated: true,
      user: {
        id: req.session.userId,
        username: req.session.username,
        isAdmin: req.session.isAdmin,
      },
    });
  } else {
    res.json({ authenticated: false });
  }
});

// ==================== PRODUCT ROUTES ====================

// Get All Products
app.get("/api/products", (req, res) => {
  const { brand, category, search } = req.query;
  let query = "SELECT * FROM products WHERE 1=1";
  const params = [];

  if (brand) {
    query += " AND brand = ?";
    params.push(brand);
  }

  if (category) {
    query += " AND category = ?";
    params.push(category);
  }

  if (search) {
    query += " AND (name LIKE ? OR description LIKE ? OR brand LIKE ?)";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  query += " ORDER BY created_at DESC";

  db.query(query, params, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch products" });
    }
    res.json(results);
  });
});

// Get Single Product
app.get("/api/products/:id", (req, res) => {
  const productId = req.params.id;
  const query = `
        SELECT p.*, GROUP_CONCAT(CONCAT(ps.size, ':', ps.stock) SEPARATOR ',') as sizes
        FROM products p
        LEFT JOIN product_sizes ps ON p.product_id = ps.product_id
        WHERE p.product_id = ?
        GROUP BY p.product_id
    `;

  db.query(query, [productId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch product" });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(results[0]);
  });
});

// Get Product Brands
app.get("/api/brands", (req, res) => {
  const query = "SELECT DISTINCT brand FROM products ORDER BY brand";
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch brands" });
    }
    res.json(results.map((r) => r.brand));
  });
});

// ==================== CART ROUTES ====================

// Get Cart Items
app.get("/api/cart", isAuthenticated, (req, res) => {
  const query = `
        SELECT c.*, p.name, p.price, p.image_url, p.brand
        FROM cart c
        JOIN products p ON c.product_id = p.product_id
        WHERE c.user_id = ?
    `;

  db.query(query, [req.session.userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch cart" });
    }
    res.json(results);
  });
});

// Add to Cart
app.post("/api/cart", isAuthenticated, (req, res) => {
  const { product_id, size, quantity } = req.body;
  const userId = req.session.userId;

  // Check if item already in cart
  const checkQuery =
    "SELECT * FROM cart WHERE user_id = ? AND product_id = ? AND size = ?";
  db.query(checkQuery, [userId, product_id, size], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to add to cart" });
    }

    if (results.length > 0) {
      // Update quantity
      const updateQuery =
        "UPDATE cart SET quantity = quantity + ? WHERE cart_id = ?";
      db.query(updateQuery, [quantity, results[0].cart_id], (err) => {
        if (err) {
          return res.status(500).json({ error: "Failed to update cart" });
        }
        res.json({ message: "Cart updated" });
      });
    } else {
      // Insert new item
      const insertQuery =
        "INSERT INTO cart (user_id, product_id, size, quantity) VALUES (?, ?, ?, ?)";
      db.query(insertQuery, [userId, product_id, size, quantity], (err) => {
        if (err) {
          return res.status(500).json({ error: "Failed to add to cart" });
        }
        res.json({ message: "Added to cart" });
      });
    }
  });
});

// Update Cart Item
app.put("/api/cart/:id", isAuthenticated, (req, res) => {
  const { quantity } = req.body;
  const cartId = req.params.id;

  const query =
    "UPDATE cart SET quantity = ? WHERE cart_id = ? AND user_id = ?";
  db.query(query, [quantity, cartId, req.session.userId], (err) => {
    if (err) {
      return res.status(500).json({ error: "Failed to update cart" });
    }
    res.json({ message: "Cart updated" });
  });
});

// Remove from Cart
app.delete("/api/cart/:id", isAuthenticated, (req, res) => {
  const cartId = req.params.id;
  const query = "DELETE FROM cart WHERE cart_id = ? AND user_id = ?";

  db.query(query, [cartId, req.session.userId], (err) => {
    if (err) {
      return res.status(500).json({ error: "Failed to remove from cart" });
    }
    res.json({ message: "Removed from cart" });
  });
});

// Clear Cart
app.delete("/api/cart", isAuthenticated, (req, res) => {
  const query = "DELETE FROM cart WHERE user_id = ?";
  db.query(query, [req.session.userId], (err) => {
    if (err) {
      return res.status(500).json({ error: "Failed to clear cart" });
    }
    res.json({ message: "Cart cleared" });
  });
});

// ==================== WISHLIST ROUTES ====================

// Get Wishlist
app.get("/api/wishlist", isAuthenticated, (req, res) => {
  const query = `
        SELECT w.*, p.name, p.price, p.image_url, p.brand
        FROM wishlist w
        JOIN products p ON w.product_id = p.product_id
        WHERE w.user_id = ?
    `;

  db.query(query, [req.session.userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch wishlist" });
    }
    res.json(results);
  });
});

// Add to Wishlist
app.post("/api/wishlist", isAuthenticated, (req, res) => {
  const { product_id } = req.body;
  const userId = req.session.userId;

  const query = "INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)";
  db.query(query, [userId, product_id], (err) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ error: "Already in wishlist" });
      }
      return res.status(500).json({ error: "Failed to add to wishlist" });
    }
    res.json({ message: "Added to wishlist" });
  });
});

// Remove from Wishlist
app.delete("/api/wishlist/:id", isAuthenticated, (req, res) => {
  const wishlistId = req.params.id;
  const query = "DELETE FROM wishlist WHERE wishlist_id = ? AND user_id = ?";

  db.query(query, [wishlistId, req.session.userId], (err) => {
    if (err) {
      return res.status(500).json({ error: "Failed to remove from wishlist" });
    }
    res.json({ message: "Removed from wishlist" });
  });
});

// ==================== ORDER ROUTES ====================

// Create Order
app.post("/api/orders", isAuthenticated, (req, res) => {
  const { shipping_address, payment_method, items, total_amount } = req.body;
  const userId = req.session.userId;

  // Insert order
  const orderQuery =
    "INSERT INTO orders (user_id, total_amount, shipping_address, payment_method) VALUES (?, ?, ?, ?)";
  db.query(
    orderQuery,
    [userId, total_amount, shipping_address, payment_method],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Failed to create order" });
      }

      const orderId = result.insertId;

      // Insert order items
      const itemsQuery =
        "INSERT INTO order_items (order_id, product_id, size, quantity, price) VALUES ?";
      const itemsData = items.map((item) => [
        orderId,
        item.product_id,
        item.size,
        item.quantity,
        item.price,
      ]);

      db.query(itemsQuery, [itemsData], (err) => {
        if (err) {
          return res.status(500).json({ error: "Failed to add order items" });
        }

        // Clear cart
        const clearCartQuery = "DELETE FROM cart WHERE user_id = ?";
        db.query(clearCartQuery, [userId], (err) => {
          if (err) {
            console.error("Failed to clear cart:", err);
          }
          res.json({ message: "Order placed successfully", orderId });
        });
      });
    }
  );
});

// Get User Orders
app.get("/api/orders", isAuthenticated, (req, res) => {
  const query = `
        SELECT o.*,
            (SELECT COUNT(*) FROM order_items WHERE order_id = o.order_id) as item_count
        FROM orders o
        WHERE o.user_id = ?
        ORDER BY o.created_at DESC
    `;

  db.query(query, [req.session.userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch orders" });
    }
    res.json(results);
  });
});

// Get Order Details
app.get("/api/orders/:id", isAuthenticated, (req, res) => {
  const orderId = req.params.id;

  const orderQuery = "SELECT * FROM orders WHERE order_id = ? AND user_id = ?";
  db.query(orderQuery, [orderId, req.session.userId], (err, orderResults) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch order" });
    }

    if (orderResults.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    const itemsQuery = `
            SELECT oi.*, p.name, p.image_url, p.brand
            FROM order_items oi
            JOIN products p ON oi.product_id = p.product_id
            WHERE oi.order_id = ?
        `;

    db.query(itemsQuery, [orderId], (err, itemsResults) => {
      if (err) {
        return res.status(500).json({ error: "Failed to fetch order items" });
      }

      res.json({
        ...orderResults[0],
        items: itemsResults,
      });
    });
  });
});

// ==================== ADMIN ROUTES ====================

// Get All Orders (Admin)
app.get("/api/admin/orders", isAdmin, (req, res) => {
  const query = `
        SELECT o.*, u.username, u.email,
            (SELECT COUNT(*) FROM order_items WHERE order_id = o.order_id) as item_count
        FROM orders o
        JOIN users u ON o.user_id = u.user_id
        ORDER BY o.created_at DESC
    `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch orders" });
    }
    res.json(results);
  });
});

// Update Order Status (Admin)
app.put("/api/admin/orders/:id", isAdmin, (req, res) => {
  const { status } = req.body;
  const orderId = req.params.id;

  const query = "UPDATE orders SET status = ? WHERE order_id = ?";
  db.query(query, [status, orderId], (err) => {
    if (err) {
      return res.status(500).json({ error: "Failed to update order" });
    }
    res.json({ message: "Order updated" });
  });
});

// Upload Product Image
app.post(
  "/api/upload/product-image",
  isAdmin,
  upload.single("image"),
  (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Return the relative URL path
      const imageUrl = `/uploads/${req.file.filename}`;
      res.json({ imageUrl: imageUrl });
    } catch (error) {
      res.status(500).json({ error: "Failed to upload image" });
    }
  }
);

// Add Product (Admin)
app.post("/api/admin/products", isAdmin, upload.single("image"), (req, res) => {
  const { name, brand, description, price, category, stock_quantity } =
    req.body;

  // Get image URL from uploaded file or use provided URL
  let image_url = req.body.image_url || "";
  if (req.file) {
    image_url = `/uploads/${req.file.filename}`;
  }

  const query =
    "INSERT INTO products (name, brand, description, price, image_url, category, stock_quantity) VALUES (?, ?, ?, ?, ?, ?, ?)";
  db.query(
    query,
    [name, brand, description, price, image_url, category, stock_quantity],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Failed to add product" });
      }
      res.json({
        message: "Product added",
        productId: result.insertId,
        imageUrl: image_url,
      });
    }
  );
});

// Update Product (Admin)
app.put(
  "/api/admin/products/:id",
  isAdmin,
  upload.single("image"),
  (req, res) => {
    const { name, brand, description, price, category, stock_quantity } =
      req.body;
    const productId = req.params.id;

    // Get image URL from uploaded file or use existing/provided URL
    let image_url = req.body.image_url || "";
    if (req.file) {
      image_url = `/uploads/${req.file.filename}`;

      // Delete old image if exists
      const getOldImageQuery =
        "SELECT image_url FROM products WHERE product_id = ?";
      db.query(getOldImageQuery, [productId], (err, results) => {
        if (!err && results.length > 0 && results[0].image_url) {
          const oldImagePath = path.join(
            __dirname,
            "public",
            results[0].image_url
          );
          if (
            fs.existsSync(oldImagePath) &&
            results[0].image_url.startsWith("/uploads/")
          ) {
            fs.unlinkSync(oldImagePath);
          }
        }
      });
    }

    const query =
      "UPDATE products SET name = ?, brand = ?, description = ?, price = ?, image_url = ?, category = ?, stock_quantity = ? WHERE product_id = ?";
    db.query(
      query,
      [
        name,
        brand,
        description,
        price,
        image_url,
        category,
        stock_quantity,
        productId,
      ],
      (err) => {
        if (err) {
          return res.status(500).json({ error: "Failed to update product" });
        }
        res.json({ message: "Product updated", imageUrl: image_url });
      }
    );
  }
);

// Delete Product (Admin)
app.delete("/api/admin/products/:id", isAdmin, (req, res) => {
  const productId = req.params.id;

  // Get image URL before deleting to remove the file
  const getImageQuery = "SELECT image_url FROM products WHERE product_id = ?";
  db.query(getImageQuery, [productId], (err, results) => {
    if (!err && results.length > 0 && results[0].image_url) {
      const imagePath = path.join(__dirname, "public", results[0].image_url);
      if (
        fs.existsSync(imagePath) &&
        results[0].image_url.startsWith("/uploads/")
      ) {
        fs.unlinkSync(imagePath);
      }
    }

    // Delete product from database
    const query = "DELETE FROM products WHERE product_id = ?";
    db.query(query, [productId], (err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to delete product" });
      }
      res.json({ message: "Product deleted" });
    });
  });
});

// Get All Users (Admin)
app.get("/api/admin/users", isAdmin, (req, res) => {
  const query =
    "SELECT user_id, username, email, full_name, phone, is_admin, created_at FROM users";
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch users" });
    }
    res.json(results);
  });
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
