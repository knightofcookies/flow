// Search and filter utilities for the Flow app

export interface SearchFilters {
  query?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minAmount?: number;
  maxAmount?: number;
  type?: 'expense' | 'income' | 'all';
}

export const searchTransactions = (transactions: any[], filters: SearchFilters) => {
  return transactions.filter(transaction => {
    // Apply text search
    if (filters.query) {
      const query = filters.query.toLowerCase();
      const matchesText = 
        transaction.note.toLowerCase().includes(query) ||
        transaction.category.toLowerCase().includes(query) ||
        transaction.amount.toString().includes(query);
      
      if (!matchesText) return false;
    }
    
    // Apply category filter
    if (filters.category && filters.category !== 'all') {
      if (transaction.category !== filters.category) return false;
    }
    
    // Apply date range filter
    if (filters.startDate || filters.endDate) {
      const transactionDate = new Date(transaction.timestamp);
      
      if (filters.startDate && transactionDate < filters.startDate) return false;
      if (filters.endDate && transactionDate > filters.endDate) return false;
    }
    
    // Apply amount range filter
    if (filters.minAmount !== undefined && transaction.amount < filters.minAmount) return false;
    if (filters.maxAmount !== undefined && transaction.amount > filters.maxAmount) return false;
    
    // Apply type filter
    if (filters.type && filters.type !== 'all') {
      if (transaction.type !== filters.type) return false;
    }
    
    return true;
  });
};

export const searchCategories = (categories: any[], query: string) => {
  if (!query) return categories;
  
  const searchTerm = query.toLowerCase();
  return categories.filter(category => 
    category.name.toLowerCase().includes(searchTerm) ||
    category.id?.toString().includes(searchTerm)
  );
};

export const searchBudgets = (budgets: any[], query: string) => {
  if (!query) return budgets;
  
  const searchTerm = query.toLowerCase();
  return budgets.filter(budget => 
    budget.categoryName?.toLowerCase().includes(searchTerm) ||
    budget.amount.toString().includes(searchTerm) ||
    budget.id?.toString().includes(searchTerm)
  );
};

// Debounced search function
export const debounce = <T extends (...args: any[]) => any>(func: T, wait: number) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>): void => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};