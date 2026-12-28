import { Link } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowRight,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import DashboardCard from '../components/DashboardCard';
import TransactionTable from '../components/TransactionTable';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatCompactCurrency } from '../utils/formatCurrency';

export default function Dashboard() {
  const { user, settings } = useAuth();
  const {
    transactions,
    summary,
    expenseByCategory,
    monthlySeries,
    budgetUtilization,
    removeTransaction,
    loadSampleData,
  } = useFinance();

  const recentTransactions = transactions.slice(0, 6);
  const exceededBudgets = budgetUtilization.filter((b) => b.isExceeded);
  const hasData = transactions.length > 0 || budgetUtilization.length > 0;

  return (
    <div className="space-y-6">
      {/* Welcome Banner / Quick Demo Seed */}
      {!hasData && (
        <div className="card p-6 bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] text-white border-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                Ready for demonstration
              </div>
              <h3 className="text-xl font-bold">
                Welcome, {user?.name?.split(' ')[0]}! Your dashboard is empty.
              </h3>
              <p className="text-sm text-blue-100/80 max-w-xl">
                Start by adding your own income and expenses using the &ldquo;Add Transaction&rdquo; button, or load realistic sample records into LocalStorage to preview every chart and report immediately.
              </p>
            </div>
            <button
              onClick={loadSampleData}
              className="shrink-0 bg-white text-[#0F172A] hover:bg-blue-50 font-semibold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg"
            >
              Load Sample Data
            </button>
          </div>
        </div>
      )}

      {/* Budget Alert Banner */}
      {exceededBudgets.length > 0 && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#DC2626] dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#DC2626] dark:text-red-400">
                Budget Alert: {exceededBudgets.length}{' '}
                {exceededBudgets.length === 1 ? 'category has' : 'categories have'} exceeded the monthly limit
              </p>
              <p className="text-xs text-red-700/80 dark:text-red-300/80 mt-0.5">
                Affected: {exceededBudgets.map((b) => b.category).join(', ')}. Review your spending or adjust limits.
              </p>
            </div>
          </div>
          <Link
            to="/budgets"
            className="text-xs font-semibold text-[#DC2626] dark:text-red-300 hover:underline whitespace-nowrap"
          >
            View Budgets →
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <DashboardCard
          title="Total Balance"
          value={formatCurrency(summary.totalBalance, settings.currency)}
          subtitle="Net income minus expenses"
          icon={Wallet}
          color={summary.totalBalance >= 0 ? 'blue' : 'red'}
          badge={`${summary.savingsRate}% rate`}
        />
        <DashboardCard
          title="Total Income"
          value={formatCurrency(summary.totalIncome, settings.currency)}
          subtitle="Across all income sources"
          icon={TrendingUp}
          color="green"
        />
        <DashboardCard
          title="Total Expenses"
          value={formatCurrency(summary.totalExpenses, settings.currency)}
          subtitle={`${summary.transactionCount} total transactions`}
          icon={TrendingDown}
          color="red"
        />
        <DashboardCard
          title="Total Savings"
          value={formatCurrency(summary.totalSavings, settings.currency)}
          subtitle={
            summary.savingsTarget > 0
              ? `Goal target: ${formatCurrency(summary.savingsTarget, settings.currency)}`
              : 'Add a savings goal'
          }
          icon={PiggyBank}
          color="purple"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Income vs Expense Bar Chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                Income vs Expense
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Last 6 months comparison
              </p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
            >
              Full Report <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCompactCurrency(v, settings.currency)}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(value, settings.currency)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
                    backgroundColor: settings.theme === 'dark' ? '#1E293B' : '#FFFFFF',
                    color: settings.theme === 'dark' ? '#F1F5F9' : '#0F172A',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="income" name="Income" fill="#16A34A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#DC2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Category Pie Chart */}
        <div className="card p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
              Expense Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Spending by category
            </p>
          </div>

          {expenseByCategory.length > 0 ? (
            <>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseByCategory}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {expenseByCategory.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(value, settings.currency)}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: settings.theme === 'dark' ? '#1E293B' : '#FFFFFF',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-2 max-h-28 overflow-y-auto pr-1">
                {expenseByCategory.slice(0, 5).map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(item.value, settings.currency)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400 text-center">
              Add expense transactions to visualize your spending breakdown.
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2: Monthly Spending Trend + Budget Utilization */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
              Monthly Spending & Savings Trend
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track how your expenses compare with monthly surplus
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySeries}>
                <defs>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCompactCurrency(v, settings.currency)}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(value, settings.currency)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: settings.theme === 'dark' ? '#1E293B' : '#FFFFFF',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Spending"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#expenseGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="savings"
                  name="Net Savings"
                  stroke="#8B5CF6"
                  strokeWidth={2.5}
                  fill="url(#savingsGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Budget Utilization */}
        <div className="card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                Budget Utilization
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active monthly limits
              </p>
            </div>
            <Link
              to="/budgets"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Manage
            </Link>
          </div>

          {budgetUtilization.length > 0 ? (
            <div className="space-y-4 flex-1 overflow-y-auto pr-1">
              {budgetUtilization.slice(0, 5).map((b) => (
                <div key={b.id}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {b.category}
                    </span>
                    <span
                      className={`font-bold ${
                        b.isExceeded
                          ? 'text-[#DC2626]'
                          : b.isWarning
                          ? 'text-amber-600'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {b.percent}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        b.isExceeded
                          ? 'bg-[#DC2626]'
                          : b.isWarning
                          ? 'bg-amber-500'
                          : 'bg-[#2563EB]'
                      }`}
                      style={{ width: `${Math.min(b.percent, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>{formatCurrency(b.spent, settings.currency)} spent</span>
                    <span>{formatCurrency(b.limit, settings.currency)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
              <p className="text-sm text-slate-400 mb-3">No monthly budgets yet.</p>
              <Link to="/budgets" className="btn-secondary text-xs py-2 px-3">
                Create Budget
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-700/70 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
              Recent Transactions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest activity across your account
            </p>
          </div>
          <Link
            to="/transactions"
            className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <TransactionTable
          transactions={recentTransactions}
          onDelete={(id) => {
            if (window.confirm('Delete this transaction?')) {
              removeTransaction(id);
            }
          }}
        />
      </div>
    </div>
  );
}
