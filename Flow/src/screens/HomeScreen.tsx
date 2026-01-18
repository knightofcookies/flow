import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, RefreshControl, AccessibilityInfo } from 'react-native';
import { Transaction } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { useDate } from '../context/DateContext';
import LoadingIndicator from '../components/LoadingIndicator';
import Toast from '../components/Toast';
import useAnalytics from '../hooks/useAnalytics';
import AnimatedCard from '../components/AnimatedCard';
import AnimatedRefreshControl from '../components/AnimatedRefreshControl';
import { getAccessibilityProps, ACCESSIBILITY_ROLES } from '../utils/accessibility';

const HomeScreen = ({ navigation }: any) => {
  const { formatCurrency } = useCurrency();
  const [toast, setToast] = useState({ message: '', type: 'info' as 'success' | 'error' | 'info' | 'warning', visible: false });
  const [refreshing, setRefreshing] = useState(false);

  const { analyticsData, loading, error, loadAnalyticsData } = useAnalytics();

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    setToast({ message, type, visible: true });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadAnalyticsData();
      showToast('Data refreshed successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to refresh data', 'error');
    } finally {
      setRefreshing(false);
    }
  };

  const renderSummaryCard = (title: string, value: string, subtitle?: string) => (
    <View
      style={styles.summaryCard}
      {...getAccessibilityProps(`${title}: ${value}`, ACCESSIBILITY_ROLES.SUMMARY)}
    >
      <Text
        style={styles.cardTitle}
        accessibilityRole="header"
      >
        {title}
      </Text>
      <Text style={styles.cardValue}>{value}</Text>
      {subtitle && <Text style={styles.cardSubtitle}>{subtitle}</Text>}
    </View>
  );

  const renderQuickAction = (title: string, icon: string, onPress: () => void) => (
    <TouchableOpacity
      style={styles.quickAction}
      onPress={onPress}
      {...getAccessibilityProps(title, ACCESSIBILITY_ROLES.BUTTON)}
    >
      <Text style={styles.actionIcon}>{icon}</Text>
      <Text style={styles.actionText}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {loading && <LoadingIndicator loading={loading} message="Loading dashboard..." />}
      <AnimatedRefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
      >
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <AnimatedCard delay={100}>
            {renderSummaryCard('This Month', formatCurrency(analyticsData.monthlyTotal))}
          </AnimatedCard>
          <AnimatedCard delay={200}>
            {renderSummaryCard('Today', formatCurrency(analyticsData.todayTotal))}
          </AnimatedCard>
          <AnimatedCard delay={300}>
            {renderSummaryCard('Transactions', analyticsData.recentTransactions.length.toString())}
          </AnimatedCard>
        </View>

        {/* Quick Actions */}
        <AnimatedCard>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsContainer}>
            <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('Chat')}>
              <Text style={styles.actionIcon}>+</Text>
              <Text style={styles.actionText}>Add Expense</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('TransactionsStack', { screen: 'Transactions' })}
            >
              <Text style={styles.actionIcon}>→</Text>
              <Text style={styles.actionText}>View All</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('AnalyticsStack', { screen: 'Analytics' })}
            >
              <Text style={styles.actionIcon}>📊</Text>
              <Text style={styles.actionText}>Analytics</Text>
            </TouchableOpacity>
          </View>
        </AnimatedCard>

        {/* Recent Transactions */}
        <AnimatedCard>
          <Text
            style={styles.sectionTitle}
            accessibilityRole="header"
          >
            Recent Transactions
          </Text>
          {analyticsData.recentTransactions.length > 0 ? (
            analyticsData.recentTransactions.map((transaction, index) => (
              <View
                key={index}
                style={styles.transactionItem}
                {...getAccessibilityProps(
                  `${transaction.category} - ${transaction.note} - ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}`,
                  'listitem'
                )}
              >
                <View style={styles.transactionInfo}>
                  <Text
                    style={styles.transactionCategory}
                    accessibilityRole="header"
                  >
                    {transaction.category}
                  </Text>
                  <Text style={styles.transactionNote}>{transaction.note}</Text>
                </View>
                <Text style={[styles.transactionAmount, { color: transaction.type === 'income' ? '#4CAF50' : '#F44336' }]}>
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No recent transactions</Text>
          )}
        </AnimatedCard>

        {/* Category Breakdown */}
        <AnimatedCard>
          <Text style={styles.sectionTitle}>Category Breakdown</Text>
          {Object.keys(analyticsData.categoryBreakdown).length > 0 ? (
            Object.entries(analyticsData.categoryBreakdown).map(([category, amount], index) => (
              <View key={index} style={styles.breakdownItem}>
                <Text style={styles.breakdownCategory}>{category}</Text>
                <Text style={styles.breakdownAmount}>{formatCurrency(amount)}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No spending data</Text>
          )}
        </AnimatedCard>

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('Chat')}
          {...getAccessibilityProps('Add new expense', ACCESSIBILITY_ROLES.BUTTON)}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </AnimatedRefreshControl>
      <Toast
        message={toast.message}
        isVisible={toast.visible}
        type={toast.type}
        onDismiss={() => setToast(prev => ({ ...prev, visible: false }))}
      />
    </View>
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
  quickActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  quickAction: {
    alignItems: 'center',
    flex: 1,
    padding: 12,
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: 8,
    backgroundColor: '#f1f5f9',
    width: 56,
    height: 56,
    borderRadius: 28,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionCategory: {
    fontWeight: '600',
    fontSize: 16,
    color: '#0f172a',
  },
  transactionNote: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  transactionAmount: {
    fontWeight: '700',
    fontSize: 16,
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  breakdownCategory: {
    fontSize: 16,
    color: '#475569',
  },
  breakdownAmount: {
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
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  fabText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    padding: 12,
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default HomeScreen;