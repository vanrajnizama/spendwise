# 💳 SpendWise — Personal Expense & Income Tracking Platform

**SpendWise** is a personal finance management application designed to give users financial clarity. It tracks earnings, expenses, budget limits, spending by location, recurring subscriptions, and spending trends with smart insights and report generation.

---

## 🌟 Key Features

1. **Bento Financial Dashboard**
   - Live metrics: **Net Cash Balance**, **Monthly Income**, **Monthly Expenses**, **Monthly Savings & %**, and **Budget Remaining**.
   - Interactive charts built with **Recharts**:
     - *Monthly Income vs Expense Flow* (Bar Chart) & *Daily Spending Pulse* (Area Chart) switcher
     - *Category Mix* (Donut Chart with center total readout)
   - Active budget guardrails, recent ledger activity feed, subscriptions burn summary, and smart insights.

2. **Transaction Ledger & Expense Management**
   - Complete CRUD operations (create, edit, delete) for income and expense transactions.
   - Fields: Amount, Type, Category, Description, Date, Payment Method, and Notes.
   - Multi-field search, quick type tabs, filtering by category, payment method, date range, and sorting.
   - One-click export to **CSV** and **PDF** statements.

3. **Category Budget Guardrails & Category Studio**
   - Set and edit monthly spending limits per category with daily safe-spend allowance.
   - Visual multi-threshold progress bars (`On Track`, `Warning`, `Critical`, `Overspent`).
   - Integrated Category Studio with custom icon and color swatch creation.

4. **Subscriptions & Recurring Bills**
   - Manage recurring expenses (Netflix, Rent, Broadband, Gym) with monthly/yearly burn rate projections.
   - Automated transaction posting when recurring due dates arrive.

5. **Analytics & Monthly Statement**
   - Timeframe filtering (`7D`, `30D`, `This Month`, `Last Month`, `This Year`), payment channel breakdown, and daily velocity charts.
   - Integrated Monthly Financial Statement with radial Budget Performance Score, largest expense spotlight, budget compliance audit, and downloadable **PDF Financial Statement**.

6. **Authentication, Notifications & Settings**
   - **JWT Authentication** with password hashing using **bcryptjs**.
   - Topbar notification center popover with unread count, mark-all-read, and clear-all actions.
   - Profile management with preferred currency (`₹`, `$`, `€`, `£`), Dark/Light theme switcher, monthly income target, and password update.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Bundler**: Vite
- **Styling**: Tailwind CSS, Glassmorphic Fintech UI
- **Routing**: React Router DOM v6
- **Charts**: Recharts
- **Map**: Leaflet & React-Leaflet
- **Icons**: Lucide React
- **Exporting**: jsPDF & jsPDF-AutoTable

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js with TypeScript
- **Authentication**: JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`
- **Security**: Helmet, CORS, Express Rate Limit
- **Database**: SQLite3 / PostgreSQL unified relational database layer (`spendwise.db` file db with foreign keys, indexes, triggers, and demo seeder)

---

## 📁 Architecture Overview

```
Expense Tracker/
├── backend/
│   ├── src/
│   │   ├── config/             # Database connection, schemas, seeds
│   │   ├── controllers/        # Auth, Transactions, Budgets, Analytics, Recurring, Reports, Notifications, Insights
│   │   ├── middleware/         # Auth JWT verifier, error handler, rate limiter
│   │   ├── routes/             # REST API endpoints (/api/*)
│   │   └── server.ts           # Express server entry point
│   ├── spendwise.db            # SQLite relational database
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── api/                # API client with JWT header injector
    │   ├── components/         # Sidebar, Navbar, FinancialCard, TransactionModal, BudgetProgressBar, etc.
    │   ├── context/            # AuthContext, ThemeContext, ToastContext
    │   ├── pages/              # Dashboard, Transactions, Budgets, Analytics, SpendingMap, Recurring, Reports, etc.
    │   ├── types/              # TypeScript interfaces
    │   ├── App.tsx             # Protected routes & layout
    │   └── main.tsx
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.ts
```

---

## 💾 Database Schema

The backend uses a normalized relational database schema with foreign keys and indexes:

```sql
users (id, name, email, password, currency, monthly_income, profile_picture, created_at, updated_at)
categories (id, user_id, name, icon, color, description, is_default, created_at)
transactions (id, user_id, amount, type, category_id, description, date, payment_method, location, latitude, longitude, notes, created_at, updated_at)
budgets (id, user_id, category_id, monthly_limit, created_at, updated_at)
recurring_expenses (id, user_id, amount, category_id, frequency, start_date, end_date, description, payment_method, last_processed, created_at)
notifications (id, user_id, title, message, type, is_read, created_at)
```

---

## ⚡ API Endpoints

### Authentication
- `POST /api/auth/register` — Create a new account
- `POST /api/auth/login` — Sign in and get JWT token
- `GET /api/auth/me` — Get current user profile
- `PUT /api/auth/profile` — Update user profile details
- `PUT /api/auth/change-password` — Change account password

### Transactions
- `GET /api/transactions` — Query transactions with search, filter, sort, pagination
- `POST /api/transactions` — Create new transaction
- `GET /api/transactions/:id` — Get single transaction detail
- `PUT /api/transactions/:id` — Update transaction
- `DELETE /api/transactions/:id` — Delete transaction

### Budgets & Categories
- `GET /api/budgets` — Get category budgets with spending calculation and warning status
- `POST /api/budgets` — Create or update category limit
- `DELETE /api/budgets/:id` — Remove category budget limit
- `GET /api/categories` — Get default and custom categories
- `POST /api/categories` — Create custom user category

### Analytics, Insights & Reports
- `GET /api/analytics/summary` — Financial summary metrics
- `GET /api/analytics/categories` — Category spending distribution
- `GET /api/analytics/locations` — Merchant location spending summary
- `GET /api/analytics/monthly` — Monthly trend & daily spending
- `GET /api/analytics/payment-methods` — Payment instrument breakdown
- `GET /api/insights` — Dynamic AI financial insights
- `GET /api/reports/monthly` — Comprehensive monthly financial statement report

### Recurring Expenses & Notifications
- `GET /api/recurring-expenses` — Get subscription items and auto-trigger due executions
- `POST /api/recurring-expenses` — Register recurring expense
- `DELETE /api/recurring-expenses/:id` — Remove recurring subscription
- `GET /api/notifications` — Get user notifications feed
- `PUT /api/notifications/all/read` — Mark notifications read
- `DELETE /api/notifications/clear` — Clear notifications history

---

## 🚀 Quick Setup Instructions

### Prerequisites
- Node.js (v18+) & npm

### 1. Clone & Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Start Servers
```bash
# Start backend Express API server (Port 5000)
cd backend
npm run dev

# In a new terminal, start frontend Vite app (Port 3000)
cd frontend
npm run dev
```

### 3. Access Application
Open `http://localhost:3000` in your web browser.

**Demo Credentials**:
- **Email**: `demo@spendwise.com`
- **Password**: `password123`

---

## 🔮 Future Improvements
- Multi-currency automatic live conversion rates.
- Bank statement CSV parsing and auto-categorization.
- Multi-user shared household wallets.
