import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';
import bcrypt from 'bcryptjs';

let dbInstance: Database | null = null;

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;

  const dbPath = path.resolve(__dirname, '../../spendwise.db');
  dbInstance = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  // Enable foreign keys
  await dbInstance.run('PRAGMA foreign_keys = ON');

  return dbInstance;
}

export async function initDb(): Promise<void> {
  const db = await getDb();

  // Create Users table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      currency TEXT DEFAULT '₹',
      monthly_income REAL DEFAULT 0,
      profile_picture TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT NOT NULL,
      icon TEXT DEFAULT 'Tag',
      color TEXT DEFAULT '#10b981',
      description TEXT,
      is_default INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      type TEXT CHECK(type IN ('income', 'expense')) NOT NULL,
      category_id INTEGER NOT NULL,
      description TEXT NOT NULL,
      date TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      location TEXT,
      latitude REAL,
      longitude REAL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      monthly_limit REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
      UNIQUE(user_id, category_id)
    );

    CREATE TABLE IF NOT EXISTS recurring_expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      frequency TEXT CHECK(frequency IN ('daily', 'weekly', 'monthly', 'yearly')) NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT,
      description TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      last_processed TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT CHECK(type IN ('budget', 'recurring', 'unusual', 'monthly', 'system')) NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      type TEXT CHECK(type IN ('bank', 'wallet', 'cash', 'credit')) NOT NULL DEFAULT 'bank',
      institution TEXT,
      balance REAL NOT NULL DEFAULT 0,
      last_four TEXT,
      color TEXT DEFAULT '#16A878',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS savings_goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      target_amount REAL NOT NULL,
      current_amount REAL NOT NULL DEFAULT 0,
      target_date TEXT,
      category TEXT DEFAULT 'General',
      color TEXT DEFAULT '#16A878',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS goal_contributions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      goal_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      note TEXT,
      date TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (goal_id) REFERENCES savings_goals(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS shared_expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      total_amount REAL NOT NULL,
      your_share REAL NOT NULL,
      participant_name TEXT NOT NULL,
      paid_by TEXT CHECK(paid_by IN ('you', 'participant')) NOT NULL DEFAULT 'you',
      status TEXT CHECK(status IN ('pending', 'settled')) NOT NULL DEFAULT 'pending',
      date TEXT NOT NULL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);
    CREATE INDEX IF NOT EXISTS idx_budgets_user ON budgets(user_id);
    CREATE INDEX IF NOT EXISTS idx_recurring_user ON recurring_expenses(user_id);
    CREATE INDEX IF NOT EXISTS idx_accounts_user ON accounts(user_id);
    CREATE INDEX IF NOT EXISTS idx_goals_user ON savings_goals(user_id);
    CREATE INDEX IF NOT EXISTS idx_shared_user ON shared_expenses(user_id);
  `);

  await seedDefaultData(db);
  await seedExtendedDemoData(db);
}

async function seedDefaultData(db: Database) {
  // Check if default user exists
  const existingUser = await db.get('SELECT * FROM users WHERE email = ?', ['demo@spendwise.com']);
  
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    const result = await db.run(
      `INSERT INTO users (name, email, password, currency, monthly_income) VALUES (?, ?, ?, ?, ?)`,
      ['Vanraj Sharma', 'demo@spendwise.com', hashedPassword, '₹', 95000]
    );

    const userId = result.lastID;

    // Default categories
    const categories = [
      { name: 'Food & Dining', icon: 'Utensils', color: '#f59e0b', description: 'Restaurants, cafes, food delivery', is_default: 1 },
      { name: 'Groceries', icon: 'ShoppingCart', color: '#10b981', description: 'Supermarket and daily grocery items', is_default: 1 },
      { name: 'Travel & Transport', icon: 'Car', color: '#3b82f6', description: 'Fuel, cabs, public transit, flights', is_default: 1 },
      { name: 'Shopping', icon: 'ShoppingBag', color: '#ec4899', description: 'Clothing, electronics, personal items', is_default: 1 },
      { name: 'Entertainment', icon: 'Film', color: '#8b5cf6', description: 'Movies, concerts, gaming', is_default: 1 },
      { name: 'Bills & Utilities', icon: 'Zap', color: '#ef4444', description: 'Electricity, water, gas, broadband', is_default: 1 },
      { name: 'Rent', icon: 'Home', color: '#6366f1', description: 'House rent & maintenance', is_default: 1 },
      { name: 'Subscriptions', icon: 'Tv', color: '#06b6d4', description: 'Netflix, Spotify, SaaS tools', is_default: 1 },
      { name: 'Health & Fitness', icon: 'HeartPulse', color: '#14b8a6', description: 'Pharmacy, doctors, gym membership', is_default: 1 },
      { name: 'Education', icon: 'GraduationCap', color: '#f97316', description: 'Books, courses, tuition', is_default: 1 },
      { name: 'Salary', icon: 'Wallet', color: '#22c55e', description: 'Monthly primary employment income', is_default: 1 },
      { name: 'Freelance & Business', icon: 'Briefcase', color: '#84cc16', description: 'Side hustle and contract revenue', is_default: 1 },
      { name: 'Others', icon: 'CircleEllipsis', color: '#64748b', description: 'Miscellaneous expenses', is_default: 1 },
    ];

    const categoryMap: { [key: string]: number } = {};

    for (const cat of categories) {
      const catRes = await db.run(
        `INSERT INTO categories (user_id, name, icon, color, description, is_default) VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, cat.name, cat.icon, cat.color, cat.description, cat.is_default]
      );
      categoryMap[cat.name] = catRes.lastID!;
    }

    // Sample Budgets
    await db.run(`INSERT INTO budgets (user_id, category_id, monthly_limit) VALUES (?, ?, ?)`, [userId, categoryMap['Food & Dining'], 12000]);
    await db.run(`INSERT INTO budgets (user_id, category_id, monthly_limit) VALUES (?, ?, ?)`, [userId, categoryMap['Groceries'], 10000]);
    await db.run(`INSERT INTO budgets (user_id, category_id, monthly_limit) VALUES (?, ?, ?)`, [userId, categoryMap['Travel & Transport'], 6000]);
    await db.run(`INSERT INTO budgets (user_id, category_id, monthly_limit) VALUES (?, ?, ?)`, [userId, categoryMap['Shopping'], 8000]);
    await db.run(`INSERT INTO budgets (user_id, category_id, monthly_limit) VALUES (?, ?, ?)`, [userId, categoryMap['Entertainment'], 4000]);
    await db.run(`INSERT INTO budgets (user_id, category_id, monthly_limit) VALUES (?, ?, ?)`, [userId, categoryMap['Rent'], 20000]);
    await db.run(`INSERT INTO budgets (user_id, category_id, monthly_limit) VALUES (?, ?, ?)`, [userId, categoryMap['Subscriptions'], 2000]);

    // Sample Recurring Expenses
    await db.run(
      `INSERT INTO recurring_expenses (user_id, amount, category_id, frequency, start_date, description, payment_method, last_processed) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, 649, categoryMap['Subscriptions'], 'monthly', '2026-01-01', 'Netflix Premium 4K Plan', 'Credit Card', '2026-09-01']
    );
    await db.run(
      `INSERT INTO recurring_expenses (user_id, amount, category_id, frequency, start_date, description, payment_method, last_processed) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, 20000, categoryMap['Rent'], 'monthly', '2026-01-01', 'Apartment Rent Ahmedabad', 'Net Banking', '2026-09-01']
    );
    await db.run(
      `INSERT INTO recurring_expenses (user_id, amount, category_id, frequency, start_date, description, payment_method, last_processed) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, 999, categoryMap['Bills & Utilities'], 'monthly', '2026-01-01', 'JioFiber 300Mbps Internet', 'UPI', '2026-09-01']
    );

    // Sample Transactions (Current month: Sept 2026)
    const sampleTransactions = [
      { amount: 95000, type: 'income', category: 'Salary', desc: 'Monthly Salary Credit', date: '2026-09-01', pay: 'Net Banking', loc: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { amount: 15000, type: 'income', category: 'Freelance & Business', desc: 'UI/UX Design Contract Work', date: '2026-09-05', pay: 'UPI', loc: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { amount: 20000, type: 'expense', category: 'Rent', desc: 'September Rent Payment', date: '2026-09-01', pay: 'Net Banking', loc: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { amount: 850, type: 'expense', category: 'Food & Dining', desc: 'Dinner with friends at Havmor', date: '2026-09-09', pay: 'UPI', loc: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { amount: 420, type: 'expense', category: 'Food & Dining', desc: 'Starbucks Coffee & Snacks', date: '2026-09-08', pay: 'UPI', loc: 'Ahmedabad', lat: 23.0300, lng: 72.5800 },
      { amount: 3200, type: 'expense', category: 'Groceries', desc: 'Monthly Grocery Shopping at D-Mart', date: '2026-09-03', pay: 'Credit Card', loc: 'Ahmedabad', lat: 23.0150, lng: 72.5500 },
      { amount: 1500, type: 'expense', category: 'Groceries', desc: 'Vegetables & Fruits Market', date: '2026-09-07', pay: 'UPI', loc: 'Vadodara', lat: 22.3072, lng: 73.1812 },
      { amount: 2400, type: 'expense', category: 'Travel & Transport', desc: 'Fuel Petrol Tank Full', date: '2026-09-04', pay: 'Credit Card', loc: 'Ahmedabad', lat: 23.0400, lng: 72.5600 },
      { amount: 850, type: 'expense', category: 'Travel & Transport', desc: 'Highway Toll & Cab to Vadodara', date: '2026-09-07', pay: 'Fastag / Wallet', loc: 'Vadodara', lat: 22.3072, lng: 73.1812 },
      { amount: 4500, type: 'expense', category: 'Shopping', desc: 'Zara Autumn Jacket & Shirts', date: '2026-09-06', pay: 'Credit Card', loc: 'Ahmedabad', lat: 23.0250, lng: 72.5400 },
      { amount: 649, type: 'expense', category: 'Subscriptions', desc: 'Netflix Subscription', date: '2026-09-01', pay: 'Credit Card', loc: 'Online', lat: 23.0225, lng: 72.5714 },
      { amount: 999, type: 'expense', category: 'Bills & Utilities', desc: 'JioFiber Broadband Bill', date: '2026-09-02', pay: 'UPI', loc: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { amount: 1850, type: 'expense', category: 'Bills & Utilities', desc: 'Torrent Power Electricity Bill', date: '2026-09-04', pay: 'UPI', loc: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { amount: 1200, type: 'expense', category: 'Entertainment', desc: 'PVR IMAX Movie Tickets & Popcorn', date: '2026-09-07', pay: 'UPI', loc: 'Ahmedabad', lat: 23.0350, lng: 72.5200 },
      { amount: 2800, type: 'expense', category: 'Health & Fitness', desc: 'Cult.fit Gym Monthly Pass', date: '2026-09-02', pay: 'Debit Card', loc: 'Ahmedabad', lat: 23.0200, lng: 72.5600 },
      { amount: 1450, type: 'expense', category: 'Food & Dining', desc: 'Barbeque Nation Buffet Dinner', date: '2026-09-06', pay: 'Credit Card', loc: 'Mumbai', lat: 19.0760, lng: 72.8777 },
      { amount: 3500, type: 'expense', category: 'Shopping', desc: 'Bose Bluetooth Earbuds', date: '2026-09-05', pay: 'Credit Card', loc: 'Mumbai', lat: 19.0760, lng: 72.8777 },
      { amount: 650, type: 'expense', category: 'Food & Dining', desc: 'Swiggy Gourmet Pizza Order', date: '2026-09-08', pay: 'UPI', loc: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
    ];

    for (const t of sampleTransactions) {
      await db.run(
        `INSERT INTO transactions (user_id, amount, type, category_id, description, date, payment_method, location, latitude, longitude)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, t.amount, t.type, categoryMap[t.category], t.desc, t.date, t.pay, t.loc, t.lat, t.lng]
      );
    }

    // Sample Notifications
    await db.run(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`,
      [userId, 'Budget Alert: Food & Dining', 'You have used 72% of your monthly food budget.', 'budget']
    );
    await db.run(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`,
      [userId, 'Recurring Payment Executed', 'Netflix Premium ₹649 has been recorded for September.', 'recurring']
    );
    await db.run(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`,
      [userId, 'Welcome to SpendWise!', 'Explore your financial insights, category budgets, and analytics.', 'system']
    );
  }
}

async function seedExtendedDemoData(db: Database) {
  const demoUser = await db.get('SELECT id FROM users WHERE email = ?', ['demo@spendwise.com']);
  if (!demoUser) return;

  const userId = demoUser.id;

  const accountCount = await db.get('SELECT COUNT(*) as c FROM accounts WHERE user_id = ?', [userId]);
  if ((accountCount?.c || 0) === 0) {
    await db.run(
      `INSERT INTO accounts (user_id, name, type, institution, balance, last_four, color) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, 'HDFC Primary Savings', 'bank', 'HDFC Bank', 84500, '4821', '#16A878']
    );
    await db.run(
      `INSERT INTO accounts (user_id, name, type, institution, balance, last_four, color) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, 'ICICI Wealth Checking', 'bank', 'ICICI Bank', 28400, '9104', '#064E3B']
    );
    await db.run(
      `INSERT INTO accounts (user_id, name, type, institution, balance, last_four, color) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, 'UPI & Cash Wallet', 'wallet', 'Digital / Cash', 11600, null, '#0EA5E9']
    );
  }

  const goalCount = await db.get('SELECT COUNT(*) as c FROM savings_goals WHERE user_id = ?', [userId]);
  if ((goalCount?.c || 0) === 0) {
    const g1 = await db.run(
      `INSERT INTO savings_goals (user_id, title, target_amount, current_amount, target_date, category, color) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, 'Emergency Reserve Fund', 150000, 95000, '2027-06-30', 'Safety Net', '#16A878']
    );
    await db.run(
      `INSERT INTO goal_contributions (goal_id, user_id, amount, note, date) VALUES (?, ?, ?, ?, ?)`,
      [g1.lastID, userId, 50000, 'Initial reserve allocation', '2026-09-01']
    );
    await db.run(
      `INSERT INTO goal_contributions (goal_id, user_id, amount, note, date) VALUES (?, ?, ?, ?, ?)`,
      [g1.lastID, userId, 45000, 'Monthly bonus transfer', '2026-11-05']
    );

    const g2 = await db.run(
      `INSERT INTO savings_goals (user_id, title, target_amount, current_amount, target_date, category, color) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, 'MacBook Pro Upgrade', 180000, 72000, '2027-03-15', 'Equipment', '#0EA5E9']
    );
    await db.run(
      `INSERT INTO goal_contributions (goal_id, user_id, amount, note, date) VALUES (?, ?, ?, ?, ?)`,
      [g2.lastID, userId, 72000, 'Freelance milestone savings', '2026-10-12']
    );
  }

  const sharedCount = await db.get('SELECT COUNT(*) as c FROM shared_expenses WHERE user_id = ?', [userId]);
  if ((sharedCount?.c || 0) === 0) {
    await db.run(
      `INSERT INTO shared_expenses (user_id, title, total_amount, your_share, participant_name, paid_by, status, date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, 'Weekend Dinner at Havmor', 2400, 1200, 'Aarav Patel', 'you', 'pending', '2026-12-01', 'Split 50/50']
    );
    await db.run(
      `INSERT INTO shared_expenses (user_id, title, total_amount, your_share, participant_name, paid_by, status, date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, 'Fiber Internet & Utilities', 1800, 900, 'Rohan Mehta', 'participant', 'settled', '2026-11-28', 'Settled via UPI']
    );
  }
}
