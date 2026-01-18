import * as SQLite from 'expo-sqlite';

// Initialize database differently for web vs native
let db: any;

// Check if we're in a web environment
const isWeb = typeof window !== 'undefined' && window.location;

if (isWeb) {
  // Web environment - check if SQLite is available
  if (SQLite.openDatabaseSync) {
    db = SQLite.openDatabaseSync('flow.db');
  } else {
    // Fallback for web if SQLite is not available
    console.warn('SQLite not available in web environment. Using in-memory fallback.');

    // Create a more sophisticated mock database for web development
    let mockData: any = {
      transactions: [],
      categories: [],
      budgets: []
    };

    // Generate unique IDs for mock data
    let nextId = 1;

    db = {
      transaction: (callback: any, errorCallback?: any, successCallback?: any) => {
        const mockTx = {
          executeSql: (sql: string, params: any[] = [], success?: any, error?: any) => {
            try {
              // Simple SQL parser for mock implementation
              if (sql.includes('CREATE TABLE')) {
                // Handle CREATE TABLE statements
                if (sql.includes('transactions')) {
                  mockData.transactions = [];
                } else if (sql.includes('categories')) {
                  mockData.categories = [];
                } else if (sql.includes('budgets')) {
                  mockData.budgets = [];
                }

                if (success) {
                  success(mockTx, { rows: { _array: [], item: () => null, length: 0 } });
                }
              } else if (sql.includes('INSERT INTO')) {
                // Handle INSERT statements
                if (sql.includes('transactions')) {
                  const [timestamp, amount, type, category, note] = params;
                  const newItem = {
                    id: nextId++,
                    timestamp,
                    amount,
                    type,
                    category,
                    note
                  };
                  mockData.transactions.push(newItem);

                  if (success) {
                    success(mockTx, { insertId: newItem.id, rowsAffected: 1 });
                  }
                } else if (sql.includes('categories')) {
                  const [name, color, icon, isDefault] = params;
                  const newItem = {
                    id: nextId++,
                    name,
                    color,
                    icon,
                    isDefault
                  };
                  mockData.categories.push(newItem);

                  if (success) {
                    success(mockTx, { insertId: newItem.id, rowsAffected: 1 });
                  }
                } else if (sql.includes('budgets')) {
                  const [categoryId, amount, month, year] = params;
                  const newItem = {
                    id: nextId++,
                    categoryId,
                    amount,
                    month,
                    year
                  };
                  mockData.budgets.push(newItem);

                  if (success) {
                    success(mockTx, { insertId: newItem.id, rowsAffected: 1 });
                  }
                }
              } else if (sql.includes('SELECT')) {
                // Handle SELECT statements
                let resultRows: any[] = [];

                if (sql.includes('FROM transactions')) {
                  resultRows = [...mockData.transactions];
                  // Apply ORDER BY if present
                  if (sql.includes('ORDER BY timestamp DESC')) {
                    resultRows.sort((a, b) => b.timestamp - a.timestamp);
                  }
                } else if (sql.includes('FROM categories')) {
                  resultRows = [...mockData.categories];
                } else if (sql.includes('FROM budgets')) {
                  resultRows = [...mockData.budgets];
                } else if (sql.includes('COUNT(*)')) {
                  if (sql.includes('categories')) {
                    resultRows = [{ count: mockData.categories.length }];
                  }
                }

                // Apply WHERE clause if present
                if (sql.includes('WHERE')) {
                  const whereClause = sql.split('WHERE')[1];

                  if (whereClause.includes('isDefault = 1')) {
                    resultRows = resultRows.filter((item: any) => item.isDefault === 1);
                  } else if (whereClause.includes('categoryId = ') && sql.includes('budgets')) {
                    const match = whereClause.match(/categoryId = (\d+)/);
                    if (match) {
                      const categoryId = parseInt(match[1]);
                      resultRows = resultRows.filter((item: any) => item.categoryId === categoryId);
                    }
                  } else if (whereClause.includes('month = ') && whereClause.includes('year = ') && sql.includes('budgets')) {
                    const monthMatch = whereClause.match(/month = (\d+)/);
                    const yearMatch = whereClause.match(/year = (\d+)/);

                    if (monthMatch && yearMatch) {
                      const month = parseInt(monthMatch[1]);
                      const year = parseInt(yearMatch[1]);

                      resultRows = resultRows.filter((item: any) =>
                        item.month === month && item.year === year
                      );
                    }
                  }
                }

                if (success) {
                  success(mockTx, {
                    rows: {
                      _array: resultRows,
                      item: (index: number) => resultRows[index] || null,
                      length: resultRows.length
                    }
                  });
                }
              } else if (sql.includes('UPDATE')) {
                // Handle UPDATE statements
                if (sql.includes('transactions')) {
                  const [timestamp, amount, type, category, note, id] = params;
                  const index = mockData.transactions.findIndex((t: any) => t.id === id);
                  if (index !== -1) {
                    mockData.transactions[index] = {
                      ...mockData.transactions[index],
                      timestamp,
                      amount,
                      type,
                      category,
                      note
                    };
                  }

                  if (success) {
                    success(mockTx, { rowsAffected: index !== -1 ? 1 : 0 });
                  }
                } else if (sql.includes('categories')) {
                  const [name, color, icon, isDefault, id] = params;
                  const index = mockData.categories.findIndex((c: any) => c.id === id);
                  if (index !== -1) {
                    mockData.categories[index] = {
                      ...mockData.categories[index],
                      name,
                      color,
                      icon,
                      isDefault
                    };
                  }

                  if (success) {
                    success(mockTx, { rowsAffected: index !== -1 ? 1 : 0 });
                  }
                } else if (sql.includes('budgets')) {
                  const [categoryId, amount, month, year, id] = params;
                  const index = mockData.budgets.findIndex((b: any) => b.id === id);
                  if (index !== -1) {
                    mockData.budgets[index] = {
                      ...mockData.budgets[index],
                      categoryId,
                      amount,
                      month,
                      year
                    };
                  }

                  if (success) {
                    success(mockTx, { rowsAffected: index !== -1 ? 1 : 0 });
                  }
                }
              } else if (sql.includes('DELETE FROM')) {
                // Handle DELETE statements
                if (sql.includes('transactions')) {
                  const id = params[0];
                  const initialLength = mockData.transactions.length;
                  mockData.transactions = mockData.transactions.filter((t: any) => t.id !== id);
                  const rowsAffected = initialLength - mockData.transactions.length;

                  if (success) {
                    success(mockTx, { rowsAffected });
                  }
                } else if (sql.includes('categories')) {
                  const id = params[0];
                  const initialLength = mockData.categories.length;
                  mockData.categories = mockData.categories.filter((c: any) => c.id !== id);
                  const rowsAffected = initialLength - mockData.categories.length;

                  if (success) {
                    success(mockTx, { rowsAffected });
                  }
                } else if (sql.includes('budgets')) {
                  const id = params[0];
                  const initialLength = mockData.budgets.length;
                  mockData.budgets = mockData.budgets.filter((b: any) => b.id !== id);
                  const rowsAffected = initialLength - mockData.budgets.length;

                  if (success) {
                    success(mockTx, { rowsAffected });
                  }
                }
              }

            } catch (err) {
              console.error('Mock DB error:', err);
              if (error) {
                error(mockTx, err);
              } else if (errorCallback) {
                errorCallback(err);
              }
            }
          }
        };

        try {
          callback(mockTx);
          if (successCallback) successCallback();
        } catch (err) {
          if (errorCallback) {
            errorCallback(err);
          }
        }
      }
    };
  }
} else {
  // Native environment
  db = SQLite.openDatabaseSync('flow.db');
}

export const initDatabase = () => {
  return new Promise<void>((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp INTEGER NOT NULL,
            amount REAL NOT NULL,
            type TEXT NOT NULL,
            category TEXT NOT NULL,
            note TEXT
          );`
        );

        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            color TEXT NOT NULL,
            icon TEXT,
            isDefault BOOLEAN DEFAULT 0
          );`
        );

        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS budgets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            categoryId INTEGER NOT NULL,
            amount REAL NOT NULL,
            month INTEGER NOT NULL,
            year INTEGER NOT NULL,
            FOREIGN KEY (categoryId) REFERENCES categories (id)
          );`
        );
      },
      (error: any) => {
        console.log('Error creating tables:', error);
        reject(error);
      },
      () => {
        console.log('Tables created successfully');
        resolve();
      }
    );
  });
};

export const initializeDefaultCategories = async () => {
  const defaultCategories = [
    { name: 'Food', color: '#FF6B6B', isDefault: true },
    { name: 'Transport', color: '#4ECDC4', isDefault: true },
    { name: 'Shopping', color: '#45B7D1', isDefault: true },
    { name: 'Entertainment', color: '#96CEB4', isDefault: true },
    { name: 'Bills', color: '#FFEAA7', isDefault: true },
    { name: 'Health', color: '#DDA0DD', isDefault: true },
    { name: 'Others', color: '#95A5A6', isDefault: true },
  ];

  // Check if default categories already exist
  const existingCategories = await new Promise<any[]>((resolve, reject) => {
    db.transaction(
      (tx: any) => {
        tx.executeSql(
          'SELECT COUNT(*) as count FROM categories WHERE isDefault = 1',
          [],
          (_: any, { rows }: { rows: any }) => {
            resolve([{ count: rows.item(0)?.count || 0 }]);
          },
          (_: any, error: any) => {
            console.log('Error checking default categories:', error);
            reject(error);
            return false;
          }
        );
      }
    );
  });

  if (existingCategories[0].count === 0) {
    for (const category of defaultCategories) {
      await new Promise<void>((resolve, reject) => {
        db.transaction(
          (tx: any) => {
            tx.executeSql(
              'INSERT INTO categories (name, color, icon, isDefault) VALUES (?, ?, ?, ?)',
              [category.name, category.color, null, category.isDefault ? 1 : 0],
              () => resolve(),
              (_: any, error: any) => {
                console.log('Error inserting default category:', error);
                reject(error);
                return false;
              }
            );
          }
        );
      });
    }
  }
};

export default db;

