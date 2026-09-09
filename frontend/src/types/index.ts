export interface User {
  id: number;
  name: string;
  email: string;
  currency: string;
  monthly_income: number;
  profile_picture?: string;
  created_at?: string;
}

export interface Category {
  id: number;
  user_id?: number;
  name: string;
  icon: string;
  color: string;
  description?: string;
  is_default?: number;
}

export interface Transaction {
  id: number;
  user_id: number;
  amount: number;
  type: 'income' | 'expense';
  category_id: number;
  category_name: string;
  category_icon: string;
  category_color: string;
  description: string;
  date: string;
  payment_method: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  created_at?: string;
}

export interface Budget {
  id: number;
  user_id: number;
  category_id: number;
  category_name: string;
  category_icon: string;
  category_color: string;
  monthly_limit: number;
  spent: number;
  remaining: number;
  percentage: number;
  status: 'normal' | 'warning' | 'critical' | 'overspent';
}

export interface RecurringExpense {
  id: number;
  user_id: number;
  amount: number;
  category_id: number;
  category_name: string;
  category_icon: string;
  category_color: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  start_date: string;
  end_date?: string;
  description: string;
  payment_method: string;
  last_processed?: string;
}

export interface NotificationItem {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: 'budget' | 'recurring' | 'unusual' | 'monthly' | 'system';
  is_read: number;
  created_at: string;
}

export interface InsightItem {
  id: string;
  title: string;
  type: 'positive' | 'warning' | 'info' | 'critical';
  icon: string;
}

export interface SummaryData {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  currentMonthSpending: number;
  currentMonthIncome: number;
  savingsAmount: number;
  savingsPercentage: number;
  totalMonthlyBudget: number;
  remainingMonthlyBudget: number;
}

export interface LocationSpend {
  location: string;
  latitude: number;
  longitude: number;
  total_amount: number;
  transaction_count: number;
  categories: { name: string; amount: number }[];
}

export interface MonthlyReportData {
  month: string;
  user: User;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  avgDailySpending: number;
  daysCount: number;
  topCategories: { name: string; color: string; amount: number; count: number }[];
  topLocations: { location: string; amount: number; count: number }[];
  largestTransaction?: Transaction;
  budgetPerformanceScore: number;
  budgetBreakdown: { category: string; limit: number; spent: number; status: string }[];
}
