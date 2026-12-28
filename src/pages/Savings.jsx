import { useState } from 'react';
import { Plus, PiggyBank, Target, Trophy, X } from 'lucide-react';
import SavingsCard from '../components/SavingsCard';
import DashboardCard from '../components/DashboardCard';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatCurrency';

export default function Savings() {
  const { settings } = useAuth();
  const {
    savingsGoals,
    addSavingsGoal,
    editSavingsGoal,
    removeSavingsGoal,
  } = useFinance();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contributeGoal, setContributeGoal] = useState(null);
  const [contributeAmount, setContributeAmount] = useState('');

  const [form, setForm] = useState({
    name: '',
    targetAmount: '',
    savedAmount: '',
    deadline: '',
    note: '',
  });
  const [error, setError] = useState('');

  const totalSaved = savingsGoals.reduce((sum, g) => sum + (Number(g.savedAmount) || 0), 0);
  const totalTarget = savingsGoals.reduce((sum, g) => sum + (Number(g.targetAmount) || 0), 0);
  const completedCount = savingsGoals.filter(
    (g) => Number(g.targetAmount) > 0 && Number(g.savedAmount) >= Number(g.targetAmount)
  ).length;

  const openAdd = () => {
    setEditingGoal(null);
    setForm({ name: '', targetAmount: '', savedAmount: '0', deadline: '', note: '' });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setForm({
      name: goal.name,
      targetAmount: String(goal.targetAmount),
      savedAmount: String(goal.savedAmount),
      deadline: goal.deadline || '',
      note: goal.note || '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Goal name is required.');
      return;
    }
    const target = Number(form.targetAmount);
    const saved = Number(form.savedAmount) || 0;
    if (!Number.isFinite(target) || target <= 0) {
      setError('Target amount must be a positive number.');
      return;
    }
    if (saved < 0) {
      setError('Saved amount cannot be negative.');
      return;
    }

    if (editingGoal) {
      editSavingsGoal(editingGoal.id, {
        name: form.name,
        targetAmount: target,
        savedAmount: saved,
        deadline: form.deadline,
        note: form.note,
      });
    } else {
      addSavingsGoal({
        name: form.name,
        targetAmount: target,
        savedAmount: saved,
        deadline: form.deadline,
        note: form.note,
      });
    }
    setModalOpen(false);
  };

  const handleContributeSubmit = (e) => {
    e.preventDefault();
    if (!contributeGoal) return;
    const nextValue = Number(contributeAmount);
    if (!Number.isFinite(nextValue) || nextValue < 0) return;
    editSavingsGoal(contributeGoal.id, { savedAmount: nextValue });
    setContributeGoal(null);
    setContributeAmount('');
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <DashboardCard
          title="Total Saved"
          value={formatCurrency(totalSaved, settings.currency)}
          subtitle={
            totalTarget > 0
              ? `${Math.min(100, Math.round((totalSaved / totalTarget) * 100))}% of overall target`
              : 'Start saving today'
          }
          icon={PiggyBank}
          color="purple"
        />
        <DashboardCard
          title="Combined Target"
          value={formatCurrency(totalTarget, settings.currency)}
          subtitle={`Across ${savingsGoals.length} active goals`}
          icon={Target}
          color="blue"
        />
        <DashboardCard
          title="Completed Goals"
          value={completedCount}
          subtitle="Milestones achieved"
          icon={Trophy}
          color="green"
        />
      </div>

      {/* Header Action */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
          Your Savings Goals ({savingsGoals.length})
        </h3>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {/* Goals Grid */}
      {savingsGoals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {savingsGoals.map((goal) => (
            <SavingsCard
              key={goal.id}
              goal={goal}
              onEdit={openEdit}
              onContribute={(g) => {
                setContributeGoal(g);
                setContributeAmount(String(g.savedAmount ?? 0));
              }}
              onDelete={(id) => {
                if (window.confirm('Delete this savings goal?')) {
                  removeSavingsGoal(id);
                }
              }}
            />
          ))}
        </div>
      ) : (
        <div className="card py-16 px-4 text-center">
          <PiggyBank className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
            No savings goals yet
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
            Create a goal for an emergency fund, laptop, tuition, or trip and track your progress.
          </p>
          <button onClick={openAdd} className="btn-primary">
            <Plus className="w-4 h-4" />
            Create First Goal
          </button>
        </div>
      )}

      {/* Add/Edit Goal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">
                {editingGoal ? 'Edit Savings Goal' : 'New Savings Goal'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 text-sm text-[#DC2626] dark:text-red-400">
                  {error}
                </div>
              )}

              <div>
                <label className="label-text">Goal Name *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Emergency Fund"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Target Amount *</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className="input-field"
                    placeholder="50000"
                    value={form.targetAmount}
                    onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Saved So Far</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-field"
                    placeholder="0"
                    value={form.savedAmount}
                    onChange={(e) => setForm({ ...form, savedAmount: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Target Date (Optional)</label>
                <input
                  type="date"
                  className="input-field"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                />
              </div>

              <div>
                <label className="label-text">Note (Optional)</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Short motivation or purpose"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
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
                  {editingGoal ? 'Save Changes' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Update Saved Amount Modal */}
      {contributeGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                Update Saved Amount
              </h3>
              <button
                onClick={() => setContributeGoal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleContributeSubmit} className="p-6 space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Goal: <strong>{contributeGoal.name}</strong> (Target:{' '}
                {formatCurrency(contributeGoal.targetAmount, settings.currency)})
              </p>
              <div>
                <label className="label-text">New Saved Amount</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input-field"
                  value={contributeAmount}
                  onChange={(e) => setContributeAmount(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setContributeGoal(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
