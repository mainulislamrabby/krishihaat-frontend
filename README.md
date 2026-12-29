# 🌾 KrishiHaat – Farm-to-Consumer Marketplace

**KrishiHaat** is a farm-to-consumer agricultural marketplace that connects farmers directly with buyers. It allows verified farmers to publish upcoming harvest batches, while buyers can explore fresh agricultural products, pre-order by kilogram, and make secure online payments.

The platform aims to eliminate unnecessary middlemen, support local farmers, and make fresh agricultural products more accessible to consumers across Bangladesh.

## 🌐 Live Website

- **Frontend:** https://krishihaat-frontend-gamma.vercel.app/
- **GitHub Client:** https://github.com/mainulislamrabby/krishihaat-frontend
- **GitHub Server:** https://github.com/mainulislamrabby/krishihaat-backend

---

## ✨ Key Features

### 👥 Authentication & User Management
- Secure authentication using BetterAuth.
- Email and password registration and login.
- Google authentication.
- Role-based access control (User, Operator, Admin).
- User profile management.
- Operator verification system.

### 🛒 Harvest Marketplace
- Browse upcoming agricultural harvest batches.
- View detailed crop and harvest information.
- Search batches by title or crop name.
- Filter by crop category and district.
- Sort by price and harvest date.
- Server-side pagination.
- Real-time available quantity and sold-out status.

### 🌱 Operator Dashboard
- Create and manage harvest batches.
- Select crops from available active crops.
- Track available and sold quantities.
- Update batch information.
- Manage batch status.
- View customer orders and order details.
- Access sales statistics and revenue information.
- Verified operator requirement for batch management.

### 👨‍💼 Admin Dashboard
- Manage users and operators.
- Verify and unverify operators.
- Full crop management (CRUD).
- Monitor all harvest batches.
- View transaction history.
- Track platform statistics and revenue.
- Visualize platform analytics.

### 💳 Secure Payment System
- SSLCommerz payment gateway integration.
- Secure online payments in BDT.
- Payment validation through the backend.
- Transaction history management.
- Payment success, failure, and cancellation handling.
- Automatic order confirmation after successful payment.
- Refund-pending status for orders that cannot be fulfilled.

### 🤖 AI-Powered Assistant
- AI integration using Google Gemini API.
- Provides agriculture-related assistance.
- Helps users get relevant information about crops and harvests.
- AI requests are processed through the backend to protect API credentials.

### 📊 Order Management
- Pre-order agricultural products by kilogram.
- Dynamic price calculation.
- Minimum order quantity validation.
- Order status tracking.
- Payment status tracking.
- Buyer and operator order management.

---

## 🛠️ Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Motion (Framer Motion)
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Modular Architecture

### Authentication & Security
- BetterAuth
- MongoDB Adapter
- JWT
- Role-Based Authorization
- Protected API Routes

### Payment Gateway
- SSLCommerz (Sandbox)

### Artificial Intelligence
- Google Gemini API

### Other Tools
- Git & GitHub
- Vercel
- ImgBB / Image Hosting

---

## 🗄️ Database Architecture

KrishiHaat uses MongoDB with five primary application collections.

| Collection | Description |
|---|---|
| `users` | User profiles, roles, and operator verification |
| `crops` | Master list of agricultural crops |
| `batches` | Harvest batches created by operators |
| `orders` | Buyer pre-orders and order information |
| `payments` | Payment transactions and history |

**Note:** BetterAuth also manages its authentication-related collections, including sessions, accounts, and verification records.

---

## 🔐 User Roles

| Role | Permissions |
|---|---|
| User | Browse crops, place orders, make payments, manage profile |
| Operator | Create harvest batches, manage batches, view orders, track revenue |
| Admin | Manage users, verify operators, manage crops, monitor transactions |

---

## 📁 Project Structure

The project is organized into separate frontend and backend applications.

```text
KrishiHaat/
│
├── krishihaat-client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── providers/
│   │   └── types/
│   ├── package.json
│   └── .env.local
│
├── krishihaat-server/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── crops/
│   │   ├── batches/
│   │   ├── orders/
│   │   ├── payments/
│   │   └── ai/
│   ├── middlewares/
│   ├── config/
│   ├── utils/
│   ├── server.js
│   └── .env
│
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS)
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Setup Frontend

```bash
cd krishihaat-client
npm install
```

Create a `.env.local` file in the frontend root directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the development server:

```bash
npm run dev
```

Frontend will run at:

```text
http://localhost:3000
```

### 3. Setup Backend

Open another terminal:

```bash
cd krishihaat-server
npm install
```

Create a `.env` file in the backend root directory.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
DB_NAME=krishihaat

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

SSL_STORE_ID=your_sslcommerz_store_id
SSL_STORE_PASSWORD=your_sslcommerz_store_password
SSL_IS_LIVE=false

GEMINI_API_KEY=your_gemini_api_key

CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:5000
```

Start the backend:

```bash
npm run dev
```

Backend will run at:

```text
http://localhost:5000
```

**Important:** Never commit environment files or expose secret API credentials in the frontend.

---

## 💳 Payment Integration

KrishiHaat integrates SSLCommerz in sandbox mode for secure online transactions.

The payment workflow:

1. Buyer selects a harvest batch and submits an order.
2. Backend validates the order quantity and calculates the total amount.
3. A pending order and unique transaction ID are created.
4. Backend initializes an SSLCommerz payment session.
5. Buyer completes payment through SSLCommerz.
6. Backend validates the transaction with SSLCommerz.
7. Successful payments confirm the order and update available batch quantity.
8. Failed or cancelled transactions are recorded in the payments collection.

All payment validation and price calculations are handled server-side.

---

## 🛡️ Security Features

- JWT-based API authentication.
- Role-based authorization middleware.
- Protected dashboard routes.
- Verified operator authorization.
- Server-side input validation.
- Server-side payment verification.
- Environment-based secret management.
- Ownership validation for user and operator resources.
- Atomic batch quantity updates to prevent overselling.

---

## 🚀 Future Improvements

- Product ratings and customer reviews.
- Downloadable PDF payment invoices.
- Bangla and English language support.
- Dark and light theme.
- Advanced AI-powered agricultural recommendations.
- Improved harvest analytics.
- More delivery and logistics features.

---

## 👨‍💻 Developer

**MD Mainul Islam Rabby**

Full Stack Web Developer

- GitHub: https://github.com/mainulislamrabby
- LinkedIn: https://www.linkedin.com/in/mdmainulislamrabby/

---

## 📄 License

This project was developed for educational and portfolio purposes.