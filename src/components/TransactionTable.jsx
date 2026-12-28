import { Pencil, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatCurrency';
import { useAuth } from '../context/AuthContext';

export default function TransactionTable({
  transactions = [],
  onEdit,
  onDelete,
  showActions = true,
  emptyMessage = 'No transactions found. Add your first record to get started!',
}) {
  const { settings } = useAuth();

  if (!transactions.length) {
    return (
      <div className="py-12 px-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-400">
          <ArrowUpRight className="w-6 h-6" />
        </div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th className="py-3 px-4">Transaction</th>
            <th className="py-3 px-4">Category</th>
            <th className="py-3 px-4">Date</th>
            <th className="py-3 px-4 hidden md:table-cell">Method</th>
            <th className="py-3 px-4 text-right">Amount</th>
            {showActions && <th className="py-3 px-4 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 text-sm">
          {transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            return (
              <tr
                key={tx.id}
                className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors"
              >
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isIncome
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 text-[#16A34A] dark:text-emerald-400'
                          : 'bg-red-50 dark:bg-red-500/10 text-[#DC2626] dark:text-red-400'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowUpRight className="w-4 h-4" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white truncate max-w-[180px] sm:max-w-[240px]">
                        {tx.title}
                      </p>
                      {tx.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                          {tx.description}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                <td className="py-3.5 px-4">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200">
                    {tx.category}
                  </span>
                </td>

                <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap text-xs sm:text-sm">
                  {formatDate(tx.date)}
                </td>

                <td className="py-3.5 px-4 hidden md:table-cell text-slate-500 dark:text-slate-400 text-xs">
                  {tx.paymentMethod || '—'}
                </td>

                <td
                  className={`py-3.5 px-4 text-right font-bold whitespace-nowrap ${
                    isIncome
                      ? 'text-[#16A34A] dark:text-emerald-400'
                      : 'text-[#DC2626] dark:text-red-400'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatCurrency(tx.amount, settings.currency)}
                </td>

                {showActions && (
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      {onEdit && (
                        <button
                          onClick={() => onEdit(tx)}
                          className="p-2 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
                          title="Edit transaction"
                          aria-label="Edit transaction"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => onDelete(tx.id)}
                          className="p-2 rounded-lg text-slate-500 hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                          title="Delete transaction"
                          aria-label="Delete transaction"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
