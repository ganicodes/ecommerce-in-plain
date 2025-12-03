-- Create Database
CREATE DATABASE IF NOT EXISTS sneakstyle_db;
USE sneakstyle_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    brand VARCHAR(50) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(255),
    category VARCHAR(50),
    stock_quantity INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product Sizes Table
CREATE TABLE IF NOT EXISTS product_sizes (
    size_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    size VARCHAR(10) NOT NULL,
    stock INT DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- Cart Table
CREATE TABLE IF NOT EXISTS cart (
    cart_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    size VARCHAR(10),
    quantity INT DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- Wishlist Table
CREATE TABLE IF NOT EXISTS wishlist (
    wishlist_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    shipping_address TEXT,
    payment_method VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    order_item_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    size VARCHAR(10),
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    review_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Insert Sample Admin User (password: admin123)
INSERT INTO users (username, email, password, full_name, is_admin) VALUES
('admin', 'admin@sneakstyle.com', '$2a$10$2KXw4nU4pHRasZAIWiCdRuKuOpOh5rF2gCAw.ZQD9Fxa4FJbAs2Ii', 'Admin User', TRUE);

-- Insert Sample Admin User (password: user123)
INSERT INTO users (username, email, password, full_name, is_admin) VALUES
('user', 'user@sneakstyle.com', '$2a$10$8Sns4WB5b3jFSGAZCIS24OZw7aZrbG0KNAjlJ3SJOII9Xw7F9NPkq', 'Regular User', FALSE);

-- Insert Sample Admin User (password: user123)
INSERT INTO users (username, email, password, full_name, is_admin) VALUES
('hajera', 'hajera@sneakstyle.com', '$2a$10$8Sns4WB5b3jFSGAZCIS24OZw7aZrbG0KNAjlJ3SJOII9Xw7F9NPkq', 'Regular User', FALSE);

-- Insert Sample Products
INSERT INTO products (name, brand, description, price, image_url, category, stock_quantity) VALUES
('Air Max 90', 'Nike', 'Classic Nike Air Max sneakers with visible air cushioning', 129.99, '/uploads/nike-airmax-90.webp', 'Nike', 50),
('Ultraboost 22', 'Adidas', 'Premium running shoes with Boost technology', 180.00, '/uploads/adidas-ultraboost-22.webp', 'Adidas', 30),
('Suede Classic', 'Puma', 'Iconic Puma suede sneakers in multiple colors', 75.00, '/uploads/puma-suede-classic.webp', 'Puma', 40),
('Chuck Taylor All Star', 'Converse', 'Timeless canvas high-top sneakers', 60.00, '/uploads/converse-chuck-taylor-all-star.avif', 'Converse', 60),
('Jordan 1 Retro', 'Nike', 'Legendary basketball sneakers with iconic design', 170.00, '/uploads/nike-jordan-1-retro.webp', 'Nike', 25),
('Stan Smith', 'Adidas', 'Classic tennis-inspired sneakers', 90.00, '/uploads/stan-smith-shoes-white.avif', 'Adidas', 45),
('RS-X', 'Puma', 'Bold retro-futuristic running sneakers', 110.00, '/uploads/puma-rs-x.webp', 'Puma', 35),
('One Star', 'Converse', 'Vintage skate shoes with star logo', 70.00, '/uploads/converse-one-star.webp', 'Converse', 50);
('React Element 87', 'Nike', 'Lightweight React cushioning', 170.00, '/uploads/converse-one-star.webp', 'Converse', 50);

-- Insert Sample Sizes for Products
INSERT INTO product_sizes (product_id, size, stock) VALUES
(1, '8', 10), (1, '9', 15), (1, '10', 15), (1, '11', 10),
(2, '8', 8), (2, '9', 10), (2, '10', 7), (2, '11', 5),
(3, '8', 10), (3, '9', 12), (3, '10', 10), (3, '11', 8),
(4, '8', 15), (4, '9', 20), (4, '10', 15), (4, '11', 10),
(5, '8', 5), (5, '9', 8), (5, '10', 7), (5, '11', 5),
(6, '8', 12), (6, '9', 15), (6, '10', 10), (6, '11', 8),
(7, '8', 8), (7, '9', 12), (7, '10', 10), (7, '11', 5),
(8, '8', 12), (8, '9', 15), (8, '10', 13), (8, '11', 10);
