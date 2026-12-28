import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  STORAGE_KEYS,
  getData,
  saveData,
  updateData,
  deleteData,
  generateId,
  clearUserFinancialData,
} from '../services/storage';
import { useAuth } from './AuthContext';
import {
  calculateSummary,
  getCategoryBreakdown,
  getMonthlySeries,
  getBudgetUtilization,
} from '../utils/calculations';
import { getCurrentMonthKey } from '../utils/formatCurrency';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id || null;

  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [savingsGoals, setSavingsGoals] = useState([]);

  const refreshData = useCallback(() => {
    if (!userId) {
      setTransactions([]);
      setBudgets([]);
      setSavingsGoals([]);
      return;
    }

    const allTx = getData(STORAGE_KEYS.TRANSACTIONS, []);
    const allBudgets = getData(STORAGE_KEYS.BUDGETS, []);
    const allGoals = getData(STORAGE_KEYS.SAVINGS_GOALS, []);

    setTransactions(
      allTx
        .filter((item) => item && item.userId === userId)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
    );
    setBudgets(allBudgets.filter((item) => item && item.userId === userId));
    setSavingsGoals(allGoals.filter((item) => item && item.userId === userId));
  }, [userId]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // --- Transactions CRUD ---
  const addTransaction = useCallback(
    (payload) => {
      if (!userId) return null;
      const newRecord = {
        id: generateId('tx'),
        userId,
        type: payload.type, // 'income' | 'expense'
        title: payload.title.trim(),
        amount: Number(payload.amount),
        category: payload.category,
        date: payload.date,
        paymentMethod: payload.paymentMethod || 'UPI',
        description: (payload.description || '').trim(),
        createdAt: new Date().toISOString(),
      };
      const allTx = getData(STORAGE_KEYS.TRANSACTIONS, []);
      saveData(STORAGE_KEYS.TRANSACTIONS, [newRecord, ...allTx]);
      refreshData();
      return newRecord;
    },
    [userId, refreshData]
  );

  const editTransaction = useCallback(
    (id, updates) => {
      if (!userId) return;
      updateData(STORAGE_KEYS.TRANSACTIONS, id, {
        ...updates,
        title: updates.title !== undefined ? updates.title.trim() : undefined,
        amount: updates.amount !== undefined ? Number(updates.amount) : undefined,
      });
      refreshData();
    },
    [userId, refreshData]
  );

  const removeTransaction = useCallback(
    (id) => {
      if (!userId) return;
      deleteData(STORAGE_KEYS.TRANSACTIONS, id);
      refreshData();
    },
    [userId, refreshData]
  );

  // --- Budgets CRUD ---
  const addBudget = useCallback(
    (payload) => {
      if (!userId) return { success: false, error: 'Not signed in.' };
      const allBudgets = getData(STORAGE_KEYS.BUDGETS, []);
      const exists = allBudgets.find(
        (b) =>
          b &&
          b.userId === userId &&
          b.category === payload.category &&
          b.month === payload.month
      );
      if (exists) {
        updateData(STORAGE_KEYS.BUDGETS, exists.id, {
          limit: Number(payload.limit),
        });
        refreshData();
        return { success: true, updated: true };
      }

      const newBudget = {
        id: generateId('bdg'),
        userId,
        category: payload.category,
        limit: Number(payload.limit),
        month: payload.month || getCurrentMonthKey(),
        createdAt: new Date().toISOString(),
      };
      saveData(STORAGE_KEYS.BUDGETS, [...allBudgets, newBudget]);
      refreshData();
      return { success: true, budget: newBudget };
    },
    [userId, refreshData]
  );

  const editBudget = useCallback(
    (id, updates) => {
      if (!userId) return;
      updateData(STORAGE_KEYS.BUDGETS, id, {
        ...updates,
        limit: updates.limit !== undefined ? Number(updates.limit) : undefined,
      });
      refreshData();
    },
    [userId, refreshData]
  );

  const removeBudget = useCallback(
    (id) => {
      if (!userId) return;
      deleteData(STORAGE_KEYS.BUDGETS, id);
      refreshData();
    },
    [userId, refreshData]
  );

  // --- Savings Goals CRUD ---
  const addSavingsGoal = useCallback(
    (payload) => {
      if (!userId) return null;
      const newGoal = {
        id: generateId('sav'),
        userId,
        name: payload.name.trim(),
        targetAmount: Number(payload.targetAmount),
        savedAmount: Number(payload.savedAmount) || 0,
        deadline: payload.deadline || '',
        note: (payload.note || '').trim(),
        createdAt: new Date().toISOString(),
      };
      const allGoals = getData(STORAGE_KEYS.SAVINGS_GOALS, []);
      saveData(STORAGE_KEYS.SAVINGS_GOALS, [...allGoals, newGoal]);
      refreshData();
      return newGoal;
    },
    [userId, refreshData]
  );

  const editSavingsGoal = useCallback(
    (id, updates) => {
      if (!userId) return;
      updateData(STORAGE_KEYS.SAVINGS_GOALS, id, {
        ...updates,
        targetAmount:
          updates.targetAmount !== undefined ? Number(updates.targetAmount) : undefined,
        savedAmount:
          updates.savedAmount !== undefined ? Math.max(0, Number(updates.savedAmount)) : undefined,
      });
      refreshData();
    },
    [userId, refreshData]
  );

  const removeSavingsGoal = useCallback(
    (id) => {
      if (!userId) return;
      deleteData(STORAGE_KEYS.SAVINGS_GOALS, id);
      refreshData();
    },
    [userId, refreshData]
  );

  // --- Clear all financial data for current user ---
  const clearAllData = useCallback(() => {
    if (!userId) return;
    clearUserFinancialData(userId);
    refreshData();
  }, [userId, refreshData]);

  // --- Optional one-click sample data generator for college demo ---
  const loadSampleData = useCallback(() => {
    if (!userId) return;
    const now = new Date();
    const dateMonthsAgo = (monthsAgo, day) => {
      const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.min(day, 28));
      return d.toISOString().slice(0, 10);
    };
    const currentMonth = getCurrentMonthKey();

    const sampleTransactions = [
      { type: 'income', title: 'Monthly Salary', amount: 55000, category: 'Salary', date: dateMonthsAgo(0, 1), paymentMethod: 'Bank Transfer', description: 'Software Intern Stipend & Salary' },
      { type: 'income', title: 'React Freelance Project', amount: 18500, category: 'Freelancing', date: dateMonthsAgo(0, 8), paymentMethod: 'UPI', description: 'Landing page build for local client' },
      { type: 'expense', title: 'Hostel & Electricity Bill', amount: 8500, category: 'Bills', date: dateMonthsAgo(0, 3), paymentMethod: 'UPI', description: 'Monthly rent and utilities' },
      { type: 'expense', title: 'Groceries & Dining', amount: 6200, category: 'Food', date: dateMonthsAgo(0, 5), paymentMethod: 'Debit Card', description: 'Weekly groceries and canteen meals' },
      { type: 'expense', title: 'Textbooks & Online Course', amount: 4800, category: 'Education', date: dateMonthsAgo(0, 9), paymentMethod: 'Credit Card', description: 'Data Structures & Cloud certification' },
      { type: 'expense', title: 'Metro & Fuel Pass', amount: 2400, category: 'Transportation', date: dateMonthsAgo(0, 11), paymentMethod: 'UPI', description: 'Daily commute pass' },
      { type: 'expense', title: 'Headphones Purchase', amount: 3900, category: 'Shopping', date: dateMonthsAgo(0, 12), paymentMethod: 'Credit Card', description: 'Wireless study headphones' },
      { type: 'expense', title: 'Movie & Weekend Outing', amount: 1800, category: 'Entertainment', date: dateMonthsAgo(0, 14), paymentMethod: 'UPI', description: 'Weekend with friends' },
      { type: 'expense', title: 'Dental Checkup', amount: 2100, category: 'Healthcare', date: dateMonthsAgo(0, 16), paymentMethod: 'Cash', description: 'Routine clinic visit' },

      // Previous months for rich charts
      { type: 'income', title: 'Monthly Salary', amount: 52000, category: 'Salary', date: dateMonthsAgo(1, 1), paymentMethod: 'Bank Transfer', description: 'Monthly salary credit' },
      { type: 'income', title: 'Dividend Payout', amount: 3500, category: 'Investment', date: dateMonthsAgo(1, 15), paymentMethod: 'Bank Transfer', description: 'Mutual fund quarterly return' },
      { type: 'expense', title: 'Rent & Internet', amount: 8200, category: 'Bills', date: dateMonthsAgo(1, 3), paymentMethod: 'UPI', description: 'Monthly utilities' },
      { type: 'expense', title: 'Food & Cafes', amount: 5900, category: 'Food', date: dateMonthsAgo(1, 10), paymentMethod: 'UPI', description: 'Dining expenses' },
      { type: 'expense', title: 'Lab Equipment', amount: 3200, category: 'Education', date: dateMonthsAgo(1, 18), paymentMethod: 'Debit Card', description: 'Arduino kit for mini project' },
      { type: 'expense', title: 'Bus & Cab Rides', amount: 2100, category: 'Transportation', date: dateMonthsAgo(1, 20), paymentMethod: 'Wallet', description: 'College commute' },

      { type: 'income', title: 'Monthly Salary', amount: 52000, category: 'Salary', date: dateMonthsAgo(2, 1), paymentMethod: 'Bank Transfer', description: 'Monthly salary' },
      { type: 'income', title: 'UI Design Gig', amount: 12000, category: 'Freelancing', date: dateMonthsAgo(2, 12), paymentMethod: 'UPI', description: 'Figma prototype design' },
      { type: 'expense', title: 'Rent & Bills', amount: 8000, category: 'Bills', date: dateMonthsAgo(2, 4), paymentMethod: 'UPI', description: 'Monthly bills' },
      { type: 'expense', title: 'Clothing Sale', amount: 6500, category: 'Shopping', date: dateMonthsAgo(2, 15), paymentMethod: 'Credit Card', description: 'Seasonal wardrobe refresh' },
      { type: 'expense', title: 'Restaurants & Groceries', amount: 5400, category: 'Food', date: dateMonthsAgo(2, 22), paymentMethod: 'UPI', description: 'Monthly food spend' },

      { type: 'income', title: 'Monthly Salary', amount: 50000, category: 'Salary', date: dateMonthsAgo(3, 1), paymentMethod: 'Bank Transfer', description: 'Monthly salary' },
      { type: 'expense', title: 'Rent & Power', amount: 7800, category: 'Bills', date: dateMonthsAgo(3, 4), paymentMethod: 'Bank Transfer', description: 'Fixed utilities' },
      { type: 'expense', title: 'Food & Snacks', amount: 4900, category: 'Food', date: dateMonthsAgo(3, 14), paymentMethod: 'UPI', description: 'Food expenses' },
      { type: 'expense', title: 'Concert Tickets', amount: 3400, category: 'Entertainment', date: dateMonthsAgo(3, 19), paymentMethod: 'Credit Card', description: 'College fest pass' },
      { type: 'expense', title: 'Travel Home', amount: 4100, category: 'Transportation', date: dateMonthsAgo(3, 25), paymentMethod: 'Debit Card', description: 'Round trip train tickets' },
    ].map((item) => ({
      ...item,
      id: generateId('tx'),
      userId,
      createdAt: new Date().toISOString(),
    }));

    const sampleBudgets = [
      { category: 'Food', limit: 5500, month: currentMonth }, // intentionally exceeded to demo alert
      { category: 'Bills', limit: 10000, month: currentMonth },
      { category: 'Education', limit: 6000, month: currentMonth },
      { category: 'Shopping', limit: 5000, month: currentMonth },
      { category: 'Transportation', limit: 3500, month: currentMonth },
      { category: 'Entertainment', limit: 3000, month: currentMonth },
    ].map((item) => ({
      ...item,
      id: generateId('bdg'),
      userId,
      createdAt: new Date().toISOString(),
    }));

    const sampleGoals = [
      { name: 'Emergency Fund', targetAmount: 100000, savedAmount: 65000, deadline: dateMonthsAgo(-6, 15), note: '6 months of living expenses' },
      { name: 'New MacBook / Laptop', targetAmount: 85000, savedAmount: 52000, deadline: dateMonthsAgo(-4, 1), note: 'For final year engineering project' },
      { name: 'Goa Graduation Trip', targetAmount: 25000, savedAmount: 25000, deadline: dateMonthsAgo(-2, 20), note: 'Completed trip savings!' },
    ].map((item) => ({
      ...item,
      id: generateId('sav'),
      userId,
      createdAt: new Date().toISOString(),
    }));

    const existingTx = getData(STORAGE_KEYS.TRANSACTIONS, []);
    const existingBudgets = getData(STORAGE_KEYS.BUDGETS, []);
    const existingGoals = getData(STORAGE_KEYS.SAVINGS_GOALS, []);

    saveData(STORAGE_KEYS.TRANSACTIONS, [...sampleTransactions, ...existingTx]);
    saveData(STORAGE_KEYS.BUDGETS, [...sampleBudgets, ...existingBudgets]);
    saveData(STORAGE_KEYS.SAVINGS_GOALS, [...sampleGoals, ...existingGoals]);

    refreshData();
  }, [userId, refreshData]);

  // Derived dynamic metrics
  const incomeList = useMemo(
    () => transactions.filter((tx) => tx.type === 'income'),
    [transactions]
  );
  const expenseList = useMemo(
    () => transactions.filter((tx) => tx.type === 'expense'),
    [transactions]
  );
  const summary = useMemo(
    () => calculateSummary(transactions, savingsGoals),
    [transactions, savingsGoals]
  );
  const expenseByCategory = useMemo(
    () => getCategoryBreakdown(transactions, 'expense'),
    [transactions]
  );
  const incomeByCategory = useMemo(
    () => getCategoryBreakdown(transactions, 'income'),
    [transactions]
  );
  const monthlySeries = useMemo(
    () => getMonthlySeries(transactions, 6),
    [transactions]
  );
  const budgetUtilization = useMemo(
    () => getBudgetUtilization(budgets, transactions),
    [budgets, transactions]
  );

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        incomeList,
        expenseList,
        budgets,
        savingsGoals,
        summary,
        expenseByCategory,
        incomeByCategory,
        monthlySeries,
        budgetUtilization,
        addTransaction,
        editTransaction,
        removeTransaction,
        addBudget,
        editBudget,
        removeBudget,
        addSavingsGoal,
        editSavingsGoal,
        removeSavingsGoal,
        clearAllData,
        loadSampleData,
        refreshData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return ctx;
}
