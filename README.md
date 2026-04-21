# 🛍️ Multi-Vendor E-Commerce Platform

[![Built with React](https://img.shields.io/badge/Frontend-React.js-blue?logo=react)](https://reactjs.org/)
[![Node.js Backend](https://img.shields.io/badge/Backend-Node.js-green?logo=node.js)](https://nodejs.org/)
[![Database MySQL](https://img.shields.io/badge/Database-MySQL-orange?logo=mysql)](https://www.mysql.com/)
[![License MIT](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

A high-performance, professional-grade Multi-Vendor E-Commerce Marketplace. This platform bridges the gap between independent vendors and customers, providing a seamless, secure, and scalable shopping experience for all participants.

---

## 🚀 Key Features

### 🏢 Vendor Ecosystem
- **Vendor Dashboard**: Real-time sales analytics and order tracking.
- **Product Management**: Simplified interface for adding, editing, and managing stock levels.
- **Store Customization**: Tools for vendors to build their unique store identity.
- **Automated Approvals**: Streamlined onboarding process for new vendors.

### 🛒 Customer Experience
- **Fluid Navigation**: Intuitive product browsing with dynamic category filtering.
- **Secure Checkout**: Robust order placement workflow with "Buy Now" and cart functionality.
- **Personalized Profiles**: Manage wishlists, order history, and account settings.
- **Real-time Updates**: Instant cart count updates and shipment notifications.

### 🛡️ Admin & Control
- **Global Dashboard**: birds-eye view of platform performance and statistics.
- **Vendor Moderation**: Tools to approve, suspend, or manage vendor stores.
- **Financial Reports**: Exportable data for revenue tracking and platform growth.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React.js, React Bootstrap, React Icons, Axios, React Router |
| **Backend** | Node.js, Express.js |
| **Database** | MySQL |
| **Security** | JWT (Authentication), Bcrypt (Hashing), Helmet (Security Headers) |
| **Tooling** | Multer (File Uploads), Winston (Logging) |

---

## ⚙️ Installation & Setup

### 1. Database Setup
1. Ensure MySQL is running.
2. Create a database (e.g., `multi_vendor_ecommerce`).
3. Import the schema from [database/ecommerce_db.sql](database/ecommerce_db.sql).

### 2. Backend Configuration
1. Navigate to `/backend`.
2. Create a `.env` file based on [.env.example](backend/.env.example).
3. Configure your MySQL credentials and SMTP settings.
4. Run commands:
   ```bash
   npm install
   npm run dev
   ```

### 3. Frontend Configuration
1. Navigate to `/frontend`.
2. Install dependencies and start the app:
   ```bash
   npm install
   npm start
   ```
3. Open [http://localhost:3000](http://localhost:3000).

---

## 👨‍💻 Author

Developed with focus on performance, security, and user experience. 

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
