import db from './database';
import { Category } from '../types';
import { ValidationError, handleAppError, DatabaseError } from '../utils/errors';

export const getAllCategories = (): Promise<Category[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'SELECT * FROM categories',
          [],
          (_: any, { rows }: { rows: any }) => {
            resolve(rows._array as Category[]);
          },
          (_: any, error: any) => {
            console.error('Error getting categories:', error);
            const errorMessage = handleAppError(error, 'Get Categories');
            reject(new DatabaseError(errorMessage));
            return false;
          }
        );
      }
    );
  });
};

export const insertCategory = (category: Omit<Category, 'id'>): Promise<number> => {
  // Validate inputs
  if (!category.name || category.name.trim() === '') {
    throw new ValidationError('Category name is required');
  }

  if (category.name.length > 50) {
    throw new ValidationError('Category name is too long (maximum 50 characters)');
  }

  if (!category.color || !/^#[0-9A-F]{6}$/i.test(category.color)) {
    throw new ValidationError('Valid hex color is required (e.g., #FF6B6B)');
  }

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'INSERT INTO categories (name, color, icon, isDefault) VALUES (?, ?, ?, ?)',
          [category.name, category.color, category.icon || null, category.isDefault ? 1 : 0],
          (_: any, result: any) => {
            resolve(result.insertId);
          },
          (_: any, error: any) => {
            console.log('Error inserting category:', error);
            reject(error);
            return false;
          }
        );
      }
    );
  });
};

export const updateCategory = (category: Category): Promise<void> => {
  // Validate inputs
  if (!category.name || category.name.trim() === '') {
    throw new ValidationError('Category name is required');
  }

  if (category.name.length > 50) {
    throw new ValidationError('Category name is too long (maximum 50 characters)');
  }

  if (!category.color || !/^#[0-9A-F]{6}$/i.test(category.color)) {
    throw new ValidationError('Valid hex color is required (e.g., #FF6B6B)');
  }

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'UPDATE categories SET name=?, color=?, icon=?, isDefault=? WHERE id=?',
          [category.name, category.color, category.icon || null, category.isDefault ? 1 : 0, category.id],
          () => {
            resolve();
          },
          (_: any, error: any) => {
            console.log('Error updating category:', error);
            reject(error);
            return false;
          }
        );
      }
    );
  });
};

export const deleteCategory = (id: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'DELETE FROM categories WHERE id = ?',
          [id],
          () => {
            resolve();
          },
          (_: any, error: any) => {
            console.log('Error deleting category:', error);
            reject(error);
            return false;
          }
        );
      }
    );
  });
};