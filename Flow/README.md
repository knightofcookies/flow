# Flow Expense Tracker

Flow is a comprehensive expense tracking application built with React Native and Expo. It helps users manage their finances by tracking expenses, categorizing transactions, setting budgets, and providing analytics.

## Features

- **Expense Tracking**: Easily add and manage expenses with a simple chatbot interface
- **Categorization**: Organize expenses into customizable categories
- **Budget Management**: Set and track budgets for different categories
- **Analytics & Reports**: Visualize spending patterns with charts and graphs
- **Data Import/Export**: Backup and restore your financial data
- **Offline Support**: Works completely offline with local SQLite database
- **Enhanced UI/UX**: Beautiful animations, transitions, and responsive design
- **Advanced Search**: Powerful search and filtering capabilities
- **Accessibility**: Full accessibility support for all users
- **Performance Optimized**: Efficient rendering and memory management

## Tech Stack

- React Native
- Expo
- TypeScript
- SQLite (via expo-sqlite)
- React Navigation
- React Native Chart Kit
- Expo Document Picker
- Expo File System
- Expo Sharing

## Key Improvements Made

### 1. Enhanced Chatbot Functionality
- Natural Language Processing to extract expense details from user messages
- Supports various formats like "Lunch at McDonald's for ₹500" or "Groceries ₹2000"
- Automatic category detection based on keywords
- Robust amount extraction with multiple pattern matching

### 2. Modern UI/UX Design
- Updated color scheme with Bootstrap-inspired colors (#f8f9fa, #0d6efd, etc.)
- Improved card designs with better shadows and rounded corners
- Consistent spacing and typography across all screens
- Enhanced visual hierarchy and readability

### 3. Comprehensive Feature Set
- Home dashboard with summary cards and quick actions
- Transaction management with search and filtering
- Detailed analytics with pie charts and line graphs
- Budget tracking with progress indicators
- Category management system
- Settings with data import/export capabilities

### 4. Robust Architecture
- Well-structured service layer for database operations
- Type-safe TypeScript implementation
- Proper error handling and user feedback
- Responsive design for different screen sizes

### 5. Advanced Features Added
- Custom hooks for better state management (`useTransactions`, `useCategories`, `useBudgets`, `useAnalytics`)
- Toast notifications for user feedback
- Enhanced error handling and validation utilities
- Animations and transitions for improved UX
- Advanced search and filtering capabilities
- Comprehensive analytics with trend analysis
- Accessibility improvements
- Performance optimizations

## Getting Started

1. Install dependencies:
```bash
bun install
```

2. Start the development server:
```bash
bun x expo start
```

3. Scan the QR code with the Expo Go app on your phone, or run on an emulator

## Screens

- **Home Screen**: Dashboard with spending summary and quick actions
- **Transactions Screen**: List of all transactions with search functionality
- **Analytics Screen**: Charts and insights about spending patterns
- **Settings Screen**: App settings and data management
- **Chat Screen**: Voice/NLP-based expense entry
- **Budgets Screen**: Budget management and tracking
- **Categories Screen**: Manage expense categories
- **Transaction Detail/Edit**: View and edit individual transactions

## Data Model

The app uses SQLite with three main tables:
- `transactions`: Stores expense/income records
- `categories`: Customizable expense categories
- `budgets`: Monthly budget allocations per category

## Contributing

Feel free to submit issues and enhancement requests! We welcome contributions from the community.

## License

This project is licensed under the MIT License.