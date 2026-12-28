export const INCOME_CATEGORIES = [
  'Salary',
  'Freelancing',
  'Business',
  'Investment',
  'Other',
];

export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Transportation',
  'Education',
  'Healthcare',
  'Entertainment',
  'Bills',
  'Other',
];

export const PAYMENT_METHODS = [
  'UPI',
  'Bank Transfer',
  'Credit Card',
  'Debit Card',
  'Cash',
  'Wallet',
];

export const CHART_COLORS = [
  '#2563EB',
  '#8B5CF6',
  '#16A34A',
  '#F59E0B',
  '#DC2626',
  '#06B6D4',
  '#EC4899',
  '#64748B',
];

/**
 * Compute aggregate totals from transactions and savings goals.
 */
export function calculateSummary(transactions = [], savingsGoals = []) {
  let totalIncome = 0;
  let totalExpenses = 0;

  transactions.forEach((tx) => {
    const amount = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      totalIncome += amount;
    } else if (tx.type === 'expense') {
      totalExpenses += amount;
    }
  });

  const totalBalance = totalIncome - totalExpenses;
  const totalSavings = savingsGoals.reduce(
    (sum, goal) => sum + (Number(goal.savedAmount) || 0),
    0
  );
  const savingsTarget = savingsGoals.reduce(
    (sum, goal) => sum + (Number(goal.targetAmount) || 0),
    0
  );
  const savingsRate =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0;

  return {
    totalIncome,
    totalExpenses,
    totalBalance,
    totalSavings,
    savingsTarget,
    savingsRate,
    transactionCount: transactions.length,
  };
}

/**
 * Group expenses (or income) by category and return sorted chart data.
 */
export function getCategoryBreakdown(transactions = [], type = 'expense') {
  const map = {};
  transactions
    .filter((tx) => tx.type === type)
    .forEach((tx) => {
      const cat = tx.category || 'Other';
      map[cat] = (map[cat] || 0) + (Number(tx.amount) || 0);
    });

  return Object.entries(map)
    .map(([name, value], index) => ({
      name,
      value: Math.round(value * 100) / 100,
      color: CHART_COLORS[index % CHART_COLORS.length],
    }))
    .sort((a, b) => b.value - a.value);
}

/**
 * Build monthly income vs expense series for the last N months (or a given year).
 */
export function getMonthlySeries(transactions = [], monthsCount = 6, yearFilter = null) {
  const buckets = new Map();

  if (yearFilter) {
    for (let m = 0; m < 12; m++) {
      const key = `${yearFilter}-${String(m + 1).padStart(2, '0')}`;
      const label = new Date(yearFilter, m, 1).toLocaleDateString('en-US', {
        month: 'short',
      });
      buckets.set(key, { key, month: label, income: 0, expense: 0, savings: 0 });
    }
  } else {
    const now = new Date();
    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      buckets.set(key, { key, month: label, income: 0, expense: 0, savings: 0 });
    }
  }

  transactions.forEach((tx) => {
    if (!tx.date) return;
    const key = tx.date.slice(0, 7);
    if (!buckets.has(key)) return;
    const bucket = buckets.get(key);
    const amount = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      bucket.income += amount;
    } else if (tx.type === 'expense') {
      bucket.expense += amount;
    }
    bucket.savings = Math.max(0, bucket.income - bucket.expense);
  });

  return Array.from(buckets.values());
}

/**
 * Calculate actual spending against each budget for its month.
 */
export function getBudgetUtilization(budgets = [], transactions = [], monthFilter = null) {
  const targetBudgets = monthFilter
    ? budgets.filter((b) => b.month === monthFilter)
    : budgets;

  return targetBudgets.map((budget) => {
    const limit = Number(budget.limit) || 0;
    const spent = transactions
      .filter(
        (tx) =>
          tx.type === 'expense' &&
          tx.category === budget.category &&
          (!budget.month || (tx.date && tx.date.startsWith(budget.month)))
      )
      .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);

    const remaining = limit - spent;
    const percent = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    const isExceeded = spent > limit;
    const isWarning = !isExceeded && percent >= 80;

    return {
      ...budget,
      limit,
      spent,
      remaining,
      percent,
      isExceeded,
      isWarning,
    };
  });
}

/**
 * Export transactions array to a downloadable CSV file.
 */
export function exportTransactionsToCSV(transactions = [], filename = 'finflow-transactions.csv') {
  const headers = [
    'ID',
    'Type',
    'Title',
    'Category',
    'Amount',
    'Date',
    'Payment Method',
    'Description',
  ];

  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = transactions.map((tx) => [
    tx.id,
    tx.type,
    tx.title,
    tx.category,
    tx.amount,
    tx.date,
    tx.paymentMethod || '',
    tx.description || '',
  ]);

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
