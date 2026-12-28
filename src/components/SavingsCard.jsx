import { CheckCircle2, PlusCircle, Pencil, Trash2, Calendar } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatCurrency';
import { useAuth } from '../context/AuthContext';

export default function SavingsCard({ goal, onContribute, onEdit, onDelete }) {
  const { settings } = useAuth();
  const target = Number(goal.targetAmount) || 0;
  const saved = Number(goal.savedAmount) || 0;
  const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
  const isCompleted = target > 0 && saved >= target;
  const remaining = Math.max(0, target - saved);

  return (
    <div className="card p-5 flex flex-col justify-between hover:shadow-md transition-all">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-lg font-bold text-[#0F172A] dark:text-white truncate">
                {goal.name}
              </h4>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-[#16A34A] dark:text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" />
                  Completed
                </span>
              )}
            </div>
            {goal.note && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {goal.note}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onEdit && (
              <button
                onClick={() => onEdit(goal)}
                className="p-2 rounded-lg text-slate-400 hover:text-[#2563EB] hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
                aria-label="Edit goal"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(goal.id)}
                className="p-2 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                aria-label="Delete goal"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Progress figures */}
        <div className="mt-5 flex items-baseline justify-between">
          <div>
            <span className="text-2xl font-bold text-[#0F172A] dark:text-white">
              {formatCurrency(saved, settings.currency)}
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400 ml-1.5">
              / {formatCurrency(target, settings.currency)}
            </span>
          </div>
          <span
            className={`text-sm font-bold ${
              isCompleted
                ? 'text-[#16A34A] dark:text-emerald-400'
                : 'text-[#8B5CF6] dark:text-violet-400'
            }`}
          >
            {percent}%
          </span>
        </div>

        <div className="mt-2.5 w-full h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isCompleted
                ? 'bg-[#16A34A]'
                : 'bg-gradient-to-r from-[#2563EB] to-[#8B5CF6]'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            {isCompleted
              ? 'Target achieved!'
              : `${formatCurrency(remaining, settings.currency)} left to go`}
          </span>
          {goal.deadline && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(goal.deadline)}
            </span>
          )}
        </div>
      </div>

      {onContribute && (
        <button
          onClick={() => onContribute(goal)}
          className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-violet-50 hover:bg-violet-100 dark:bg-violet-500/15 dark:hover:bg-violet-500/25 text-[#8B5CF6] dark:text-violet-300 transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Update Saved Amount
        </button>
      )}
    </div>
  );
}
