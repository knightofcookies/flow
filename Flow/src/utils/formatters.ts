export const formatDate = (date: Date): string => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
};

// Currency formatting is now handled by the CurrencyContext
// This function is kept for backward compatibility but should be replaced with the context
export const formatCurrencyLegacy = (amount: number): string => {
  return `₹${amount.toFixed(2)}`;
};