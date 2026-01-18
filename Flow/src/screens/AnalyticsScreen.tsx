import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { LineChart, PieChart } from 'react-native-chart-kit';
import { getAllTransactions } from '../services/transactionService';
import { Transaction } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { useDate } from '../context/DateContext';
import { calculateSpendingByCategory, calculateSpendingByMonth, calculateSpendingTrends, getTopSpendingCategories, calculateIncomeExpenseRatio } from '../utils/analytics';

const screenWidth = Dimensions.get('window').width - 32; // Account for padding

const AnalyticsScreen = () => {
  const { formatCurrency } = useCurrency();
  const { formatDate } = useDate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [categorySpending, setCategorySpending] = useState<{name: string, amount: number, color: string}[]>([]);
  const [dailySpending, setDailySpending] = useState<{day: string, amount: number}[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyticsSummary, setAnalyticsSummary] = useState({
    totalSpending: 0,
    totalIncome: 0,
    savings: 0,
    savingsPercentage: 0,
    topCategory: '',
    topCategoryAmount: 0,
    spendingTrend: 'stable',
    spendingTrendPercentage: 0
  });

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedPeriod]);

  const loadAnalyticsData = async () => {
    try {
      const allTransactions = await getAllTransactions();
      setTransactions(allTransactions);

      calculateAnalytics(allTransactions);
      setLoading(false);
    } catch (error) {
      console.error('Error loading analytics data:', error);
      setLoading(false);
    }
  };

  const calculateAnalytics = (allTransactions: Transaction[]) => {
    const expenseTransactions = allTransactions.filter(t => t.type === 'expense');

    // Calculate category spending
    const categoryTotals = calculateSpendingByCategory(expenseTransactions);

    // Generate colors for categories
    const colors = [
      '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
      '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
    ];

    const categoriesWithColors = Object.entries(categoryTotals).map(([name, amount], index) => ({
      name,
      amount,
      color: colors[index % colors.length]
    }));

    setCategorySpending(categoriesWithColors);

    // Calculate daily spending based on selected period
    const now = new Date();
    let filteredTransactions = [...expenseTransactions];

    if (selectedPeriod === 'week') {
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      filteredTransactions = expenseTransactions.filter(t => new Date(t.timestamp) >= weekAgo);
    } else if (selectedPeriod === 'month') {
      const monthAgo = new Date(now);
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      filteredTransactions = expenseTransactions.filter(t => new Date(t.timestamp) >= monthAgo);
    } // For year, we'll show all transactions

    // Group by day for the chart
    const dailyTotals: {[key: string]: number} = {};
    filteredTransactions.forEach(t => {
      const date = new Date(t.timestamp);
      const dayKey = `${date.getDate()}/${date.getMonth() + 1}`;
      if (dailyTotals[dayKey]) {
        dailyTotals[dayKey] += t.amount;
      } else {
        dailyTotals[dayKey] = t.amount;
      }
    });

    const dailyData = Object.entries(dailyTotals)
      .sort((a, b) => {
        const [dayA, monthA] = a[0].split('/').map(Number);
        const [dayB, monthB] = b[0].split('/').map(Number);
        return monthA !== monthB ? monthA - monthB : dayA - dayB;
      })
      .map(([day, amount]) => ({ day, amount }));

    setDailySpending(dailyData);

    // Calculate summary analytics
    const { income, expenses, savings, savingsPercentage } = calculateIncomeExpenseRatio(allTransactions);
    const spendingTrends = calculateSpendingTrends(expenseTransactions);
    const topCategories = getTopSpendingCategories(expenseTransactions, 1);

    setAnalyticsSummary({
      totalSpending: expenses,
      totalIncome: income,
      savings,
      savingsPercentage,
      topCategory: topCategories[0]?.[0] || '',
      topCategoryAmount: topCategories[0]?.[1] || 0,
      spendingTrend: spendingTrends.trend,
      spendingTrendPercentage: spendingTrends.percentageChange
    });
  };

  const renderSummaryCard = (title: string, value: string, subtitle?: string, trend?: string) => (
    <View style={styles.summaryCard}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardValue}>{value}</Text>
      {subtitle && <Text style={styles.cardSubtitle}>{subtitle}</Text>}
      {trend && (
        <Text style={[
          styles.trendText,
          { color:
            trend === 'increasing' ? '#EF4444' :
            trend === 'decreasing' ? '#10B981' : '#6B7280'
          }
        ]}>
          {trend === 'increasing' ? '↑' : trend === 'decreasing' ? '↓' : '→'}
          {Math.abs(analyticsSummary.spendingTrendPercentage).toFixed(1)}%
        </Text>
      )}
    </View>
  );

  const renderPeriodSelector = () => (
    <View style={styles.periodSelector}>
      {(['week', 'month', 'year'] as const).map(period => (
        <TouchableOpacity
          key={period}
          style={[
            styles.periodButton,
            selectedPeriod === period && styles.selectedPeriodButton
          ]}
          onPress={() => setSelectedPeriod(period)}
        >
          <Text
            style={[
              styles.periodButtonText,
              selectedPeriod === period && styles.selectedPeriodButtonText
            ]}
          >
            {period.charAt(0).toUpperCase() + period.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {renderPeriodSelector()}

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        {renderSummaryCard('Total Spending', formatCurrency(analyticsSummary.totalSpending))}
        {renderSummaryCard('Total Income', formatCurrency(analyticsSummary.totalIncome))}
        {renderSummaryCard('Savings', formatCurrency(analyticsSummary.savings),
          `${analyticsSummary.savingsPercentage.toFixed(1)}% of income`,
          analyticsSummary.spendingTrend)}
        {renderSummaryCard('Top Category', analyticsSummary.topCategory,
          formatCurrency(analyticsSummary.topCategoryAmount))}
      </View>

      {/* Category Breakdown Pie Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Category Breakdown</Text>
        {categorySpending.length > 0 ? (
          <PieChart
            data={categorySpending}
            width={screenWidth}
            height={220}
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 2,
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 16
              }
            }}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        ) : (
          <Text style={styles.emptyChartText}>No spending data available</Text>
        )}
      </View>

      {/* Daily Spending Line Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Daily Spending</Text>
        {dailySpending.length > 0 ? (
          <LineChart
            data={{
              labels: dailySpending.map(d => d.day),
              datasets: [{
                data: dailySpending.map(d => d.amount)
              }]
            }}
            width={screenWidth}
            height={220}
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 2,
              color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`,
              style: {
                borderRadius: 16
              }
            }}
            bezier
            style={{
              marginVertical: 8,
              borderRadius: 16
            }}
          />
        ) : (
          <Text style={styles.emptyChartText}>No spending data available</Text>
        )}
      </View>

      {/* Category List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Spending by Category</Text>
        {categorySpending.length > 0 ? (
          categorySpending.map((item, index) => (
            <View key={index} style={styles.categoryItem}>
              <View style={[styles.categoryColor, { backgroundColor: item.color }]} />
              <Text style={styles.categoryName}>{item.name}</Text>
              <Text style={styles.categoryAmount}>{formatCurrency(item.amount)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No spending data</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  loadingText: {
    textAlign: 'center',
    paddingTop: 50,
    fontSize: 16,
    color: '#64748b',
  },
  periodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  periodButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: '#f1f5f9',
  },
  selectedPeriodButton: {
    backgroundColor: '#3b82f6',
  },
  periodButtonText: {
    color: '#64748b',
    fontWeight: '500',
  },
  selectedPeriodButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  summaryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
  },
  summaryCard: {
    flex: 1,
    minWidth: 100,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    margin: 8,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
    fontWeight: '500',
  },
  cardValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  chartContainer: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  chartTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#0f172a',
  },
  emptyChartText: {
    textAlign: 'center',
    color: '#94a3b8',
    padding: 16,
    fontStyle: 'italic',
  },
  section: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#0f172a',
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  categoryColor: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 16,
  },
  categoryName: {
    flex: 1,
    fontSize: 16,
    color: '#475569',
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  emptyText: {
    textAlign: 'center',
    color: '#94a3b8',
    padding: 16,
    fontStyle: 'italic',
  },
});

export default AnalyticsScreen;