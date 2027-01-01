import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';
import {
  calculateSummary,
  getCategoryBreakdown,
  getMonthlySeries,
  getBudgetUtilization,
} from '../utils/calculations';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id || null;

  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [savingsGoals, setSavingsGoals] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshData = useCallback(async () => {
    if (!userId) {
      setTransactions([]);
      setBudgets([]);
      setSavingsGoals([]);
      setError('');
      return;
    }

    setDataLoading(true);
    setError('');
    try {
      const [txRes, budgetRes, goalRes] = await Promise.all([
        apiRequest('/transactions'),
        apiRequest('/budgets'),
        apiRequest('/savings'),
      ]);
      setTransactions(txRes.transactions || []);
      setBudgets(budgetRes.budgets || []);
      setSavingsGoals(goalRes.savingsGoals || []);
    } catch (err) {
      console.error('Failed to load financial data:', err.message);
      setError(err.message);
    } finally {
      setDataLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // --- Transactions CRUD ---
  const addTransaction = useCallback(
    async (payload) => {
      if (!userId) return null;
      const data = await apiRequest('/transactions', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await refreshData();
      return data.transaction;
    },
    [userId, refreshData]
  );

  const editTransaction = useCallback(
    async (id, updates) => {
      if (!userId) return;
      await apiRequest(`/transactions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      await refreshData();
    },
    [userId, refreshData]
  );

  const removeTransaction = useCallback(
    async (id) => {
      if (!userId) return;
      await apiRequest(`/transactions/${id}`, {
        method: 'DELETE',
      });
      await refreshData();
    },
    [userId, refreshData]
  );

  // --- Budgets CRUD ---
  const addBudget = useCallback(
    async (payload) => {
      if (!userId) return { success: false, error: 'Not signed in.' };
      try {
        const data = await apiRequest('/budgets', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        await refreshData();
        return { success: true, budget: data.budget };
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [userId, refreshData]
  );

  const editBudget = useCallback(
    async (id, updates) => {
      if (!userId) return;
      await apiRequest(`/budgets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      await refreshData();
    },
    [userId, refreshData]
  );

  const removeBudget = useCallback(
    async (id) => {
      if (!userId) return;
      await apiRequest(`/budgets/${id}`, {
        method: 'DELETE',
      });
      await refreshData();
    },
    [userId, refreshData]
  );

  // --- Savings Goals CRUD ---
  const addSavingsGoal = useCallback(
    async (payload) => {
      if (!userId) return null;
      const data = await apiRequest('/savings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await refreshData();
      return data.goal;
    },
    [userId, refreshData]
  );

  const editSavingsGoal = useCallback(
    async (id, updates) => {
      if (!userId) return;
      await apiRequest(`/savings/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      await refreshData();
    },
    [userId, refreshData]
  );

  const removeSavingsGoal = useCallback(
    async (id) => {
      if (!userId) return;
      await apiRequest(`/savings/${id}`, {
        method: 'DELETE',
      });
      await refreshData();
    },
    [userId, refreshData]
  );

  // --- Clear all financial data for current user ---
  const clearAllData = useCallback(async () => {
    if (!userId) return;
    await apiRequest('/data/clear', { method: 'DELETE' });
    await refreshData();
  }, [userId, refreshData]);

  // --- Optional one-click sample data generator ---
  const loadSampleData = useCallback(async () => {
    if (!userId) return;
    await apiRequest('/data/sample', { method: 'POST' });
    await refreshData();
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
        dataLoading,
        error,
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
