import { useState, useMemo } from 'react';
import { Plus, TrendingUp, Layers, Calendar } from 'lucide-react';
import DashboardCard from '../components/DashboardCard';
import TransactionTable from '../components/TransactionTable';
import TransactionModal from '../components/TransactionModal';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatCurrency';
import { INCOME_CATEGORIES } from '../utils/calculations';

export default function Income() {
  const { settings } = useAuth();
  const { incomeList, addTransaction, editTransaction, removeTransaction } = useFinance();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filteredIncome = useMemo(() => {
    if (categoryFilter === 'All') return incomeList;
    return incomeList.filter((tx) => tx.category === categoryFilter);
  }, [incomeList, categoryFilter]);

  const totalIncome = useMemo(
    () => incomeList.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0),
    [incomeList]
  );

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const thisMonthIncome = useMemo(
    () =>
      incomeList
        .filter((tx) => tx.date && tx.date.startsWith(currentMonthKey))
        .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0),
    [incomeList, currentMonthKey]
  );

  const handleSave = (payload) => {
    if (editingTx) {
      editTransaction(editingTx.id, { ...payload, type: 'income' });
    } else {
      addTransaction({ ...payload, type: 'income' });
    }
    setEditingTx(null);
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <DashboardCard
          title="Total Income"
          value={formatCurrency(totalIncome, settings.currency)}
          subtitle="All-time recorded income"
          icon={TrendingUp}
          color="green"
        />
        <DashboardCard
          title="This Month"
          value={formatCurrency(thisMonthIncome, settings.currency)}
          subtitle="Current month earnings"
          icon={Calendar}
          color="blue"
        />
        <DashboardCard
          title="Income Entries"
          value={incomeList.length}
          subtitle="Total records stored"
          icon={Layers}
          color="purple"
        />
      </div>

      {/* Filter & Add Bar */}
      <div className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...INCOME_CATEGORIES].map((cat) => (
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
          Add Income
        </button>
      </div>

      {/* Income History Table */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-700/70 flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
            Income History ({filteredIncome.length})
          </h3>
        </div>
        <TransactionTable
          transactions={filteredIncome}
          onEdit={(tx) => {
            setEditingTx(tx);
            setModalOpen(true);
          }}
          onDelete={(id) => {
            if (window.confirm('Delete this income record?')) {
              removeTransaction(id);
            }
          }}
          emptyMessage="No income records found for this filter. Click 'Add Income' to record your earnings."
        />
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        defaultType="income"
        editingTransaction={editingTx}
        onSave={handleSave}
      />
    </div>
  );
}
