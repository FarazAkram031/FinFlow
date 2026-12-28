import { AlertTriangle, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency, getMonthLabel } from '../utils/formatCurrency';
import { useAuth } from '../context/AuthContext';

export default function BudgetCard({ budget, onEdit, onDelete }) {
  const { settings } = useAuth();
  const { category, limit, spent, remaining, percent, isExceeded, isWarning, month } = budget;
  const barWidth = Math.min(percent, 100);

  return (
    <div
      className={`card p-5 border-l-4 ${
        isExceeded
          ? 'border-l-[#DC2626]'
          : isWarning
          ? 'border-l-amber-500'
          : 'border-l-[#2563EB]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {getMonthLabel(month)}
          </span>
          <h4 className="text-lg font-bold text-[#0F172A] dark:text-white mt-0.5">
            {category}
          </h4>
        </div>

        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              onClick={() => onEdit(budget)}
              className="p-2 rounded-lg text-slate-400 hover:text-[#2563EB] hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
              aria-label="Edit budget"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(budget.id)}
              className="p-2 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
              aria-label="Delete budget"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Amounts */}
      <div className="mt-4 flex items-baseline justify-between">
        <div>
          <span className="text-2xl font-bold text-[#0F172A] dark:text-white">
            {formatCurrency(spent, settings.currency)}
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400 ml-1.5">
            of {formatCurrency(limit, settings.currency)}
          </span>
        </div>
        <span
          className={`text-sm font-bold ${
            isExceeded
              ? 'text-[#DC2626] dark:text-red-400'
              : isWarning
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-[#2563EB] dark:text-blue-400'
          }`}
        >
          {percent}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mt-3 w-full h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isExceeded
              ? 'bg-[#DC2626]'
              : isWarning
              ? 'bg-amber-500'
              : 'bg-[#2563EB]'
          }`}
          style={{ width: `${barWidth}%` }}
        />
      </div>

      {/* Footer Status */}
      <div className="mt-3 flex items-center justify-between text-xs">
        {isExceeded ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#DC2626] dark:text-red-400">
            <AlertTriangle className="w-3.5 h-3.5" />
            Exceeded by {formatCurrency(Math.abs(remaining), settings.currency)}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-medium text-[#16A34A] dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {formatCurrency(remaining, settings.currency)} remaining
          </span>
        )}
        <span className="text-slate-500 dark:text-slate-400">
          {isExceeded ? 'Over budget' : isWarning ? 'Near limit' : 'On track'}
        </span>
      </div>
    </div>
  );
}
