// Error handling utilities for the Flow app

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class DatabaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseError';
  }
}

export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

export class AppError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'AppError';
  }
}

// Validation functions
export const validateAmount = (amount: string): number => {
  const numAmount = parseFloat(amount);

  if (isNaN(numAmount) || numAmount <= 0) {
    throw new ValidationError('Amount must be a positive number');
  }

  if (numAmount > 10000000) { // 1 crore
    throw new ValidationError('Amount seems too high. Please verify the value.');
  }

  return numAmount;
};

export const validateCategory = (category: string, availableCategories: string[]): boolean => {
  if (!category || category.trim() === '') {
    throw new ValidationError('Category is required');
  }

  if (!availableCategories.includes(category)) {
    throw new ValidationError(`Invalid category: ${category}`);
  }

  return true;
};

export const validateNote = (note: string): boolean => {
  if (note && note.length > 500) {
    throw new ValidationError('Note is too long. Maximum 500 characters allowed.');
  }

  return true;
};

export const validateCurrency = (currency: string): boolean => {
  const validCurrencies = ['INR', 'USD', 'EUR', 'GBP', 'JPY'];
  if (!validCurrencies.includes(currency)) {
    throw new ValidationError(`Invalid currency: ${currency}. Valid options: ${validCurrencies.join(', ')}`);
  }

  return true;
};

export const validateColor = (color: string): boolean => {
  if (!color || !/^#[0-9A-F]{6}$/i.test(color)) {
    throw new ValidationError('Invalid color format. Use hex format (e.g., #FF6B6B)');
  }
  return true;
};

// Generic error handler
export const handleAppError = (error: any, context: string = 'Application'): string => {
  console.error(`${context} Error:`, error);

  if (error instanceof AppError) {
    return error.message;
  } else if (error instanceof ValidationError) {
    return error.message;
  } else if (error instanceof DatabaseError) {
    return 'Database error occurred. Please try again.';
  } else if (error instanceof NetworkError) {
    return 'Network error occurred. Please check your connection.';
  } else if (error.message) {
    return error.message;
  } else {
    return 'An unexpected error occurred. Please try again.';
  }
};

// Error logging utility
export const logError = (error: any, context: string = 'Application') => {
  console.error(`[${new Date().toISOString()}] ${context} Error:`, {
    message: error.message,
    stack: error.stack,
    ...(error.code && { code: error.code }),
    ...(error.status && { status: error.status })
  });
};

// Safe error wrapper for async operations
export const safeAsyncOperation = async <T>(
  operation: () => Promise<T>,
  onError?: (error: any) => void
): Promise<T | null> => {
  try {
    return await operation();
  } catch (error) {
    if (onError) {
      onError(error);
    } else {
      logError(error, 'safeAsyncOperation');
    }
    return null;
  }
};