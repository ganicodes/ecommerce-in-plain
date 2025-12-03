# SneakStyle - Online Sneaker & Fashion Store

A full-stack e-commerce web application for selling sneakers and fashion products from top brands like Nike, Adidas, Puma, and Converse.

## 🎓 College Project - CI492 Fall 2025

### Features

- **User Features:**
  - Browse sneakers by brand, size, and price
  - View detailed product information
  - Add products to cart and wishlist
  - User authentication (login/register)
  - Place orders with checkout
  - View order history
  - Manage wishlist

- **Admin Features:**
  - Manage products (Add, Edit, Delete)
  - Manage orders and update order status
  - View all users
  - Admin dashboard with comprehensive controls

### Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** Session-based with bcrypt password hashing

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MySQL](https://dev.mysql.com/downloads/) (v5.7 or higher)
- A text editor (VS Code recommended)
- A web browser (Chrome, Firefox, Safari, etc.)

## 🚀 Installation & Setup

### Step 1: Clone or Download the Project

If you haven't already, navigate to your project directory:

```bash
cd /Users/gani9/Project/college-project
```

### Step 2: Install Dependencies

Install all required Node.js packages:

```bash
npm install
```

This will install:
- express
- mysql2
- bcryptjs
- express-session
- body-parser
- dotenv

### Step 3: Set Up MySQL Database

1. **Start MySQL Server**
   - On macOS: MySQL should be running in System Preferences
   - Or start via terminal: `mysql.server start`

2. **Login to MySQL**
   ```bash
   mysql -u root -p
   ```
   Enter your MySQL root password when prompted.

3. **Create and Import Database**
   
   Option A - From MySQL prompt:
   ```sql
   source /Users/gani9/Project/college-project/database/schema.sql
   ```
   
   Option B - From terminal:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

4. **Verify Database Creation**
   ```sql
   USE sneakstyle_db;
   SHOW TABLES;
   ```
   You should see 8 tables: users, products, product_sizes, cart, wishlist, orders, order_items, reviews

### Step 4: Configure Environment Variables

1. Open the `.env` file in the project root
2. Update the database credentials if needed:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=sneakstyle_db
PORT=3000
SESSION_SECRET=your_secret_key_here_change_in_production
```

**Important:** Replace `DB_PASSWORD` with your actual MySQL password!

### Step 5: Start the Server

Start the Express server:

```bash
npm start
```

Or for development with auto-restart:

```bash
npm run dev
```

You should see:
```
Connected to MySQL database
Server running on http://localhost:3000
```

### Step 6: Access the Application

Open your web browser and navigate to:

```
http://localhost:3000
```

## 👤 Default Admin Account

The database comes with a pre-configured admin account:

- **Username:** `admin`
- **Email:** `admin@sneakstyle.com`
- **Password:** `admin123`

Access the admin dashboard at: `http://localhost:3000/admin.html`

## 📁 Project Structure

```
college-project/
├── public/                  # Frontend files
│   ├── css/
│   │   └── style.css       # All styling
│   ├── js/
│   │   ├── main.js         # Common functions
│   │   ├── home.js         # Homepage functionality
│   │   ├── auth.js         # Login/Register
│   │   ├── products.js     # Products listing
│   │   ├── product-details.js
│   │   ├── cart.js         # Shopping cart
│   │   ├── account.js      # User account
│   │   └── admin.js        # Admin dashboard
│   ├── images/             # Product images (placeholder)
│   ├── index.html          # Homepage
│   ├── login.html          # Login/Register page
│   ├── products.html       # Products listing
│   ├── product-details.html
│   ├── cart.html           # Shopping cart
│   ├── account.html        # User account
│   └── admin.html          # Admin dashboard
├── database/
│   └── schema.sql          # Database schema & sample data
├── server.js               # Express server & API routes
├── package.json            # Dependencies
├── .env                    # Environment variables
├── .gitignore             
└── README.md               # This file
```

## 🛣️ API Routes

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/auth/status` - Check authentication status

### Products
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get single product
- `GET /api/brands` - Get all brands

### Cart
- `GET /api/cart` - Get cart items
- `POST /api/cart` - Add to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove from cart

### Wishlist
- `GET /api/wishlist` - Get wishlist
- `POST /api/wishlist` - Add to wishlist
- `DELETE /api/wishlist/:id` - Remove from wishlist

### Orders
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order

### Admin (Requires Admin Access)
- `GET /api/admin/orders` - Get all orders
- `PUT /api/admin/orders/:id` - Update order status
- `POST /api/admin/products` - Add product
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product
- `GET /api/admin/users` - Get all users

## 🎨 Features Overview

### Homepage
- Hero section with call-to-action
- Featured products grid
- Brand categories
- Responsive navigation

### Products Page
- Filter by brand
- Search functionality
- Sort by price/name
- Product grid with images and details

### Product Details
- Large product image
- Size selection
- Quantity selector
- Add to cart/wishlist buttons
- Stock information

### Shopping Cart
- View cart items
- Update quantities
- Remove items
- Order summary with tax and shipping
- Checkout modal

### User Account
- Order history with details
- Order status tracking
- Wishlist management
- View past purchases

### Admin Dashboard
- Product management (CRUD operations)
- Order management with status updates
- User list viewing
- Comprehensive admin controls

## 🔧 Troubleshooting

### Database Connection Issues
```
Error: ER_ACCESS_DENIED_ERROR
```
**Solution:** Check your MySQL credentials in `.env` file

### Port Already in Use
```
Error: EADDRINUSE :::3000
```
**Solution:** Change PORT in `.env` or stop the process using port 3000

### Session Issues
```
Error: secret option required for sessions
```
**Solution:** Make sure SESSION_SECRET is set in `.env`

### MySQL Server Not Running
```
Error: connect ECONNREFUSED
```
**Solution:** Start MySQL server
- macOS: System Preferences → MySQL → Start
- Terminal: `mysql.server start`

## 📝 Sample Data

The database includes:
- 1 Admin user
- 8 Sample products (2 from each brand)
- Product sizes (8, 9, 10, 11) for all products

You can add more products through the admin dashboard!

## 🔐 Security Notes

For production deployment:
1. Change SESSION_SECRET to a strong random string
2. Use environment-specific .env files
3. Enable HTTPS
4. Implement rate limiting
5. Add input validation
6. Hash all passwords (already implemented)

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## 🎯 Project Requirements Met

✅ HTML, CSS, JavaScript only (frontend)  
✅ MySQL database (local)  
✅ Express server  
✅ User authentication  
✅ Product browsing by brand, size, price  
✅ Product details page  
✅ Shopping cart functionality  
✅ Wishlist feature  
✅ Order management  
✅ Admin dashboard  
✅ Responsive design  

## 👨‍💻 Development

To make changes:

1. **Frontend:** Edit files in `public/` directory
2. **Backend:** Edit `server.js` for API routes
3. **Database:** Modify `database/schema.sql` and re-import
4. **Styling:** Edit `public/css/style.css`

Changes to HTML/CSS/JS are immediately visible (refresh browser).
Changes to server.js require server restart (or use `npm run dev` with nodemon).

## 📞 Support

For issues or questions about this college project:
- Check the troubleshooting section
- Review the code comments
- Contact: support@sneakstyle.com (demo)

## 📄 License

This is a college project for educational purposes.

---

**Created for CI492 - Fall 2025**  
**Project: SneakStyle - Online Sneaker & Fashion Store**

Happy Coding! 🚀👟
