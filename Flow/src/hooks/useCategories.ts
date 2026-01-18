import { useState, useEffect } from 'react';
import { getAllCategories, insertCategory, updateCategory, deleteCategory } from '../services/categoryService';
import { Category } from '../types';

const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const result = await getAllCategories();
      setCategories(result);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load categories');
      console.error('Error loading categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const addCategory = async (category: Omit<Category, 'id'>) => {
    try {
      const id = await insertCategory(category);
      const newCategory = { ...category, id } as Category;
      setCategories(prev => [...prev, newCategory]);
      return id;
    } catch (err: any) {
      setError(err.message || 'Failed to add category');
      throw err;
    }
  };

  const updateCategoryById = async (category: Category) => {
    try {
      await updateCategory(category);
      setCategories(prev => 
        prev.map(c => c.id === category.id ? category : c)
      );
    } catch (err: any) {
      setError(err.message || 'Failed to update category');
      throw err;
    }
  };

  const removeCategory = async (id: number) => {
    try {
      await deleteCategory(id);
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete category');
      throw err;
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  return {
    categories,
    loading,
    error,
    loadCategories,
    addCategory,
    updateCategoryById,
    removeCategory,
    setError
  };
};

export default useCategories;