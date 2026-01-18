import db from './database';
import { Transaction } from '../types';
import { validateAmount, validateNote, handleAppError, DatabaseError, ValidationError } from '../utils/errors';
import { getAllCategories } from './categoryService';

export const getAllTransactions = (): Promise<Transaction[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'SELECT * FROM transactions ORDER BY timestamp DESC',
          [],
          (_: any, { rows }: { rows: any }) => {
            resolve(rows._array as Transaction[]);
          },
          (_: any, error: any) => {
            console.error('Error getting transactions:', error);
            const errorMessage = handleAppError(error, 'Get Transactions');
            reject(new DatabaseError(errorMessage));
            return false;
          }
        );
      }
    );
  });
};

export const insertTransaction = async (transaction: Omit<Transaction, 'id'>): Promise<number> => {
  try {
    // Validate inputs
    validateAmount(transaction.amount.toString());
    validateNote(transaction.note);

    // Validate category exists
    const categories = await getAllCategories();
    const categoryExists = categories.some(cat => cat.name === transaction.category);
    if (!categoryExists) {
      throw new ValidationError(`Category "${transaction.category}" does not exist`);
    }

    return new Promise((resolve, reject) => {
      db.transaction(
        (tx: any) => {
          tx.executeSql(
            'INSERT INTO transactions (timestamp, amount, type, category, note) VALUES (?, ?, ?, ?, ?)',
            [transaction.timestamp, transaction.amount, transaction.type, transaction.category, transaction.note],
            (_: any, result: any) => {
              resolve(result.insertId);
            },
            (_: any, error: any) => {
              console.error('Error inserting transaction:', error);
              const errorMessage = handleAppError(error, 'Insert Transaction');
              reject(new DatabaseError(errorMessage));
              return false;
            }
          );
        }
      );
    });
  } catch (error) {
    console.error('Validation error in insertTransaction:', error);
    if (error instanceof ValidationError) {
      throw error;
    } else {
      const errorMessage = handleAppError(error, 'Insert Transaction');
      throw new DatabaseError(errorMessage);
    }
  }
};

export const updateTransaction = async (transaction: Transaction): Promise<void> => {
  try {
    // Validate inputs
    validateAmount(transaction.amount.toString());
    validateNote(transaction.note);

    // Validate category exists
    const categories = await getAllCategories();
    const categoryExists = categories.some(cat => cat.name === transaction.category);
    if (!categoryExists) {
      throw new ValidationError(`Category "${transaction.category}" does not exist`);
    }

    return new Promise((resolve, reject) => {
      db.transaction(
        (tx: any) => {
          tx.executeSql(
            'UPDATE transactions SET timestamp=?, amount=?, type=?, category=?, note=? WHERE id=?',
            [transaction.timestamp, transaction.amount, transaction.type, transaction.category, transaction.note, transaction.id],
            () => {
              resolve();
            },
            (_: any, error: any) => {
              console.error('Error updating transaction:', error);
              const errorMessage = handleAppError(error, 'Update Transaction');
              reject(new DatabaseError(errorMessage));
              return false;
            }
          );
        }
      );
    });
  } catch (error) {
    console.error('Validation error in updateTransaction:', error);
    if (error instanceof ValidationError) {
      throw error;
    } else {
      const errorMessage = handleAppError(error, 'Update Transaction');
      throw new DatabaseError(errorMessage);
    }
  }
};

export const deleteTransaction = (id: number): Promise<void> => {
  if (!id || id <= 0) {
    throw new ValidationError('Valid transaction ID is required');
  }

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'DELETE FROM transactions WHERE id = ?',
          [id],
          () => {
            resolve();
          },
          (_: any, error: any) => {
            console.error('Error deleting transaction:', error);
            const errorMessage = handleAppError(error, 'Delete Transaction');
            reject(new DatabaseError(errorMessage));
            return false;
          }
        );
      }
    );
  });
};