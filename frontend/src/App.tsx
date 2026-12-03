import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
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
import { RecurringExpenses } from './pages/RecurringExpenses';
import { Profile } from './pages/Profile';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#07090e] flex flex-col items-center justify-center gap-3 text-slate-400 font-medium text-xs">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <span>Loading SpendWise workspace...</span>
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
  const [refreshKey, setRefreshKey] = useState(0);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await apiRequest<{ success: boolean; categories: Category[] }>('/categories');
      if (res.success) {
        setCategories(res.categories);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchCategories();
    }
  }, [user, fetchCategories]);

  // Keyboard shortcut listener for ⌘K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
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
    triggerRefresh();
  };

  return (
    <div className="min-h-screen flex bg-[#f4f6fa] dark:bg-[#07090e] app-mesh-bg">
      {/* Sidebar */}
      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onOpenAddModal={() => setIsAddModalOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Navbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenSearchModal={() => setIsSearchModalOpen(true)}
          refreshKey={refreshKey}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1380px] w-full mx-auto">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                  refreshKey={refreshKey}
                />
              }
            />
            <Route
              path="/transactions"
              element={
                <Transactions
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                  categories={categories}
                  refreshKey={refreshKey}
                  onMutated={triggerRefresh}
                />
              }
            />
            <Route
              path="/budgets"
              element={
                <Budgets
                  categories={categories}
                  onRefreshCategories={fetchCategories}
                  refreshKey={refreshKey}
                />
              }
            />
            <Route path="/analytics" element={<Analytics refreshKey={refreshKey} />} />
            <Route
              path="/recurring"
              element={<RecurringExpenses categories={categories} onMutated={triggerRefresh} />}
            />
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
