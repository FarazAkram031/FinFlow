import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import {
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
} from '../utils/calculations';

export default function TransactionModal({
  isOpen,
  onClose,
  onSave,
  defaultType = 'expense',
  editingTransaction = null,
}) {
  const [form, setForm] = useState({
    type: defaultType,
    title: '',
    amount: '',
    category: defaultType === 'income' ? 'Salary' : 'Food',
    date: new Date().toISOString().slice(0, 10),
    paymentMethod: 'UPI',
    description: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTransaction) {
      setForm({
        type: editingTransaction.type || 'expense',
        title: editingTransaction.title || '',
        amount: String(editingTransaction.amount ?? ''),
        category: editingTransaction.category || 'Other',
        date: editingTransaction.date || new Date().toISOString().slice(0, 10),
        paymentMethod: editingTransaction.paymentMethod || 'UPI',
        description: editingTransaction.description || '',
      });
    } else {
      setForm({
        type: defaultType,
        title: '',
        amount: '',
        category: defaultType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
        date: new Date().toISOString().slice(0, 10),
        paymentMethod: 'UPI',
        description: '',
      });
    }
    setError('');
  }, [isOpen, editingTransaction, defaultType]);

  if (!isOpen) return null;

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    const nextCategories = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: nextCategories.includes(prev.category) ? prev.category : nextCategories[0],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Please enter a title.');
      return;
    }
    const amt = Number(form.amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (!form.date) {
      setError('Please select a date.');
      return;
    }
    onSave({
      ...form,
      amount: amt,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">
              {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Record your {form.type === 'income' ? 'income source' : 'expense details'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-sm text-[#DC2626] dark:text-red-400">
              {error}
            </div>
          )}

          {/* Type Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                form.type === 'income'
                  ? 'bg-[#16A34A] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Income
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                form.type === 'expense'
                  ? 'bg-[#DC2626] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Expense
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label-text">Title *</label>
              <input
                type="text"
                className="input-field"
                placeholder={form.type === 'income' ? 'e.g., Monthly Salary' : 'e.g., Grocery Shopping'}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div>
              <label className="label-text">Amount *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-field"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>

            <div>
              <label className="label-text">Date *</label>
              <input
                type="date"
                className="input-field"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>

            <div>
              <label className="label-text">Category</label>
              <select
                className="input-field"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Payment Method</label>
              <select
                className="input-field"
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="label-text">Description (Optional)</label>
              <textarea
                rows="2"
                className="input-field resize-none"
                placeholder="Add any extra notes..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingTransaction ? 'Save Changes' : `Add ${form.type === 'income' ? 'Income' : 'Expense'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
