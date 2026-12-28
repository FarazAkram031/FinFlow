import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import TransactionModal from '../components/TransactionModal';
import { useFinance } from '../context/FinanceContext';

const PAGE_META = {
  '/dashboard': {
    title: 'Dashboard',
    subtitle: 'Overview of your income, expenses, budgets, and savings',
  },
  '/income': {
    title: 'Income Management',
    subtitle: 'Track and manage all your earnings and revenue streams',
  },
  '/expenses': {
    title: 'Expense Management',
    subtitle: 'Record daily spending and categorize your expenses',
  },
  '/budgets': {
    title: 'Budget Management',
    subtitle: 'Set monthly category limits and monitor utilization',
  },
  '/savings': {
    title: 'Savings Goals',
    subtitle: 'Plan financial milestones and track your progress',
  },
  '/reports': {
    title: 'Reports & Analytics',
    subtitle: 'Detailed monthly and yearly insights with CSV export',
  },
  '/transactions': {
    title: 'Transaction History',
    subtitle: 'Search, filter, sort, and manage every record',
  },
  '/profile': {
    title: 'Profile & Settings',
    subtitle: 'Manage your account, appearance, and local data',
  },
};

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const location = useLocation();
  const { addTransaction } = useFinance();

  const meta = PAGE_META[location.pathname] || {
    title: 'FinFlow',
    subtitle: 'Smart Finance Management System',
  };

  const defaultType = location.pathname === '/income' ? 'income' : 'expense';

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0F172A]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
          onQuickAdd={() => setQuickModalOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <TransactionModal
        isOpen={quickModalOpen}
        onClose={() => setQuickModalOpen(false)}
        defaultType={defaultType}
        onSave={addTransaction}
      />
    </div>
  );
}
