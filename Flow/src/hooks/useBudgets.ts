import { useState, useEffect } from 'react';
import { getAllBudgets, insertBudget, updateBudget, deleteBudget, getBudgetByCategoryAndMonth } from '../services/budgetService';
import { Budget } from '../types';

const useBudgets = () => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBudgets = async () => {
    try {
      setLoading(true);
      const result = await getAllBudgets();
      setBudgets(result);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load budgets');
      console.error('Error loading budgets:', err);
    } finally {
      setLoading(false);
    }
  };

  const addBudget = async (budget: Omit<Budget, 'id'>) => {
    try {
      const id = await insertBudget(budget);
      const newBudget = { ...budget, id } as Budget;
      setBudgets(prev => [...prev, newBudget]);
      return id;
    } catch (err: any) {
      setError(err.message || 'Failed to add budget');
      throw err;
    }
  };

  const updateBudgetById = async (budget: Budget) => {
    try {
      await updateBudget(budget);
      setBudgets(prev => 
        prev.map(b => b.id === budget.id ? budget : b)
      );
    } catch (err: any) {
      setError(err.message || 'Failed to update budget');
      throw err;
    }
  };

  const removeBudget = async (id: number) => {
    try {
      await deleteBudget(id);
      setBudgets(prev => prev.filter(b => b.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete budget');
      throw err;
    }
  };

  const getBudgetForCategoryAndMonth = async (categoryId: number, month: number, year: number) => {
    try {
      return await getBudgetByCategoryAndMonth(categoryId, month, year);
    } catch (err: any) {
      setError(err.message || 'Failed to get budget');
      throw err;
    }
  };

  useEffect(() => {
    loadBudgets();
  }, []);

  return {
    budgets,
    loading,
    error,
    loadBudgets,
    addBudget,
    updateBudgetById,
    removeBudget,
    getBudgetForCategoryAndMonth,
    setError
  };
};

export default useBudgets;