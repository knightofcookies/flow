import { useState, useEffect } from 'react';
import { getAllTransactions, insertTransaction, updateTransaction, deleteTransaction } from '../services/transactionService';
import { Transaction } from '../types';

const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const result = await getAllTransactions();
      setTransactions(result);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load transactions');
      console.error('Error loading transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    try {
      const id = await insertTransaction(transaction);
      const newTransaction = { ...transaction, id } as Transaction;
      setTransactions(prev => [newTransaction, ...prev]);
      return id;
    } catch (err: any) {
      setError(err.message || 'Failed to add transaction');
      throw err;
    }
  };

  const updateTransactionById = async (transaction: Transaction) => {
    try {
      await updateTransaction(transaction);
      setTransactions(prev => 
        prev.map(t => t.id === transaction.id ? transaction : t)
      );
    } catch (err: any) {
      setError(err.message || 'Failed to update transaction');
      throw err;
    }
  };

  const removeTransaction = async (id: number) => {
    try {
      await deleteTransaction(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete transaction');
      throw err;
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  return {
    transactions,
    loading,
    error,
    loadTransactions,
    addTransaction,
    updateTransactionById,
    removeTransaction,
    setError
  };
};

export default useTransactions;