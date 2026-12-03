import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { initDb } from './config/database';

import authRoutes from './routes/authRoutes';
import transactionRoutes from './routes/transactionRoutes';
import categoryRoutes from './routes/categoryRoutes';
import budgetRoutes from './routes/budgetRoutes';
import recurringRoutes from './routes/recurringRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import insightsRoutes from './routes/insightsRoutes';
import notificationRoutes from './routes/notificationRoutes';
import reportRoutes from './routes/reportRoutes';
import accountRoutes from './routes/accountRoutes';
import savingsGoalRoutes from './routes/savingsGoalRoutes';
import sharedExpenseRoutes from './routes/sharedExpenseRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Middleware
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Rate Limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per window
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// API Route Mounts
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/recurring-expenses', recurringRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/savings-goals', savingsGoalRoutes);
app.use('/api/shared-expenses', sharedExpenseRoutes);

// Base Health Endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'SpendWise API', timestamp: new Date().toISOString() });
});

// Global Error Middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Start Server after Database Init
initDb()
  .then(() => {
    console.log('✅ SpendWise SQLite Relational Database Initialized');
    app.listen(PORT, () => {
      console.log(`🚀 SpendWise Express Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to initialize Database:', err);
  });
