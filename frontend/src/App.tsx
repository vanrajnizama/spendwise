import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { TransactionModal } from './components/TransactionModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { apiRequest } from './api/client';
import { Category, Transaction } from './types';

// Pages
import { Dashboard } from './pages/Dashboard';
import { Transactions } from './pages/Transactions';
import { Budgets } from './pages/Budgets';
import { Analytics } from './pages/Analytics';
import { SpendingMap } from './pages/SpendingMap';
import { RecurringExpenses } from './pages/RecurringExpenses';
import { Categories } from './pages/Categories';
import { MonthlyReport } from './pages/MonthlyReport';
import { NotificationsPage } from './pages/NotificationsPage';
import { Profile } from './pages/Profile';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400 font-semibold text-sm">
        Authenticating session...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const MainLayout: React.FC = () => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await apiRequest<{ success: boolean; categories: Category[] }>('/categories');
      if (res.success) {
        setCategories(res.categories);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await apiRequest<{ success: boolean; unreadCount: number }>('/notifications');
      if (res.success) {
        setUnreadNotifications(res.unreadCount);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCategories();
      fetchUnreadCount();
    }
  }, [user]);

  // Keyboard shortcut listener for ⌘K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSaveTransaction = async (data: Partial<Transaction>) => {
    await apiRequest('/transactions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    // Refresh page data by reloading or event trigger
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900">
      {/* Sidebar */}
      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        unreadNotifications={unreadNotifications}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Navbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenSearchModal={() => setIsSearchModalOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard onOpenAddModal={() => setIsAddModalOpen(true)} />} />
            <Route
              path="/transactions"
              element={
                <Transactions
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                  categories={categories}
                />
              }
            />
            <Route path="/budgets" element={<Budgets categories={categories} />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/spending-map" element={<SpendingMap />} />
            <Route path="/recurring" element={<RecurringExpenses categories={categories} />} />
            <Route
              path="/categories"
              element={<Categories categories={categories} onRefresh={fetchCategories} />}
            />
            <Route path="/reports" element={<MonthlyReport />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Modals */}
      <TransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveTransaction}
        categories={categories}
      />

      <GlobalSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            />
          </Routes>
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
