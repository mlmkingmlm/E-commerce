 
# 🛒 MERN Stack E-Commerce Platform

A full-stack E-Commerce web application built using the MERN stack. This platform allows users to browse products, manage their shopping cart, add products to their wishlist, place orders, and track their purchases.

## 🚀 Features

### 👤 User Features
- User Registration and Login
- Secure User Authentication
- Browse Products and Categories
- View Product Details
- Add Products to Cart
- Add and Remove Products from Wishlist
- Manage Delivery Addresses
- Checkout and Place Orders
- View Order History
- Track Order Status

### 🛠️ Admin Features
- Manage Products
- Manage Categories
- Manage Users
- Manage Orders
- Update Order Status
- Manage Product Availability

### ⚡ Additional Features
- Responsive User Interface
- Dynamic Product Filtering
- Redux State Management
- RESTful API Integration
- MongoDB Database Integration

## 💻 Tech Stack

**Frontend**
- React.js
- JavaScript
- Redux
- React Router DOM
- Bootstrap
- Axios
- CSS3
- HTML5

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- REST APIs

**Tools & Platforms**
- Git & GitHub
- MongoDB Atlas
- Postman
- VS Code

## 📁 Project Structure

```text
E-Commerce/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── Redux/
│       ├── assets/
│       └── App.jsx
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/mlmkingmlm/E-commerce.git
cd E-Commerce
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Setup Backend

```bash
cd backend
npm install
npm run dev
```

## 🔐 Environment Variables

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Add other environment variables required by your application.

## 🔄 Git Workflow

This project uses two main development branches:

- `dev` – Development and testing.
- `main` – Main stable codebase.

Merge development changes into the main branch after testing.

```bash
git checkout main
git pull origin main
git merge dev
git push origin main
```

## 🎯 Project Objective

The main objective of this project is to develop a complete online shopping platform that provides a smooth shopping experience with efficient product management, secure authentication, cart functionality, wishlist management, and order tracking.

## 👨‍💻 Developer

**Naveen Kumar**

MERN Stack / Frontend Developer

---

⭐ If you find this project useful, don't forget to star the repository!
