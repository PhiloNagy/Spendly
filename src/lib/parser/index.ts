import { ParsedTransaction, TransactionType, RecurrenceFrequency } from '@/types';

// Currency patterns and mappings
const CURRENCY_PATTERNS = {
  symbols: ['$', '€', '£', '¥', '₹', '₺', '₽', '₩', '₴', '₦', '₨', '₫', '₡', '₲', '₱', '₭', '₮', '₵', '₸'],
  words: {
    'dollar': 'USD',
    'dollars': 'USD',
    'euro': 'EUR',
    'euros': 'EUR',
    'pound': 'GBP',
    'pounds': 'GBP',
    'yen': 'JPY',
    'rupee': 'INR',
    'lira': 'TRY',
    'ruble': 'RUB',
    'won': 'KRW',
    'hryvnia': 'UAH',
    'naira': 'NGN',
    'pkr': 'PKR',
    'dong': 'VND',
    'colon': 'CRC',
    'guarani': 'PYG',
    'peso': 'PHP',
    'kip': 'LAK',
    'tugrik': 'MNT',
    'cedi': 'GHS',
    'tenge': 'KZT',
    'som': 'KGS'
  }
};

// Account type patterns
const ACCOUNT_PATTERNS = {
  cash: ['cash', 'money', 'physical'],
  bank: ['bank', 'account', 'checking', 'savings'],
  credit_card: ['visa', 'mastercard', 'credit', 'card', 'amex'],
  wallet: ['wallet', 'purse'],
  digital_wallet: ['paypal', 'venmo', 'cashapp', 'zelle', 'apple pay', 'google pay']
};

// Category keywords mapping
const CATEGORY_KEYWORDS = {
  'Food & Drinks': ['coffee', 'lunch', 'dinner', 'breakfast', 'food', 'drink', 'restaurant', 'cafe', 'bar', 'pizza', 'burger', 'meal'],
  'Groceries': ['groceries', 'grocery', 'supermarket', 'carrefour', 'walmart', 'target', 'whole foods', 'trader joe'],
  'Transport': ['uber', 'lyft', 'taxi', 'bus', 'train', 'metro', 'subway', 'gas', 'fuel', 'petrol', 'parking', 'transport', 'commute'],
  'Shopping': ['shopping', 'clothes', 'shoes', 'zara', 'h&m', 'nike', 'amazon', 'store', 'mall', 'retail'],
  'Bills & Utilities': ['bill', 'utility', 'electricity', 'water', 'gas bill', 'internet', 'phone', 'mobile', 'cable'],
  'Rent': ['rent', 'lease', 'housing', 'apartment', 'house'],
  'Health & Pharmacy': ['medicine', 'pharmacy', 'doctor', 'hospital', 'health', 'medical', 'drug'],
  'Entertainment': ['movie', 'cinema', 'concert', 'game', 'netflix', 'spotify', 'entertainment', 'fun'],
  'Education': ['education', 'course', 'book', 'tuition', 'school', 'university', 'college'],
  'Gifts': ['gift', 'present', 'birthday', 'holiday'],
  'Travel': ['travel', 'flight', 'hotel', 'vacation', 'trip', 'airbnb', 'booking'],
  'Subscriptions': ['subscription', 'membership', 'recurring', 'monthly'],
  'Personal Care': ['haircut', 'salon', 'spa', 'gym', 'personal care'],
  'Family': ['family', 'kids', 'childcare', 'baby'],
  'Miscellaneous': ['misc', 'other', 'miscellaneous'],
  'Salary': ['salary', 'paycheck', 'wage', 'income'],
  'Freelance': ['freelance', 'contract', 'gig', 'side hustle'],
  'Business': ['business', 'revenue', 'sales'],
  'Gift Received': ['gift received', 'present received', 'bonus'],
  'Refund': ['refund', 'return', 'money back'],
  'Investment': ['investment', 'dividend', 'interest', 'stocks'],
  'Other Income': ['other income', 'extra money'],
  'Internal Transfer': ['transfer', 'move', 'send', 'received from', 'gave to']
};

// Transaction type indicators
const TRANSACTION_TYPE_INDICATORS = {
  expense: ['spent', 'paid', 'bought', 'cost', 'expense', 'purchase', 'shopping', 'dinner', 'lunch', 'coffee'],
  income: ['received', 'got', 'earned', 'income', 'salary', 'paid me', 'bonus', 'refund'],
  transfer: ['transfer', 'moved', 'sent', 'from', 'to', 'between']
};

// Date patterns
const DATE_PATTERNS = {
  today: ['today', 'now'],
  yesterday: ['yesterday'],
  tomorrow: ['tomorrow'],
  thisWeek: ['this week', 'week'],
  lastWeek: ['last week'],
  thisMonth: ['this month', 'month'],
  lastMonth: ['last month'],
  daysOfWeek: {
    'monday': 1,
    'tuesday': 2,
    'wednesday': 3,
    'thursday': 4,
    'friday': 5,
    'saturday': 6,
    'sunday': 0
  }
};

// Recurrence patterns
const RECURRENCE_PATTERNS = {
  daily: ['daily', 'every day', 'each day'],
  weekly: ['weekly', 'every week', 'each week', 'weekly'],
  monthly: ['monthly', 'every month', 'each month', 'monthly'],
  yearly: ['yearly', 'every year', 'each year', 'annually', 'annual'],
  custom: {
    patterns: ['every', 'each'],
    units: ['day', 'week', 'month', 'year']
  }
};

// Amount extraction patterns
const AMOUNT_PATTERNS = [
  /\$?(\d+(?:,\d{3})*(?:\.\d{2})?)/g,
  /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(dollar|dollars|euro|euros|pound|pounds|yen|rupee|rupees)/gi,
  /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(cents|cent)/gi
];

export class TransactionParser {
  private categories: string[];
  private accounts: string[];

  constructor(categories: string[] = [], accounts: string[] = []) {
    this.categories = categories;
    this.accounts = accounts;
  }

  updateData(categories: string[], accounts: string[]) {
    this.categories = categories;
    this.accounts = accounts;
  }

  parse(input: string): ParsedTransaction {
    const cleanInput = input.toLowerCase().trim();
    
    const result: ParsedTransaction = {
      type: 'expense',
      confidence: 0,
      fieldConfidence: {},
      unparsedText: ''
    };

    // Extract amount
    const amountResult = this.extractAmount(cleanInput);
    if (amountResult.amount) {
      result.amount = amountResult.amount;
      result.confidence += 0.3;
      result.fieldConfidence.amount = amountResult.confidence;
    }

    // Extract currency
    const currencyResult = this.extractCurrency(cleanInput);
    if (currencyResult.currency) {
      result.currency = currencyResult.currency;
      result.confidence += 0.1;
      result.fieldConfidence.currency = currencyResult.confidence;
    }

    // Determine transaction type
    const typeResult = this.determineTransactionType(cleanInput);
    result.type = typeResult.type;
    result.confidence += typeResult.confidence;
    result.fieldConfidence.type = typeResult.confidence;

    // Extract category
    const categoryResult = this.extractCategory(cleanInput);
    if (categoryResult.category) {
      result.category = categoryResult.category;
      result.confidence += 0.2;
      result.fieldConfidence.category = categoryResult.confidence;
    }

    // Extract merchant
    const merchantResult = this.extractMerchant(cleanInput);
    if (merchantResult.merchant) {
      result.merchant = merchantResult.merchant;
      result.confidence += 0.1;
      result.fieldConfidence.merchant = merchantResult.confidence;
    }

    // Extract account
    const accountResult = this.extractAccount(cleanInput);
    if (accountResult.account) {
      result.account = accountResult.account;
      result.confidence += 0.1;
      result.fieldConfidence.account = accountResult.confidence;
    }

    // Extract destination account for transfers
    if (result.type === 'transfer') {
      const toAccountResult = this.extractToAccount(cleanInput);
      if (toAccountResult.account) {
        result.toAccount = toAccountResult.account;
        result.confidence += 0.1;
        result.fieldConfidence.toAccount = toAccountResult.confidence;
      }
    }

    // Extract date
    const dateResult = this.extractDate(cleanInput);
    if (dateResult.date) {
      result.date = dateResult.date;
      result.confidence += 0.1;
      result.fieldConfidence.date = dateResult.confidence;
    }

    // Extract recurrence
    const recurrenceResult = this.extractRecurrence(cleanInput);
    if (recurrenceResult.recurrence) {
      result.recurrence = recurrenceResult.recurrence;
      result.confidence += 0.1;
      result.fieldConfidence.recurrence = recurrenceResult.confidence;
    }

    // Extract note (remaining text)
    const noteResult = this.extractNote(cleanInput, result);
    if (noteResult.note) {
      result.note = noteResult.note;
      result.confidence += 0.05;
      result.fieldConfidence.note = noteResult.confidence;
    }

    // Normalize confidence
    result.confidence = Math.min(result.confidence, 1);

    return result;
  }

  private extractAmount(input: string): { amount?: number; confidence: number } {
    for (const pattern of AMOUNT_PATTERNS) {
      const matches = input.match(pattern);
      if (matches) {
        for (const match of matches) {
          const cleanMatch = match.replace(/[^\d.,]/g, '');
          const amount = parseFloat(cleanMatch.replace(/,/g, ''));
          
          if (!isNaN(amount) && amount > 0) {
            return { amount, confidence: 0.9 };
          }
        }
      }
    }

    // Try to extract numbers without currency symbols
    const numberPattern = /(\d+(?:,\d{3})*(?:\.\d{2})?)/g;
    const matches = input.match(numberPattern);
    if (matches && matches.length > 0) {
      const amount = parseFloat(matches[0].replace(/,/g, ''));
      if (!isNaN(amount) && amount > 0 && amount < 1000000) {
        return { amount, confidence: 0.6 };
      }
    }

    return { confidence: 0 };
  }

  private extractCurrency(input: string): { currency?: string; confidence: number } {
    // Check for currency symbols
    for (const symbol of CURRENCY_PATTERNS.symbols) {
      if (input.includes(symbol)) {
        const currencyMap: Record<string, string> = {
          '$': 'USD',
          '€': 'EUR',
          '£': 'GBP',
          '¥': 'JPY',
          '₹': 'INR',
          '₺': 'TRY',
          '₽': 'RUB',
          '₩': 'KRW',
          '₴': 'UAH',
          '₦': 'NGN',
          '₨': 'PKR',
          '₫': 'VND',
          '₡': 'CRC',
          '₲': 'PYG',
          '₱': 'PHP',
          '₭': 'LAK',
          '₮': 'MNT',
          '₵': 'GHS',
          '₸': 'KZT'
        };
        return { currency: currencyMap[symbol] || symbol, confidence: 0.9 };
      }
    }

    // Check for currency words
    for (const [word, currency] of Object.entries(CURRENCY_PATTERNS.words)) {
      if (input.includes(word)) {
        return { currency, confidence: 0.8 };
      }
    }

    return { confidence: 0 };
  }

  private determineTransactionType(input: string): { type: TransactionType; confidence: number } {
    // Check for explicit transfer indicators
    if (this.hasAnyKeyword(input, TRANSACTION_TYPE_INDICATORS.transfer)) {
      return { type: 'transfer', confidence: 0.8 };
    }

    // Check for income indicators
    if (this.hasAnyKeyword(input, TRANSACTION_TYPE_INDICATORS.income)) {
      return { type: 'income', confidence: 0.8 };
    }

    // Check for expense indicators
    if (this.hasAnyKeyword(input, TRANSACTION_TYPE_INDICATORS.expense)) {
      return { type: 'expense', confidence: 0.8 };
    }

    // Default to expense for safety
    return { type: 'expense', confidence: 0.3 };
  }

  private extractCategory(input: string): { category?: string; confidence: number } {
    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
      for (const keyword of keywords) {
        if (input.includes(keyword)) {
          return { category, confidence: 0.8 };
        }
      }
    }

    // Check against user's custom categories
    for (const category of this.categories) {
      if (input.includes(category.toLowerCase())) {
        return { category, confidence: 0.9 };
      }
    }

    return { confidence: 0 };
  }

  private extractMerchant(input: string): { merchant?: string; confidence: number } {
    // Common merchant patterns
    const merchantPatterns = [
      /(?:at|from|in)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g,
      /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:store|shop|cafe|restaurant)/g
    ];

    for (const pattern of merchantPatterns) {
      const matches = input.match(pattern);
      if (matches) {
        for (const match of matches) {
          const merchant = match.replace(/(?:at|from|in)\s+/i, '').trim();
          if (merchant.length > 2 && merchant.length < 50) {
            return { merchant, confidence: 0.7 };
          }
        }
      }
    }

    return { confidence: 0 };
  }

  private extractAccount(input: string): { account?: string; confidence: number } {
    // Check against user's accounts
    for (const account of this.accounts) {
      if (input.includes(account.toLowerCase())) {
        return { account, confidence: 0.9 };
      }
    }

    // Check account type patterns
    for (const [accountType, keywords] of Object.entries(ACCOUNT_PATTERNS)) {
      for (const keyword of keywords) {
        if (input.includes(keyword)) {
          return { account: accountType, confidence: 0.7 };
        }
      }
    }

    return { confidence: 0 };
  }

  private extractToAccount(input: string): { account?: string; confidence: number } {
    // Look for "to account" patterns
    const toPatterns = [
      /to\s+(\w+)/gi,
      /into\s+(\w+)/gi
    ];

    for (const pattern of toPatterns) {
      const matches = input.match(pattern);
      if (matches) {
        for (const match of matches) {
          const account = match.replace(/(?:to|into)\s+/i, '').trim();
          
          // Check against user's accounts
          for (const userAccount of this.accounts) {
            if (userAccount.toLowerCase() === account.toLowerCase()) {
              return { account: userAccount, confidence: 0.9 };
            }
          }
        }
      }
    }

    return { confidence: 0 };
  }

  private extractDate(input: string): { date?: string; confidence: number } {
    // Check for relative dates
    for (const [dateType, keywords] of Object.entries(DATE_PATTERNS)) {
      if (typeof keywords === 'object' && !Array.isArray(keywords)) {
        continue; // Skip daysOfWeek for now
      }
      
      for (const keyword of keywords as string[]) {
        if (input.includes(keyword)) {
          return { date: dateType, confidence: 0.8 };
        }
      }
    }

    // Check for days of the week
    for (const [day, dayNumber] of Object.entries(DATE_PATTERNS.daysOfWeek)) {
      if (input.includes(day)) {
        return { date: `last ${day}`, confidence: 0.7 };
      }
    }

    return { confidence: 0 };
  }

  private extractRecurrence(input: string): { recurrence?: { frequency: RecurrenceFrequency; interval?: number }; confidence: number } {
    for (const [frequency, keywords] of Object.entries(RECURRENCE_PATTERNS)) {
      if (typeof keywords === 'object' && !Array.isArray(keywords)) {
        continue; // Skip custom patterns for now
      }
      
      for (const keyword of keywords as string[]) {
        if (input.includes(keyword)) {
          return { 
            recurrence: { frequency: frequency as RecurrenceFrequency }, 
            confidence: 0.8 
          };
        }
      }
    }

    // Check for custom patterns like "every 2 weeks"
    const customPattern = /every\s+(\d+)\s+(day|week|month|year)/gi;
    const matches = input.match(customPattern);
    if (matches) {
      for (const match of matches) {
        const parts = match.match(/every\s+(\d+)\s+(day|week|month|year)/i);
        if (parts) {
          const interval = parseInt(parts[1]);
          const unit = parts[2];
          
          const frequencyMap: Record<string, RecurrenceFrequency> = {
            'day': 'daily',
            'week': 'weekly', 
            'month': 'monthly',
            'year': 'yearly'
          };
          
          return {
            recurrence: {
              frequency: frequencyMap[unit],
              interval
            },
            confidence: 0.8
          };
        }
      }
    }

    return { confidence: 0 };
  }

  private extractNote(input: string, parsedResult: ParsedTransaction): { note?: string; confidence: number } {
    let note = input;

    // Remove parsed parts
    if (parsedResult.amount) {
      note = note.replace(parsedResult.amount.toString(), '');
    }
    
    if (parsedResult.currency) {
      note = note.replace(parsedResult.currency.toLowerCase(), '');
    }
    
    if (parsedResult.category) {
      note = note.replace(parsedResult.category.toLowerCase(), '');
    }
    
    if (parsedResult.merchant) {
      note = note.replace(parsedResult.merchant.toLowerCase(), '');
    }
    
    if (parsedResult.account) {
      note = note.replace(parsedResult.account.toLowerCase(), '');
    }
    
    if (parsedResult.toAccount) {
      note = note.replace(parsedResult.toAccount.toLowerCase(), '');
    }

    // Remove common transaction words
    const commonWords = ['spent', 'paid', 'bought', 'received', 'got', 'transfer', 'from', 'to', 'at', 'in', 'on'];
    for (const word of commonWords) {
      note = note.replace(new RegExp(`\\b${word}\\b`, 'g'), '');
    }

    note = note.trim();
    
    if (note.length > 0 && note.length < 100) {
      return { note, confidence: 0.6 };
    }

    return { confidence: 0 };
  }

  private hasAnyKeyword(input: string, keywords: string[]): boolean {
    return keywords.some(keyword => input.includes(keyword));
  }

  // Utility method to convert relative dates to actual dates
  static resolveRelativeDate(dateString: string): Date {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (dateString) {
      case 'today':
        return today;
      case 'yesterday':
        return new Date(today.getTime() - 24 * 60 * 60 * 1000);
      case 'tomorrow':
        return new Date(today.getTime() + 24 * 60 * 60 * 1000);
      case 'this week':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        return startOfWeek;
      case 'last week':
        const startOfLastWeek = new Date(today);
        startOfLastWeek.setDate(today.getDate() - today.getDay() - 7);
        return startOfLastWeek;
      case 'this month':
        return new Date(now.getFullYear(), now.getMonth(), 1);
      case 'last month':
        return new Date(now.getFullYear(), now.getMonth() - 1, 1);
      default:
        // Handle "last [day]" patterns
        if (dateString.startsWith('last ')) {
          const dayName = dateString.replace('last ', '');
          const dayNumber = DATE_PATTERNS.daysOfWeek[dayName as keyof typeof DATE_PATTERNS.daysOfWeek];
          if (dayNumber !== undefined) {
            const lastWeekDay = new Date(today);
            lastWeekDay.setDate(today.getDate() - today.getDay() - 7 + dayNumber);
            return lastWeekDay;
          }
        }
        return today;
    }
  }
}

// Export singleton instance
export const transactionParser = new TransactionParser();
