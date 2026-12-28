import { useState, useMemo } from 'react';
import { Download, TrendingUp, TrendingDown, PiggyBank, Percent } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import DashboardCard from '../components/DashboardCard';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import {
  calculateSummary,
  getCategoryBreakdown,
  getMonthlySeries,
  exportTransactionsToCSV,
} from '../utils/calculations';
import { formatCurrency, formatCompactCurrency, getCurrentMonthKey } from '../utils/formatCurrency';

export default function Reports() {
  const { settings } = useAuth();
  const { transactions, savingsGoals } = useFinance();

  const [reportType, setReportType] = useState('yearly'); // 'monthly' | 'yearly'
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey());
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const availableYears = useMemo(() => {
    const years = new Set([String(new Date().getFullYear())]);
    transactions.forEach((tx) => {
      if (tx.date) years.add(tx.date.slice(0, 4));
    });
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (!tx.date) return false;
      if (dateFrom && tx.date < dateFrom) return false;
      if (dateTo && tx.date > dateTo) return false;
      if (dateFrom || dateTo) return true;
      if (reportType === 'monthly') {
        return tx.date.startsWith(selectedMonth);
      }
      return tx.date.startsWith(selectedYear);
    });
  }, [transactions, reportType, selectedMonth, selectedYear, dateFrom, dateTo]);

  const reportSummary = useMemo(
    () => calculateSummary(filteredTransactions, savingsGoals),
    [filteredTransactions, savingsGoals]
  );

  const expenseBreakdown = useMemo(
    () => getCategoryBreakdown(filteredTransactions, 'expense'),
    [filteredTransactions]
  );

  const seriesData = useMemo(
    () => getMonthlySeries(transactions, 12, Number(selectedYear)),
    [transactions, selectedYear]
  );

  const handleExport = () => {
    const label =
      dateFrom || dateTo
        ? 'filtered'
        : reportType === 'monthly'
        ? selectedMonth
        : selectedYear;
    exportTransactionsToCSV(filteredTransactions, `finflow-report-${label}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="card p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Period Mode */}
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            <button
              onClick={() => {
                setReportType('monthly');
                setDateFrom('');
                setDateTo('');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                reportType === 'monthly' && !dateFrom && !dateTo
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => {
                setReportType('yearly');
                setDateFrom('');
                setDateTo('');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                reportType === 'yearly' && !dateFrom && !dateTo
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Yearly
            </button>
          </div>

          {reportType === 'monthly' ? (
            <input
              type="month"
              className="input-field w-auto py-2"
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setDateFrom('');
                setDateTo('');
              }}
            />
          ) : (
            <select
              className="input-field w-auto py-2"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setDateFrom('');
                setDateTo('');
              }}
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          )}

          {/* Custom Date Range */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>From:</span>
            <input
              type="date"
              className="input-field w-auto py-1.5 text-xs"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <span>To:</span>
            <input
              type="date"
              className="input-field w-auto py-1.5 text-xs"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
            {(dateFrom || dateTo) && (
              <button
                onClick={() => {
                  setDateFrom('');
                  setDateTo('');
                }}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <button
          onClick={handleExport}
          disabled={filteredTransactions.length === 0}
          className="btn-primary shrink-0"
        >
          <Download className="w-4 h-4" />
          Export CSV ({filteredTransactions.length})
        </button>
      </div>

      {/* Report KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <DashboardCard
          title="Period Income"
          value={formatCurrency(reportSummary.totalIncome, settings.currency)}
          subtitle="Filtered period total"
          icon={TrendingUp}
          color="green"
        />
        <DashboardCard
          title="Period Expenses"
          value={formatCurrency(reportSummary.totalExpenses, settings.currency)}
          subtitle={`${filteredTransactions.filter((t) => t.type === 'expense').length} expense entries`}
          icon={TrendingDown}
          color="red"
        />
        <DashboardCard
          title="Net Cash Flow"
          value={formatCurrency(reportSummary.totalBalance, settings.currency)}
          subtitle="Income minus expenses"
          icon={PiggyBank}
          color={reportSummary.totalBalance >= 0 ? 'blue' : 'red'}
        />
        <DashboardCard
          title="Savings Rate"
          value={`${reportSummary.savingsRate}%`}
          subtitle="Share of income retained"
          icon={Percent}
          color="purple"
        />
      </div>

      {/* Yearly Income vs Expense Chart */}
      <div className="card p-5">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
            Income vs Expense Overview ({selectedYear})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Full 12-month financial breakdown
          </p>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={seriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v) => formatCompactCurrency(v, settings.currency)}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                width={65}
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
              <Bar dataKey="income" name="Income" fill="#16A34A" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expense" name="Expense" fill="#DC2626" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row: Category Analysis & Savings Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Category Expense Analysis */}
        <div className="card p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
              Category-Wise Expense Analysis
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Distribution for selected period
            </p>
          </div>

          {expenseBreakdown.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {expenseBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(value, settings.currency)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {expenseBreakdown.map((item) => {
                  const pct =
                    reportSummary.totalExpenses > 0
                      ? Math.round((item.value / reportSummary.totalExpenses) * 100)
                      : 0;
                  return (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.name}
                      </span>
                      <span className="font-semibold text-[#0F172A] dark:text-white">
                        {formatCurrency(item.value, settings.currency)} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-sm text-slate-400">
              No expense records in this period.
            </div>
          )}
        </div>

        {/* Savings Analysis Line Chart */}
        <div className="card p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
              Monthly Savings Analysis ({selectedYear})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monthly net surplus trend
            </p>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={seriesData}>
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
                <Line
                  type="monotone"
                  dataKey="savings"
                  name="Net Savings"
                  stroke="#8B5CF6"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#8B5CF6' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
