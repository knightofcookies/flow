import { Transaction } from '../types';

// Calculate spending by category
export const calculateSpendingByCategory = (transactions: Transaction[]) => {
  const categoryTotals: { [key: string]: number } = {};
  
  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      if (categoryTotals[t.category]) {
        categoryTotals[t.category] += t.amount;
      } else {
        categoryTotals[t.category] = t.amount;
      }
    });

  return categoryTotals;
};

// Calculate spending by month
export const calculateSpendingByMonth = (transactions: Transaction[], year: number) => {
  const monthlyTotals: { [key: number]: number } = {};
  
  // Initialize all months to 0
  for (let month = 1; month <= 12; month++) {
    monthlyTotals[month] = 0;
  }

  transactions
    .filter(t => t.type === 'expense' && new Date(t.timestamp).getFullYear() === year)
    .forEach(t => {
      const month = new Date(t.timestamp).getMonth() + 1; // 1-12
      monthlyTotals[month] += t.amount;
    });

  return monthlyTotals;
};

// Calculate spending by day of month
export const calculateSpendingByDayOfMonth = (transactions: Transaction[], month: number, year: number) => {
  const dailyTotals: { [key: number]: number } = {};
  
  // Initialize all days to 0
  const daysInMonth = new Date(year, month, 0).getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    dailyTotals[day] = 0;
  }

  transactions
    .filter(t => {
      const tDate = new Date(t.timestamp);
      return t.type === 'expense' && 
             tDate.getMonth() + 1 === month && 
             tDate.getFullYear() === year;
    })
    .forEach(t => {
      const day = new Date(t.timestamp).getDate();
      dailyTotals[day] += t.amount;
    });

  return dailyTotals;
};

// Calculate spending trends
export const calculateSpendingTrends = (transactions: Transaction[]) => {
  const expenses = transactions.filter(t => t.type === 'expense');
  if (expenses.length < 2) return { trend: 'stable', percentageChange: 0 };

  // Get the last 2 months of data
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);

  const lastMonthSpending = expenses
    .filter(t => {
      const tDate = new Date(t.timestamp);
      return tDate >= lastMonth && tDate < now;
    })
    .reduce((sum, t) => sum + t.amount, 0);

  const twoMonthsAgoSpending = expenses
    .filter(t => {
      const tDate = new Date(t.timestamp);
      return tDate >= twoMonthsAgo && tDate < lastMonth;
    })
    .reduce((sum, t) => sum + t.amount, 0);

  if (twoMonthsAgoSpending === 0) {
    return { trend: lastMonthSpending > 0 ? 'increasing' : 'decreasing', percentageChange: lastMonthSpending > 0 ? 100 : -100 };
  }

  const percentageChange = ((lastMonthSpending - twoMonthsAgoSpending) / twoMonthsAgoSpending) * 100;
  let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';

  if (percentageChange > 5) trend = 'increasing';
  else if (percentageChange < -5) trend = 'decreasing';

  return { trend, percentageChange };
};

// Calculate budget utilization
export const calculateBudgetUtilization = (spending: number, budget: number) => {
  if (budget === 0) return { percentage: 0, status: 'neutral' as 'under' | 'over' | 'near' | 'neutral' };
  
  const percentage = (spending / budget) * 100;
  let status: 'under' | 'over' | 'near' | 'neutral' = 'neutral';

  if (percentage >= 100) status = 'over';
  else if (percentage >= 90) status = 'near';
  else if (percentage < 100) status = 'under';

  return { percentage, status };
};

// Get top spending categories
export const getTopSpendingCategories = (transactions: Transaction[], limit: number = 5) => {
  const categoryTotals = calculateSpendingByCategory(transactions);
  const sortedCategories = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit);

  return sortedCategories;
};

// Calculate income vs expense ratio
export const calculateIncomeExpenseRatio = (transactions: Transaction[]) => {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const expenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const ratio = income > 0 ? (expenses / income) * 100 : Infinity;
  const savings = income - expenses;
  const savingsPercentage = income > 0 ? (savings / income) * 100 : 0;

  return { income, expenses, ratio, savings, savingsPercentage };
};