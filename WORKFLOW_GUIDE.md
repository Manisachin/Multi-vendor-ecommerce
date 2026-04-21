# Antigravity Multi-Vendor E-Commerce Platform - Workflow Guide

Welcome to the **Antigravity Multi-Vendor E-Commerce Platform**. This document provides a complete overview of the project, including how to set it up and how to use the various workflows for different user roles.

## 🚀 Project Overview
This is a full-stack e-commerce application that allows multiple vendors to sell their products, customers to buy them, and an administrator to manage the entire platform.

### 🛠 Tech Stack
*   **Frontend**: React.js, React Bootstrap, Axios, React Router.
*   **Backend**: Node.js, Express.js.
*   **Database**: MySQL.
*   **Authentication**: JWT (JSON Web Tokens).
*   **Email**: Nodemailer (via SMTP).

---

## 🛠 Setup Instructions

### 1. Database Setup
1.  Ensure MySQL is installed and running.
2.  Create a database (default name: `multivendor_plaform`).
3.  Import the schema file (if provided) or let the backend initialize the tables.

### 2. Backend Configuration
1.  Navigate to `/backend`.
2.  Create or update the `.env` file with these values:
    ```env
    PORT=5000
    DB_HOST=localhost
    DB_USER=root
    DB_PASS=yourpassword
    DB_NAME=multivendor_plaform
    JWT_SECRET=your_jwt_secret
    JWT_EXPIRE=30d
    SMTP_HOST=smtp.gmail.com
    SMTP_PORT=587
    SMTP_USER=your_gmail@gmail.com
    SMTP_PASS=your_app_password
    ```
3.  Run `npm install`.
4.  Start server: `npm run dev`.

### 3. Frontend Configuration
1.  Navigate to `/frontend`.
2.  Run `npm install`.
3.  Start app: `npm start`.
4.  Open [http://localhost:3000](http://localhost:3000).

---

## 🔄 User Workflows

### 🏪 1. Vendor Workflow (Selling)
1.  **Registration**: Sign up as a "Vendor".
2.  **Approval**: After registration, your account is **Pending**. An Admin must approve your store.
3.  **Login**: Once approved, log in with your credentials.
4.  **Dashboard**: Access the Vendor Dashboard to see sales charts and order counts.
5.  **Product Management**: 
    - Go to "My Products".
    - Click "Add New Product".
    - Upload images and set price/stock.
    - Note: You can only see and edit your *own* products.

### 🛍 2. Customer Workflow (Shopping)
1.  **Registration**: Sign up as a "Customer".
2.  **Login**: Log in to access the cart and checkout.
3.  **Browsing**: Look through the homepage or category pages.
4.  **Direct Purchase (Buy Now)**: 
    - Click "Buy Now" on any product.
    - Go directly to checkout without affecting your permanent cart.
5.  **Standard Shopping (Add to Cart)**:
    - Add multiple items to your cart.
    - The `cartCount` in the header updates instantly.
6.  **Checkout**: Enter shipping details and place the order.

### 🛡 3. Admin Workflow (Management)
1.  **Login**: Log in with an admin account.
2.  **Statistics**: View total revenue, total users, and top vendors on the Admin Dashboard.
3.  **Vendor Management**: 
    - Go to "Manage Vendors".
    - Review "Pending" applications.
    - Click **Approve** (Green checkbox) to allow a vendor to sell.
4.  **Analytics**: Export reports or view sales trends across the entire platform.

---

## 🧪 Key Features & Files
*   **`Checkout.js`**: Handles logic for both "Buy Now" and "Cart Checkout".
*   **`AuthContext.js`**: Manages user login state across the entire frontend.
*   **`orderRoutes.js`**: Backend logic for validating stock and creating orders.
*   **`emailService.js`**: Sends automated notifications for orders and registrations.

---

## ⚡ Real-Time Features
*   The header cart count updates instantly using state management.
*   The backend uses `node --watch` (in dev mode) to refresh automatically when code changes.
