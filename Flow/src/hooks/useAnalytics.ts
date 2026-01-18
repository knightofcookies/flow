import { useState, useEffect } from 'react';
import { getAllTransactions } from '../services/transactionService';
import { getAllCategories } from '../services/categoryService';
import { Transaction, Category } from '../types';

interface AnalyticsData {
  monthlyTotal: number;
  todayTotal: number;
  recentTransactions: Transaction[];
  categoryBreakdown: { [key: string]: number };
  spendingByCategory: Array<{ name: string; amount: number; color: string }>;
  dailySpending: Array<{ day: string; amount: number }>;
}

const useAnalytics = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    monthlyTotal: 0,
    todayTotal: 0,
    recentTransactions: [],
    categoryBreakdown: {},
    spendingByCategory: [],
    dailySpending: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      const [transactions, categories] = await Promise.all([
        getAllTransactions(),
        getAllCategories()
      ]);

      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      // Calculate monthly total
      const monthlyExpenses = transactions
        .filter(t => {
          const tDate = new Date(t.timestamp);
          return t.type === 'expense' &&
                 tDate.getMonth() === currentMonth &&
                 tDate.getFullYear() === currentYear;
        })
        .reduce((sum, t) => sum + t.amount, 0);

      // Calculate today's total
      const todaysExpenses = transactions
        .filter(t => {
          const tDate = new Date(t.timestamp);
          const tDay = new Date(tDate.getFullYear(), tDate.getMonth(), tDate.getDate());
          return t.type === 'expense' && tDay.getTime() === today.getTime();
        })
        .reduce((sum, t) => sum + t.amount, 0);

      // Get recent transactions (last 5)
      const recent = transactions.slice(0, 5);

      // Calculate category breakdown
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

      // Generate colors for categories
      const colors = [
        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
        '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
      ];

      const spendingByCategory = Object.entries(categoryTotals).map(([name, amount], index) => {
        const category = categories.find(c => c.name === name);
        return {
          name,
          amount,
          color: category?.color || colors[index % colors.length]
        };
      });

      // Calculate daily spending
      const dailyTotals: { [key: string]: number } = {};
      const filteredTransactions = transactions.filter(t => {
        const tDate = new Date(t.timestamp);
        return t.type === 'expense' && 
               tDate.getMonth() === currentMonth && 
               tDate.getFullYear() === currentYear;
      });

      filteredTransactions.forEach(t => {
        const date = new Date(t.timestamp);
        const dayKey = `${date.getDate()}/${date.getMonth() + 1}`;
        if (dailyTotals[dayKey]) {
          dailyTotals[dayKey] += t.amount;
        } else {
          dailyTotals[dayKey] = t.amount;
        }
      });

      const dailySpending = Object.entries(dailyTotals)
        .sort((a, b) => {
          const [dayA, monthA] = a[0].split('/').map(Number);
          const [dayB, monthB] = b[0].split('/').map(Number);
          return monthA !== monthB ? monthA - monthB : dayA - dayB;
        })
        .map(([day, amount]) => ({ day, amount }));

      setAnalyticsData({
        monthlyTotal: monthlyExpenses,
        todayTotal: todaysExpenses,
        recentTransactions: recent,
        categoryBreakdown: categoryTotals,
        spendingByCategory,
        dailySpending
      });

      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics data');
      console.error('Error loading analytics data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  return {
    analyticsData,
    loading,
    error,
    loadAnalyticsData
  };
};

export default useAnalytics;