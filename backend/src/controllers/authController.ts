import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../config/database';
import { generateToken, AuthRequest } from '../middleware/authMiddleware';

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password, currency, monthly_income } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const db = await getDb();
    const existing = await db.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email is already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.run(
      `INSERT INTO users (name, email, password, currency, monthly_income) VALUES (?, ?, ?, ?, ?)`,
      [name, email.toLowerCase().trim(), hashedPassword, currency || '₹', monthly_income || 0]
    );

    const userId = result.lastID!;

    // Create default categories for new user
    const defaultCategories = [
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

    for (const cat of defaultCategories) {
      await db.run(
        `INSERT INTO categories (user_id, name, icon, color, description, is_default) VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, cat.name, cat.icon, cat.color, cat.description, cat.is_default]
      );
    }

    const token = generateToken({ id: userId, email: email.toLowerCase().trim() });
    const user = await db.get('SELECT id, name, email, currency, monthly_income, profile_picture FROM users WHERE id = ?', [userId]);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = generateToken({ id: user.id, email: user.email });
    delete user.password;

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    const db = await getDb();
    const user = await db.get('SELECT id, name, email, currency, monthly_income, profile_picture, created_at FROM users WHERE id = ?', [req.user!.id]);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({ success: true, user });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    const { name, currency, monthly_income, profile_picture } = req.body;
    const db = await getDb();

    await db.run(
      `UPDATE users SET name = COALESCE(?, name), currency = COALESCE(?, currency), monthly_income = COALESCE(?, monthly_income), profile_picture = COALESCE(?, profile_picture), updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [name, currency, monthly_income, profile_picture, req.user!.id]
    );

    const updatedUser = await db.get('SELECT id, name, email, currency, monthly_income, profile_picture FROM users WHERE id = ?', [req.user!.id]);

    return res.json({ success: true, message: 'Profile updated successfully', user: updatedUser });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function changePassword(req: AuthRequest, res: Response) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both current password and new password are required.' });
    }

    const db = await getDb();
    const user = await db.get('SELECT password FROM users WHERE id = ?', [req.user!.id]);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await db.run('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [hashed, req.user!.id]);

    return res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
