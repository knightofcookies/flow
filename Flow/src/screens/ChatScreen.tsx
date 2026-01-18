import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { insertTransaction } from '../services/transactionService';
import { getAllCategories } from '../services/categoryService';
import { Category, Transaction } from '../types';

const ChatScreen = ({ navigation }: any) => {
  const [message, setMessage] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<{id: number, text: string, sender: 'user' | 'bot'}[]>([
    { id: 1, text: "👋 Hi! I'm your smart expense assistant. Just describe your expense and I'll automatically categorize and record it for you!", sender: 'bot' },
    { id: 2, text: "💡 Examples:\n• \"Lunch at McDonald's for ₹500\"\n• \"Petrol ₹2000\"\n• \"Movie tickets ₹600\"\n• \"Groceries ₹3500 paid with cash\"", sender: 'bot' }
  ]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const cats = await getAllCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  // Enhanced function to parse user message and extract expense details using AI-like approach
  const parseExpenseMessage = (msg: string): { amount: number | null, category: string, note: string } => {
    // Convert to lowercase for easier processing
    const lowerMsg = msg.toLowerCase();

    // Extract amount using various patterns with priority
    let amount: number | null = null;
    const amountPatterns = [
      /(?:rs\.?\s*|₹\s*|rupees?\s*|inr\s*)(\d+(?:,\d{3})*(?:\.\d{2})?)/i,  // Matches ₹500, Rs. 500, rupees 500
      /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:rs\.?|₹|rupees?|inr)/i,  // Matches 500 ₹, 500 rupees
      /for\s+(\d+(?:,\d{3})*(?:\.\d{2})?)/i,                       // Matches "for 500"
      /paid\s+(\d+(?:,\d{3})*(?:\.\d{2})?)/i,                      // Matches "paid 500"
      /costs?\s+(\d+(?:,\d{3})*(?:\.\d{2})?)/i,                    // Matches "cost 500" or "costs 500"
      /(\d+(?:,\d{3})*(?:\.\d{2})?)/                               // General number extraction
    ];

    for (const pattern of amountPatterns) {
      const match = msg.replace(/,/g, '').match(pattern); // Remove commas for parsing
      if (match && match[1]) {
        const parsedAmount = parseFloat(match[1].replace(/,/g, ''));
        if (!isNaN(parsedAmount) && parsedAmount > 0) {
          amount = parsedAmount;
          break;
        }
      }
    }

    // Enhanced category detection with fuzzy matching
    let category = 'Others'; // Default category
    let bestMatchScore = 0;

    for (const cat of categories) {
      // Exact match
      if (lowerMsg.includes(cat.name.toLowerCase())) {
        category = cat.name;
        break;
      }

      // Partial match scoring
      const words = lowerMsg.split(/\s+/);
      let score = 0;

      // Check if any word in the message contains the category name
      for (const word of words) {
        if (word.includes(cat.name.toLowerCase()) || cat.name.toLowerCase().includes(word)) {
          score += 2;
        }

        // Common synonyms mapping
        const synonyms: Record<string, string[]> = {
          'Food': ['food', 'meal', 'lunch', 'dinner', 'breakfast', 'snack', 'restaurant', 'cafe', 'eat'],
          'Transport': ['transport', 'bus', 'train', 'taxi', 'fuel', 'gas', 'uber', 'ola', 'metro', 'auto'],
          'Shopping': ['shop', 'buy', 'purchase', 'store', 'market', 'retail', 'clothes', 'clothing'],
          'Entertainment': ['movie', 'cinema', 'game', 'play', 'fun', 'party', 'event', 'concert'],
          'Bills': ['bill', 'electricity', 'water', 'internet', 'phone', 'rent', 'emi', 'subscription'],
          'Health': ['medicine', 'doctor', 'hospital', 'pharmacy', 'health', 'medical'],
        };

        if (synonyms[cat.name] && synonyms[cat.name].some(syn => word.includes(syn) || syn.includes(word))) {
          score += 3;
        }
      }

      if (score > bestMatchScore) {
        bestMatchScore = score;
        category = cat.name;
      }
    }

    // Extract note (the part of the message that's not the amount)
    let note = msg.trim();
    if (amount !== null) {
      // Remove amount mentions from the note
      const amountRegex = new RegExp(`(?:rs\\.?|₹|rupees?|inr)\\s*${amount}`, 'gi');
      note = note.replace(amountRegex, '').trim();

      // Also remove "for amount" patterns
      const forAmountRegex = new RegExp(`for\\s+${amount}`, 'gi');
      note = note.replace(forAmountRegex, '').trim();

      // Remove "paid amount" patterns
      const paidAmountRegex = new RegExp(`paid\\s+${amount}`, 'gi');
      note = note.replace(paidAmountRegex, '').trim();
    }

    // Clean up extra spaces
    note = note.replace(/\s+/g, ' ').trim();

    // If note is empty, use the original message
    if (!note) {
      note = msg.trim();
    }

    return { amount, category, note };
  };

  const handleSendMessage = async () => {
    if (!message.trim()) {
      setError('Please enter a message');
      return;
    }

    // Add user message to chat history
    const userMessageId = Date.now();
    setChatHistory(prev => [...prev, { id: userMessageId, text: message, sender: 'user' }]);

    setLoading(true);
    setError(null);

    try {
      // Parse the user message to extract expense details
      const { amount, category, note } = parseExpenseMessage(message);

      if (amount === null) {
        // If we couldn't extract an amount, ask the user for it
        setChatHistory(prev => [...prev, {
          id: Date.now(),
          text: "I couldn't detect an amount in your message. Please include the amount (e.g., 'Lunch ₹500' or 'Dinner for ₹750')",
          sender: 'bot'
        }]);
        setMessage('');
        setLoading(false);
        return;
      }

      // Create the transaction
      const newTransaction: Omit<Transaction, 'id'> = {
        timestamp: Date.now(),
        amount,
        type: 'expense',
        category,
        note: note || message, // Use extracted note or original message if none
      };

      await insertTransaction(newTransaction);

      // Add success message to chat history
      setChatHistory(prev => [...prev, {
        id: Date.now(),
        text: `✅ Expense added:\n• Category: ${category}\n• Amount: ₹${amount.toFixed(2)}\n• Note: ${note || message}`,
        sender: 'bot'
      }]);

      setMessage('');
    } catch (error: any) {
      console.error('Error adding transaction:', error);
      const errorMessage = error.message || 'Sorry, I could not add your expense. Please try again.';
      setChatHistory(prev => [...prev, {
        id: Date.now(),
        text: `❌ ${errorMessage}`,
        sender: 'bot'
      }]);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = (item: {id: number, text: string, sender: 'user' | 'bot'}) => {
    const isBot = item.sender === 'bot';
    return (
      <View
        key={item.id}
        style={[
          styles.messageBubble,
          isBot ? styles.botMessage : styles.userMessage
        ]}
      >
        <Text style={isBot ? styles.botText : styles.userText}>{item.text}</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.chatContainer}
        ref={(ref) => {
          // Auto-scroll to bottom when messages change
          if (ref) {
            setTimeout(() => ref.scrollToEnd({ animated: true }), 100);
          }
        }}
      >
        {chatHistory.map(renderMessage)}

        {loading && (
          <View style={[styles.messageBubble, styles.botMessage]}>
            <Text style={styles.botText}>Processing...</Text>
          </View>
        )}
      </ScrollView>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={message}
          onChangeText={setMessage}
          placeholder="Describe your expense..."
          multiline
          onSubmitEditing={handleSendMessage}
        />
        <TouchableOpacity
          style={[styles.sendButton, loading && styles.disabledButton]}
          onPress={handleSendMessage}
          disabled={loading}
        >
          <Text style={styles.sendButtonText}>{loading ? '...' : 'Add'}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  chatContainer: {
    flex: 1,
    padding: 16,
  },
  messageBubble: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    maxWidth: '80%',
  },
  botMessage: {
    backgroundColor: '#2196F3',
    alignSelf: 'flex-start',
  },
  userMessage: {
    backgroundColor: '#fff',
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  botText: {
    color: '#fff',
    fontSize: 16,
  },
  userText: {
    color: '#333',
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: '#bbdefb',
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    padding: 12,
    marginHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default ChatScreen;