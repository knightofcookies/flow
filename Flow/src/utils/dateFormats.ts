// Date formatting utilities for the Flow app

export interface DateFormatOption {
  id: string;
  label: string;
  example: string;
}

export const DATE_FORMAT_OPTIONS: DateFormatOption[] = [
  {
    id: 'dd-mm-yyyy',
    label: 'DD-MM-YYYY',
    example: '01-12-2023'
  },
  {
    id: 'mm-dd-yyyy',
    label: 'MM-DD-YYYY',
    example: '12-01-2023'
  },
  {
    id: 'yyyy-mm-dd',
    label: 'YYYY-MM-DD',
    example: '2023-12-01'
  },
  {
    id: 'dd-mmm-yyyy',
    label: 'DD-MMM-YYYY',
    example: '01-Dec-2023'
  },
  {
    id: 'mmm-dd-yyyy',
    label: 'MMM-DD-YYYY',
    example: 'Dec-01-2023'
  }
];

export const formatDate = (date: Date, format: string = 'dd-mm-yyyy'): string => {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear().toString();
  const monthAbbr = date.toLocaleString('default', { month: 'short' });

  switch (format) {
    case 'dd-mm-yyyy':
      return `${day}-${month}-${year}`;
    case 'mm-dd-yyyy':
      return `${month}-${day}-${year}`;
    case 'yyyy-mm-dd':
      return `${year}-${month}-${day}`;
    case 'dd-mmm-yyyy':
      return `${day}-${monthAbbr}-${year}`;
    case 'mmm-dd-yyyy':
      return `${monthAbbr}-${day}-${year}`;
    default:
      return `${day}-${month}-${year}`;
  }
};

export const formatDateTime = (date: Date, dateFormat: string = 'dd-mm-yyyy'): string => {
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${formatDate(date, dateFormat)} ${time}`;
};

// Legacy format for compatibility
export const formatLegacyDate = (date: Date): string => {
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