# Beauty Parlour E-Commerce Website with Admin Panel
### Project Report

---

## 1. Title Page

| Field | Details |
|---|---|
| **Project Title** | Beauty Parlour E-Commerce Website with Admin Panel |
| **Your Name** | *(Enter Your Name)* |
| **Register Number** | *(Enter Your Register Number)* |
| **Semester** | *(Enter Semester — e.g., VI Semester)* |
| **College** | *(Enter College Name and attach logo)* |
| **Guide's Name** | *(Enter Guide's Name)* |
| **Qualification** | *(e.g., M.E., Ph.D.)* |
| **Designation** | *(e.g., Assistant Professor, Dept. of CSE)* |
| **Academic Year** | 2025 – 2026 |

---

## 2. Abstract

This project presents a full-stack **Beauty Parlour E-Commerce Website** built with **HTML, CSS, vanilla JavaScript** on the frontend and **Node.js + Express.js** on the backend, connected to a **MongoDB** cloud database (Atlas). The platform allows customers to browse and purchase beauty and cosmetic products online, manage their wishlist, track orders, write product reviews, and reset their passwords via OTP — all within a secure, JWT-authenticated environment.

A dedicated **Admin Panel** provides complete control over the store: admins can manage products, monitor and update order statuses, view user accounts, and track revenue and sales trends through a real-time dashboard. Payment is handled via **Razorpay** integration, and OTP-based verification uses **Twilio** (SMS) and **Nodemailer / Resend** (email).

The system is deployed on **Netlify** (frontend) and designed to run the backend on any Node.js-compatible server or cloud platform.

---

## 3. Introduction

### Background
The beauty and personal care industry is one of the fastest-growing e-commerce segments globally. Consumers increasingly prefer to purchase cosmetics online due to the convenience, variety, and competitive pricing offered by digital storefronts. Traditional beauty parlours and cosmetic retailers face significant challenges in reaching a wider customer base without an online presence.

### Motivation & Relevance
This project was motivated by the need to provide small and medium beauty businesses with an affordable, fully-functional online shopping solution. The system bridges the gap between local beauty parlours and digital commerce by offering a feature-rich website with product discovery, secure checkout, and a powerful admin panel — all in one unified platform.

### Objectives
- Enable customers to browse, search, filter, and purchase beauty products.
- Provide secure user registration and login with OTP verification.
- Implement a Razorpay payment gateway for online transactions.
- Give admins full CRUD control over products, orders, and users.
- Deliver real-time business insights through an admin dashboard.

---

## 4. Existing System

### Current Solutions
Most beauty parlours relied on:
- Physical walk-in purchases with no online option.
- Third-party marketplaces like Amazon or Flipkart, which charge high commissions.
- Basic brochure-style static websites with no shopping capability.

### Drawbacks / Limitations
| # | Limitation |
|---|---|
| 1 | No dedicated admin panel for independent store management |
| 2 | High dependency on third-party platforms and their policies |
| 3 | No personalised wishlist or order history for customers |
| 4 | No OTP/email-based identity verification |
| 5 | No review and rating system for product feedback |
| 6 | Limited or no real-time order status tracking |
| 7 | No Razorpay/UPI-based direct payment integration |

---

## 5. Proposed System

### Overview
The proposed system is a **self-hosted, full-stack e-commerce platform** designed specifically for beauty and cosmetic product retailers. It offers a complete shopping experience for customers and a powerful management interface for admins.

### How It Overcomes Limitations
| Limitation (Existing) | Solution (Proposed) |
|---|---|
| No admin panel | Dedicated admin dashboard ([admin.html](file:///c:/Users/ADMIN/Downloads/Beauty-Parlour-Ecommerce-Website-with-admin-Pannel-main/admin.html)) with full CRUD |
| Platform dependency | Self-hosted with Netlify + custom backend |
| No user tracking | Wishlist, order history, and profile management |
| No verification | OTP via Twilio (SMS) + email OTP for registration/reset |
| No reviews | Full product review & rating system |
| No order tracking | Order status pipeline: Pending → Processing → Shipped → Delivered |
| No integrated payment | Razorpay integration (COD + Online) |

### Key Features
- 🛍️ Product browsing with search and category filters
- 🔐 Secure JWT-based authentication + OTP verification
- 💳 Razorpay payment gateway (COD & online)
- ❤️ Wishlist management per user
- 📦 Order placement and real-time status tracking
- ⭐ Product reviews and star ratings
- 🛠️ Admin panel: CRUD for products, orders, users
- 📊 Admin dashboard with revenue, sales, and user stats
- 📧 Forgot password via email OTP

---

## 6. System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                         │
│  index.html  |  admin.html  |  style.css  |  checkout.js        │
│                    config.js  (API base URL)                     │
└───────────────────────────┬─────────────────────────────────────┘
                            │  HTTP / REST API (JSON)
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Node.js + Express.js Backend                   │
│  server.js → Routes → Controllers → Middleware → Models          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐   │
│  │ /api/auth│ │/api/products│/api/orders│ │  /api/admin      │   │
│  │ /api/reviews│ /api/contact │         │                   │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │  Mongoose ODM
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                  MongoDB Atlas (Cloud Database)                   │
│   Collections: users | products | orders | reviews               │
└─────────────────────────────────────────────────────────────────┘
```

### System Flowchart

```mermaid
flowchart TD
    A([User Visits Website]) --> B{Registered?}
    B -- No --> C[Register with Name/Email/Phone/Password]
    C --> D[OTP Sent via Twilio/Email]
    D --> E[Verify OTP]
    E --> F[Account Created]
    B -- Yes --> G[Login with Email/Phone + Password]
    G --> H{Auth Success?}
    H -- No --> I[Show Error Message]
    I --> G
    H -- Yes --> J[JWT Token Issued]
    F --> J

    J --> K[Browse Products / Search / Filter]
    K --> L{Action?}

    L -- Add to Wishlist --> M[Save to User Wishlist]
    L -- View Product --> N[Product Detail Page]
    N --> O[Read/Write Reviews]
    N --> P[Add to Cart]

    P --> Q[View Cart]
    Q --> R[Proceed to Checkout]
    R --> S[Enter Shipping Address]
    S --> T{Payment Method?}
    T -- COD --> U[Place Order — COD]
    T -- Online --> V[Razorpay Payment Gateway]
    V --> W{Payment Success?}
    W -- Yes --> U
    W -- No --> X[Payment Failed — Retry]
    X --> T

    U --> Y[Order Created in DB]
    Y --> Z[Order Confirmation to User]

    Z --> AA{Track My Order}
    AA --> AB[View Order Status: Pending → Processing → Shipped → Delivered]

    J --> AC{Admin Role?}
    AC -- Yes --> AD[Admin Panel Access]
    AD --> AE[Dashboard: Stats / Revenue / Orders]
    AD --> AF[Manage Products: Add / Edit / Delete]
    AD --> AG[Manage Orders: Update Status]
    AD --> AH[Manage Users: View / Delete]
```

### Data Flow Summary

1. **User** → sends HTTP request → **Express Router**
2. Router → invokes **Controller function**
3. Controller → validates via **JWT Middleware**
4. Controller → queries **Mongoose Model**
5. Mongoose → reads/writes **MongoDB Atlas**
6. Response → JSON → **Client renders UI**

---

## 7. Requirements Specification

### Hardware Requirements
| Component | Minimum Specification |
|---|---|
| Processor | Intel Core i3 or equivalent |
| RAM | 4 GB |
| Storage | 20 GB available |
| Internet | Broadband connection |

### Software Requirements

#### Frontend
| Technology | Version / Detail |
|---|---|
| HTML5 | Static markup |
| CSS3 | Custom [style.css](file:///c:/Users/ADMIN/Downloads/Beauty-Parlour-Ecommerce-Website-with-admin-Pannel-main/style.css) |
| JavaScript (ES6+) | Vanilla JS, no framework |
| Browser | Chrome, Firefox, Edge (latest) |

#### Backend
| Technology | Version / Detail |
|---|---|
| Node.js | v18+ |
| Express.js | ^4.18.2 |
| MongoDB | Atlas (Cloud) |
| Mongoose | ^8.0.0 |
| JSON Web Token (JWT) | ^9.0.2 (jsonwebtoken) |
| bcryptjs | ^2.4.3 (password hashing) |
| Nodemailer | ^7.0.13 (email OTP) |
| Twilio | ^5.12.2 (SMS OTP) |
| Resend | ^6.9.3 (transactional email) |
| dotenv | ^16.6.1 |
| cors | ^2.8.5 |
| Razorpay | Client-side SDK |

#### DevOps / Deployment
| Tool | Usage |
|---|---|
| Netlify | Frontend hosting |
| Vercel / Render | Backend hosting (optional) |
| ngrok | Local tunnel for testing |
| nodemon | Dev auto-restart |
| Git + GitHub | Version control |

---

## 8. Modules Description

| # | Module | Description |
|---|---|---|
| 1 | **Authentication Module** | Handles user registration, login (email/phone + password), OTP-based verification via Twilio/email, JWT token issuance, forgot/reset password |
| 2 | **Product Module** | Lists all products, supports search and category filtering, shows product detail with images, sizes, price, and discount |
| 3 | **Cart & Checkout Module** | Allows users to add items to cart, select size, update quantity, and proceed to checkout with shipping address entry |
| 4 | **Payment Module** | Integrates Razorpay for online payment; supports Cash on Delivery (COD); creates order after payment confirmation |
| 5 | **Order Management Module** | Creates, stores, and retrieves orders; allows users to view order history and status; admin can update order status |
| 6 | **Wishlist Module** | Users can toggle products in/out of wishlist; wishlist stored in user's MongoDB document |
| 7 | **Review & Rating Module** | Authenticated users can post one review per product with a star rating (1–5), title, and comment; others can mark reviews as helpful |
| 8 | **Admin Dashboard Module** | Displays total users, products, orders, and revenue; shows recent orders and top products |
| 9 | **Admin Product Management** | Admin can add new products, edit existing ones (price, stock, images, discount, featured status), and delete products |
| 10 | **Admin Order Management** | Admin views all orders with customer details and can update order status through the fulfilment pipeline |
| 11 | **Admin User Management** | Admin can view all registered users, reset a user's password, or delete a user account |
| 12 | **Contact / Notification Module** | Handles contact form submissions; sends email notifications via Nodemailer/Resend |

---

## 9. Database Tables / Interfaces

### 9.1 ER Diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        String name
        String email UK
        String phone
        String password
        String role
        Date createdAt
    }

    ADDRESS {
        String street
        String city
        String state
        String pincode
    }

    PRODUCT {
        ObjectId _id PK
        String name
        String description
        Number price
        Number oldPrice
        String category
        Array sizes
        Array images
        Number stock
        Boolean featured
        Number discount
        Date createdAt
    }

    ORDER {
        ObjectId _id PK
        String orderNumber UK
        Number totalAmount
        String paymentMethod
        String paymentStatus
        String orderStatus
        String razorpayOrderId
        String razorpayPaymentId
        Date createdAt
    }

    ORDER_ITEM {
        ObjectId product FK
        String name
        Number price
        Number quantity
        String size
        String image
    }

    SHIPPING_ADDRESS {
        String name
        String phone
        String address
        String city
        String state
        String pincode
    }

    REVIEW {
        ObjectId _id PK
        String userName
        Number rating
        String title
        String comment
        Boolean verified
        Number helpful
        Date createdAt
    }

    USER ||--o{ ORDER : "places"
    USER ||--o{ PRODUCT : "wishlists"
    USER ||--o{ REVIEW : "writes"
    USER ||--|| ADDRESS : "has"
    ORDER ||--|{ ORDER_ITEM : "contains"
    ORDER ||--|| SHIPPING_ADDRESS : "ships to"
    PRODUCT ||--o{ REVIEW : "receives"
    PRODUCT ||--o{ ORDER_ITEM : "appears in"
```

### 9.2 Collection Details

#### `users` Collection
| Field | Type | Constraints |
|---|---|---|
| `_id` | ObjectId | Primary Key, auto-generated |
| `name` | String | Required |
| `email` | String | Required, Unique |
| `phone` | String | Required |
| `password` | String | Required, bcrypt-hashed |
| `role` | String | `'user'` or `'admin'`, default `'user'` |
| `orders` | [ObjectId] | Ref: Order |
| `wishlist` | [ObjectId] | Ref: Product |
| `address` | Object | `{street, city, state, pincode}` |
| `createdAt` | Date | Default: now |

#### `products` Collection
| Field | Type | Constraints |
|---|---|---|
| `_id` | ObjectId | Primary Key |
| `name` | String | Required |
| `description` | String | Required |
| `price` | Number | Required |
| `oldPrice` | Number | Optional |
| `category` | String | Required |
| `sizes` | [String] | Enum: S, M, L, XL, XXL |
| `images` | [String] | Array of image URLs |
| `stock` | Number | Default: 100 |
| `featured` | Boolean | Default: false |
| `discount` | Number | Default: 0 |
| `createdAt` | Date | Default: now |

#### `orders` Collection
| Field | Type | Constraints |
|---|---|---|
| `_id` | ObjectId | Primary Key |
| `user` | ObjectId | Ref: User, Required |
| `orderNumber` | String | Required, Unique |
| `products` | [Object] | Array of `{product, name, price, quantity, size, image}` |
| `totalAmount` | Number | Required |
| `shippingAddress` | Object | `{name, phone, address, city, state, pincode}` |
| `paymentMethod` | String | Enum: `'COD'`, `'Online'` |
| `paymentStatus` | String | Enum: `'Pending'`, `'Paid'`, `'Failed'` |
| `orderStatus` | String | Enum: `'Pending'`, `'Processing'`, `'Shipped'`, `'Delivered'`, `'Cancelled'` |
| `razorpayOrderId` | String | Optional |
| `razorpayPaymentId` | String | Optional |
| `createdAt` | Date | Default: now |

#### `reviews` Collection
| Field | Type | Constraints |
|---|---|---|
| `_id` | ObjectId | Primary Key |
| `productId` | ObjectId | Ref: Product, Required, Indexed |
| `userId` | ObjectId | Ref: User, Required |
| `userName` | String | Required |
| `rating` | Number | Required, min: 1, max: 5 |
| `title` | String | Required |
| `comment` | String | Required |
| `verified` | Boolean | Default: false |
| `helpful` | Number | Default: 0 |
| `createdAt` | Date | Default: now |

> **Unique Index:** [(productId, userId)](file:///c:/Users/ADMIN/Downloads/Beauty-Parlour-Ecommerce-Website-with-admin-Pannel-main/backend/server.js#25-33) — one review per user per product.

### 9.3 API Endpoints Summary

| Route | Method | Auth | Description |
|---|---|---|---|
| `/api/auth/register` | POST | None | Register new user |
| `/api/auth/login` | POST | None | Login with email + password |
| `/api/auth/send-otp` | POST | None | Send OTP to phone |
| `/api/auth/verify-otp` | POST | None | Verify OTP & login |
| `/api/auth/forgot-password` | POST | None | Send reset OTP via email |
| `/api/auth/reset-password` | POST | None | Verify OTP & set new password |
| `/api/auth/profile` | GET | JWT | Get user profile |
| `/api/auth/profile` | PUT | JWT | Update user profile |
| `/api/auth/wishlist/toggle` | POST | JWT | Add/remove product from wishlist |
| `/api/products` | GET | None | Get all products |
| `/api/products/search` | GET | None | Search products |
| `/api/products/:id` | GET | None | Get single product |
| `/api/products` | POST | JWT | Admin: create product |
| `/api/products/:id` | PUT | JWT | Admin: update product |
| `/api/products/:id` | DELETE | JWT | Admin: delete product |
| `/api/orders` | POST | None | Create new order |
| `/api/orders` | GET | None | Get user orders |
| `/api/orders/:id` | GET | None | Get single order |
| `/api/reviews/:productId` | GET | None | Get product reviews |
| `/api/reviews/:productId` | POST | JWT | Submit a review |
| `/api/reviews/:pid/helpful/:rid` | POST | None | Mark review helpful |
| `/api/admin/login` | POST | None | Admin login |
| `/api/admin/dashboard` | GET | Admin JWT | Dashboard stats |
| `/api/admin/products` | GET/POST | Admin JWT | List / create products |
| `/api/admin/products/:id` | PUT/DELETE | Admin JWT | Update / delete product |
| `/api/admin/orders` | GET | Admin JWT | List all orders |
| `/api/admin/orders/:id` | PUT | Admin JWT | Update order status |
| `/api/admin/users` | GET | Admin JWT | List all users |
| `/api/admin/users/:id` | DELETE | Admin JWT | Delete user |
| `/api/admin/users/:id/password` | PUT | Admin JWT | Reset user password |

---

## 10. Testing

### Testing Approach
| Type | Method |
|---|---|
| **Unit Testing** | Manual testing of individual API routes using Postman |
| **Integration Testing** | End-to-end flow tested from frontend to MongoDB |
| **Browser Testing** | Tested on Chrome, Firefox, and Edge |
| **Authentication Testing** | JWT token validation and expiry tested manually |
| **Payment Testing** | Razorpay test mode used for simulated transactions |

### Tools Used
| Tool | Purpose |
|---|---|
| **Postman** | API endpoint testing and validation |
| **MongoDB Compass** | Visual inspection of database documents |
| **Browser DevTools** | Network inspection, JS console debugging |
| **ngrok** | Exposing local backend to accept Razorpay webhooks |
| **Razorpay Test Mode** | Simulated UPI/card payment flows |

### Test Cases (Sample)

| Test ID | Module | Test Description | Expected Result | Status |
|---|---|---|---|---|
| TC-01 | Auth | Register with valid details | Account created, OTP sent | ✅ Pass |
| TC-02 | Auth | Login with wrong password | Error: Invalid credentials | ✅ Pass |
| TC-03 | Auth | OTP verification with correct OTP | Login successful | ✅ Pass |
| TC-04 | Product | Fetch all products | List of products returned | ✅ Pass |
| TC-05 | Cart | Add item to cart | Item appears in cart | ✅ Pass |
| TC-06 | Order | Place order (COD) | Order created in DB | ✅ Pass |
| TC-07 | Payment | Razorpay test payment | Payment recorded, order confirmed | ✅ Pass |
| TC-08 | Wishlist | Toggle product in wishlist | Product added/removed | ✅ Pass |
| TC-09 | Review | Submit a duplicate review | Error: already reviewed | ✅ Pass |
| TC-10 | Admin | Login with admin credentials | Admin JWT token issued | ✅ Pass |
| TC-11 | Admin | Update order status | Order status changes in DB | ✅ Pass |
| TC-12 | Admin | Delete a product | Product removed from listing | ✅ Pass |

---

## 11. Results / Output Screens

> *(Replace the placeholders below with actual screenshots from your running application)*

| Screen | Description |
|---|---|
| **Home Page** | Hero banner, featured products, category sections |
| **Product Listing** | Grid of products with filter/search |
| **Product Detail** | Image gallery, price, sizes, add to cart, reviews |
| **Cart Page** | Item list, quantity controls, total, checkout button |
| **Checkout Page** | Shipping form, payment method selection |
| **Razorpay Modal** | Payment gateway popup with UPI/card options |
| **Order Confirmation** | Success screen with order number |
| **User Profile** | Personal details, order history, wishlist |
| **Admin Dashboard** | Stats cards (users, products, orders, revenue), charts |
| **Admin Products** | Table with edit/delete, add new product form |
| **Admin Orders** | All orders table with status dropdown update |
| **Admin Users** | User list with delete + password reset options |

> [!NOTE]
> Add actual screenshots by taking screen captures of your running application at `http://localhost:5001` and paste them here or attach as a PDF appendix.

---

## 12. Conclusion & Future Enhancement

### Conclusion
The **Beauty Parlour E-Commerce Website with Admin Panel** successfully delivers a complete, production-ready online shopping solution for beauty and cosmetic product retailers. The project demonstrates the effective use of modern web technologies — from a vanilla JavaScript frontend to a robust Node.js/Express backend connected to a MongoDB Atlas cloud database.

Key achievements include:
- Secure JWT-based authentication with OTP verification via Twilio and email
- End-to-end product discovery, cart management, and checkout
- Razorpay payment gateway integration supporting both COD and online modes
- A fully functional admin panel for business operations
- A review and rating system fostering customer trust

### Future Scope

| Enhancement | Description |
|---|---|
| 📱 **Mobile App** | React Native app for iOS/Android customers |
| 🤖 **AI Recommendations** | Machine learning-based product recommendation engine |
| 📊 **Advanced Analytics** | Sales trend graphs, revenue forecasting, heatmaps |
| 💬 **Live Chat Support** | Real-time chat between customers and store support |
| 🎁 **Loyalty Points** | Points-based reward system for repeat purchases |
| 🌍 **Multi-language** | Internationalisation (i18n) support for regional languages |
| 📦 **Inventory Alerts** | Low-stock email/SMS notifications for admin |
| 🔗 **Social Login** | Login with Google / Facebook via OAuth 2.0 |
| 📬 **Email Newsletters** | Promotional email campaigns to subscribed users |
| ⭐ **Vendor Support** | Multi-vendor marketplace capability |

---

## 13. References

### Books
1. Flanagan, D. (2020). *JavaScript: The Definitive Guide* (7th ed.). O'Reilly Media.
2. Brown, E. (2019). *Web Development with Node and Express* (2nd ed.). O'Reilly Media.
3. Chodorow, K. (2019). *MongoDB: The Definitive Guide* (3rd ed.). O'Reilly Media.

### Websites & Documentation
| Source | URL |
|---|---|
| Node.js Official Docs | https://nodejs.org/en/docs |
| Express.js Documentation | https://expressjs.com |
| Mongoose Documentation | https://mongoosejs.com/docs |
| MongoDB Atlas | https://www.mongodb.com/atlas |
| Razorpay Developer Docs | https://razorpay.com/docs |
| Twilio SMS API | https://www.twilio.com/docs/sms |
| Nodemailer Docs | https://nodemailer.com/about |
| JSON Web Tokens (JWT) | https://jwt.io |
| Netlify Deployment | https://docs.netlify.com |
| MDN Web Docs (HTML/CSS/JS) | https://developer.mozilla.org |

### Research Papers
1. Alotaibi, M. B. (2016). *E-Commerce Adoption and Implementation*. International Journal of Computer Science and Information Security.
2. Gao, L., & Waechter, K. A. (2017). *Examining the role of initial trust in user adoption of mobile payment services*. Information Systems Frontiers.

---

*Report generated for academic submission — Beauty Parlour E-Commerce Website with Admin Panel*  
*Date: March 2026*
