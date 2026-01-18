import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, RefreshControl } from 'react-native';
import { Transaction } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { useDate } from '../context/DateContext';
import LoadingIndicator from '../components/LoadingIndicator';
import Toast from '../components/Toast';
import useTransactions from '../hooks/useTransactions';
import SearchBar from '../components/SearchBar';
import { searchTransactions, SearchFilters } from '../utils/search';
import { getItemLayout } from '../utils/performance';

interface GroupedTransactions {
  [key: string]: Transaction[];
}

const TransactionsScreen = ({ navigation }: any) => {
  const { formatCurrency } = useCurrency();
  const { formatDate } = useDate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'info' as 'success' | 'error' | 'info' | 'warning', visible: false });

  const { transactions, loading, error, loadTransactions: reloadTransactions } = useTransactions();

  useEffect(() => {
    filterTransactions();
  }, [searchQuery, transactions]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    setToast({ message, type, visible: true });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await reloadTransactions();
      showToast('Transactions refreshed successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to refresh transactions', 'error');
    } finally {
      setRefreshing(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const filterTransactions = () => {
    if (!searchQuery.trim()) {
      setFilteredTransactions(transactions);
      return;
    }

    // Use the enhanced search function
    const filters: SearchFilters = {
      query: searchQuery
    };

    const filtered = searchTransactions(transactions, filters);
    setFilteredTransactions(filtered);
  };

  const { removeTransaction } = useTransactions();

  const handleDeleteTransaction = async (id: number) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeTransaction(id);
              showToast('Transaction deleted successfully', 'success');
            } catch (error: any) {
              console.error('Error deleting transaction:', error);
              showToast(error.message || 'Failed to delete transaction', 'error');
            }
          },
        },
      ]
    );
  };

  const groupTransactionsByDate = (transactions: Transaction[]): GroupedTransactions => {
    const groups: GroupedTransactions = {};

    transactions.forEach(transaction => {
      const dateStr = formatDate(new Date(transaction.timestamp));
      if (!groups[dateStr]) {
        groups[dateStr] = [];
      }
      groups[dateStr].push(transaction);
    });

    return groups;
  };

  const groupedTransactions = groupTransactionsByDate(filteredTransactions);

  const renderTransactionItem = useCallback(({ item }: { item: Transaction }) => (
    <TouchableOpacity
      style={styles.transactionItem}
      onPress={() => navigation.navigate('TransactionDetail', { transaction: item })}
      onLongPress={() => handleDeleteTransaction(item.id!)}
    >
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionCategory}>{item.category}</Text>
        <Text style={styles.transactionNote}>{item.note}</Text>
      </View>
      <View style={styles.transactionAmountContainer}>
        <Text style={[styles.transactionAmount, { color: item.type === 'income' ? '#4CAF50' : '#F44336' }]}>
          {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
        </Text>
        <Text style={styles.transactionTime}>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
      </View>
    </TouchableOpacity>
  ), [navigation, handleDeleteTransaction, formatCurrency]);

  const renderSectionHeader = (title: string) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading transactions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {loading && <LoadingIndicator loading={loading} message="Loading transactions..." />}

      <SearchBar
        onSearch={handleSearch}
        placeholder="Search transactions..."
        initialValue={searchQuery}
      />

      <FlatList
        data={Object.entries(groupedTransactions)}
        keyExtractor={([date]) => date}
        renderItem={({ item: [date, transactions] }) => (
          <View key={date}>
            {renderSectionHeader(date)}
            <FlatList
              data={transactions}
              keyExtractor={(item) => item.id!.toString()}
              renderItem={renderTransactionItem}
              scrollEnabled={false}
              initialNumToRender={10}
              maxToRenderPerBatch={10}
              windowSize={5}
              removeClippedSubviews={true}
            />
          </View>
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={3}
        removeClippedSubviews={true}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('Chat')} // Navigate to chat for adding new transaction
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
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
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    textAlign: 'center',
    paddingTop: 50,
    fontSize: 16,
    color: '#64748b',
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#fff',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#f8fafc',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  listContent: {
    paddingBottom: 80,
  },
  sectionHeader: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  sectionHeaderText: {
    fontWeight: '600',
    fontSize: 14,
    color: '#475569',
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 1,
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
  transactionAmountContainer: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  transactionTime: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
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
});

export default TransactionsScreen;