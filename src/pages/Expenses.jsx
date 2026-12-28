import { useState, useMemo } from 'react';
import { Plus, TrendingDown, Calendar, Tag } from 'lucide-react';
import DashboardCard from '../components/DashboardCard';
import TransactionTable from '../components/TransactionTable';
import TransactionModal from '../components/TransactionModal';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatCurrency';
import { EXPENSE_CATEGORIES } from '../utils/calculations';

export default function Expenses() {
  const { settings } = useAuth();
  const { expenseList, addTransaction, editTransaction, removeTransaction } = useFinance();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filteredExpenses = useMemo(() => {
    if (categoryFilter === 'All') return expenseList;
    return expenseList.filter((tx) => tx.category === categoryFilter);
  }, [expenseList, categoryFilter]);

  const totalExpenses = useMemo(
    () => expenseList.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0),
    [expenseList]
  );

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const thisMonthExpenses = useMemo(
    () =>
      expenseList
        .filter((tx) => tx.date && tx.date.startsWith(currentMonthKey))
        .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0),
    [expenseList, currentMonthKey]
  );

  const topCategory = useMemo(() => {
    const totals = {};
    expenseList.forEach((tx) => {
      totals[tx.category] = (totals[tx.category] || 0) + (Number(tx.amount) || 0);
    });
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0] || '—';
  }, [expenseList]);

  const handleSave = (payload) => {
    if (editingTx) {
      editTransaction(editingTx.id, { ...payload, type: 'expense' });
    } else {
      addTransaction({ ...payload, type: 'expense' });
    }
    setEditingTx(null);
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <DashboardCard
          title="Total Expenses"
          value={formatCurrency(totalExpenses, settings.currency)}
          subtitle="All-time recorded spending"
          icon={TrendingDown}
          color="red"
        />
        <DashboardCard
          title="This Month"
          value={formatCurrency(thisMonthExpenses, settings.currency)}
          subtitle="Current month spending"
          icon={Calendar}
          color="blue"
        />
        <DashboardCard
          title="Top Category"
          value={topCategory}
          subtitle={`${expenseList.length} expense records`}
          icon={Tag}
          color="purple"
        />
      </div>

      {/* Filter & Add Bar */}
      <div className="card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...EXPENSE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                categoryFilter === cat
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            setEditingTx(null);
            setModalOpen(true);
          }}
          className="btn-primary shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      {/* Expenses Table */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-700/70 flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
            Expense History ({filteredExpenses.length})
          </h3>
        </div>
        <TransactionTable
          transactions={filteredExpenses}
          onEdit={(tx) => {
            setEditingTx(tx);
            setModalOpen(true);
          }}
          onDelete={(id) => {
            if (window.confirm('Delete this expense record?')) {
              removeTransaction(id);
            }
          }}
          emptyMessage="No expenses found for this category. Click 'Add Expense' to log your spending."
        />
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        defaultType="expense"
        editingTransaction={editingTx}
        onSave={handleSave}
      />
    </div>
  );
}
