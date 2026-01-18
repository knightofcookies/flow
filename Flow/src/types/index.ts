export interface Transaction {
  id?: number;
  timestamp: number;
  amount: number;
  type: 'expense' | 'income';
  category: string;
  note: string;
}

export interface Category {
  id?: number;
  name: string;
  color: string;
  icon?: string;
  isDefault: boolean;
}

export interface Budget {
  id?: number;
  categoryId: number;
  amount: number;
  month: number;
  year: number;
}

export interface TransactionWithCategory extends Transaction {
  categoryInfo: Category;
}