import db from './database';
import { Budget } from '../types';
import { validateAmount, ValidationError, handleAppError, DatabaseError } from '../utils/errors';

export const getAllBudgets = (): Promise<Budget[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'SELECT * FROM budgets',
          [],
          (_: any, { rows }: { rows: any }) => {
            resolve(rows._array as Budget[]);
          },
          (_: any, error: any) => {
            console.error('Error getting budgets:', error);
            const errorMessage = handleAppError(error, 'Get Budgets');
            reject(new DatabaseError(errorMessage));
            return false;
          }
        );
      }
    );
  });
};

export const getBudgetByCategoryAndMonth = (categoryId: number, month: number, year: number): Promise<Budget | undefined> => {
  if (!categoryId || categoryId <= 0) {
    throw new ValidationError('Valid category ID is required');
  }

  if (!month || month < 1 || month > 12) {
    throw new ValidationError('Month must be between 1 and 12');
  }

  if (!year || year < 1970 || year > 2100) {
    throw new ValidationError('Year must be between 1970 and 2100');
  }

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'SELECT * FROM budgets WHERE categoryId = ? AND month = ? AND year = ?',
          [categoryId, month, year],
          (_: any, { rows }: { rows: any }) => {
            resolve(rows._array.length > 0 ? rows._array[0] as Budget : undefined);
          },
          (_: any, error: any) => {
            console.error('Error getting budget:', error);
            const errorMessage = handleAppError(error, 'Get Budget');
            reject(new DatabaseError(errorMessage));
            return false;
          }
        );
      }
    );
  });
};

export const insertBudget = (budget: Omit<Budget, 'id'>): Promise<number> => {
  // Validate inputs
  if (!budget.categoryId || budget.categoryId <= 0) {
    throw new ValidationError('Valid category ID is required');
  }

  validateAmount(budget.amount.toString());

  if (!budget.month || budget.month < 1 || budget.month > 12) {
    throw new ValidationError('Month must be between 1 and 12');
  }

  if (!budget.year || budget.year < 1970 || budget.year > 2100) {
    throw new ValidationError('Year must be between 1970 and 2100');
  }

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'INSERT INTO budgets (categoryId, amount, month, year) VALUES (?, ?, ?, ?)',
          [budget.categoryId, budget.amount, budget.month, budget.year],
          (_: any, result: any) => {
            resolve(result.insertId);
          },
          (_: any, error: any) => {
            console.error('Error inserting budget:', error);
            const errorMessage = handleAppError(error, 'Insert Budget');
            reject(new DatabaseError(errorMessage));
            return false;
          }
        );
      }
    );
  });
};

export const updateBudget = (budget: Budget): Promise<void> => {
  // Validate inputs
  if (!budget.id || budget.id <= 0) {
    throw new ValidationError('Budget ID is required');
  }

  if (!budget.categoryId || budget.categoryId <= 0) {
    throw new ValidationError('Valid category ID is required');
  }

  validateAmount(budget.amount.toString());

  if (!budget.month || budget.month < 1 || budget.month > 12) {
    throw new ValidationError('Month must be between 1 and 12');
  }

  if (!budget.year || budget.year < 1970 || budget.year > 2100) {
    throw new ValidationError('Year must be between 1970 and 2100');
  }

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'UPDATE budgets SET categoryId=?, amount=?, month=?, year=? WHERE id=?',
          [budget.categoryId, budget.amount, budget.month, budget.year, budget.id],
          () => {
            resolve();
          },
          (_: any, error: any) => {
            console.error('Error updating budget:', error);
            const errorMessage = handleAppError(error, 'Update Budget');
            reject(new DatabaseError(errorMessage));
            return false;
          }
        );
      }
    );
  });
};

export const deleteBudget = (id: number): Promise<void> => {
  if (!id || id <= 0) {
    throw new ValidationError('Valid budget ID is required');
  }

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'DELETE FROM budgets WHERE id = ?',
          [id],
          () => {
            resolve();
          },
          (_: any, error: any) => {
            console.error('Error deleting budget:', error);
            const errorMessage = handleAppError(error, 'Delete Budget');
            reject(new DatabaseError(errorMessage));
            return false;
          }
        );
      }
    );
  });
};