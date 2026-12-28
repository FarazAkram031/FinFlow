import { useState, useMemo } from 'react';
import { Plus, AlertTriangle, Wallet, CheckCircle2, X } from 'lucide-react';
import BudgetCard from '../components/BudgetCard';
import DashboardCard from '../components/DashboardCard';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { EXPENSE_CATEGORIES, getBudgetUtilization } from '../utils/calculations';
import { formatCurrency, getCurrentMonthKey } from '../utils/formatCurrency';

export default function Budgets() {
  const { settings } = useAuth();
  const { budgets, transactions, addBudget, editBudget, removeBudget } = useFinance();

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [form, setForm] = useState({
    category: EXPENSE_CATEGORIES[0],
    limit: '',
    month: getCurrentMonthKey(),
  });
  const [error, setError] = useState('');

  const monthBudgets = useMemo(
    () => getBudgetUtilization(budgets, transactions, selectedMonth),
    [budgets, transactions, selectedMonth]
  );

  const totalLimit = monthBudgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = monthBudgets.reduce((sum, b) => sum + b.spent, 0);
  const exceededCount = monthBudgets.filter((b) => b.isExceeded).length;

  const openAddModal = () => {
    setEditingBudget(null);
    setForm({ category: EXPENSE_CATEGORIES[0], limit: '', month: selectedMonth });
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setForm({
      category: budget.category,
      limit: String(budget.limit),
      month: budget.month,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const limitVal = Number(form.limit);
    if (!Number.isFinite(limitVal) || limitVal <= 0) {
      setError('Please enter a valid positive budget limit.');
      return;
    }

    if (editingBudget) {
      editBudget(editingBudget.id, {
        category: form.category,
        limit: limitVal,
        month: form.month,
      });
    } else {
      addBudget({
        category: form.category,
        limit: limitVal,
        month: form.month,
      });
    }
    setSelectedMonth(form.month);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* KPI Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <DashboardCard
          title="Total Budgeted"
          value={formatCurrency(totalLimit, settings.currency)}
          subtitle={`Allocated for ${selectedMonth}`}
          icon={Wallet}
          color="blue"
        />
        <DashboardCard
          title="Actual Spent"
          value={formatCurrency(totalSpent, settings.currency)}
          subtitle={
            totalLimit > 0
              ? `${Math.round((totalSpent / totalLimit) * 100)}% of monthly budget`
              : 'No budget set yet'
          }
          icon={CheckCircle2}
          color={totalSpent > totalLimit && totalLimit > 0 ? 'red' : 'green'}
        />
        <DashboardCard
          title="Budget Alerts"
          value={exceededCount}
          subtitle={
            exceededCount > 0 ? 'Categories over limit' : 'All budgets on track'
          }
          icon={AlertTriangle}
          color={exceededCount > 0 ? 'red' : 'purple'}
        />
      </div>

      {/* Controls */}
      <div className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Select Month
          </label>
          <input
            type="month"
            className="input-field w-auto py-2"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>

        <button onClick={openAddModal} className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Budget
        </button>
      </div>

      {/* Alert Banner */}
      {exceededCount > 0 && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 flex items-center gap-3 text-sm text-[#DC2626] dark:text-red-400 font-medium">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>
            Warning: You have exceeded your spending limit in {exceededCount}{' '}
            {exceededCount === 1 ? 'category' : 'categories'} for {selectedMonth}.
          </span>
        </div>
      )}

      {/* Budget Cards Grid */}
      {monthBudgets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {monthBudgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onEdit={openEditModal}
              onDelete={(id) => {
                if (window.confirm('Delete this budget?')) {
                  removeBudget(id);
                }
              }}
            />
          ))}
        </div>
      ) : (
        <div className="card py-16 px-4 text-center">
          <Wallet className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
            No budgets for {selectedMonth}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
            Set category-wise spending limits to keep your monthly finances under control.
          </p>
          <button onClick={openAddModal} className="btn-primary">
            <Plus className="w-4 h-4" />
            Set First Budget
          </button>
        </div>
      )}

      {/* Add/Edit Budget Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">
                {editingBudget ? 'Edit Monthly Budget' : 'Create Monthly Budget'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 text-sm text-[#DC2626] dark:text-red-400">
                  {error}
                </div>
              )}

              <div>
                <label className="label-text">Category</label>
                <select
                  className="input-field"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-text">Monthly Limit</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  className="input-field"
                  placeholder="e.g., 5000"
                  value={form.limit}
                  onChange={(e) => setForm({ ...form, limit: e.target.value })}
                />
              </div>

              <div>
                <label className="label-text">Month</label>
                <input
                  type="month"
                  className="input-field"
                  value={form.month}
                  onChange={(e) => setForm({ ...form, month: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingBudget ? 'Update Budget' : 'Save Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
