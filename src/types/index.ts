export type TransactionType = 'expense' | 'income' | 'transfer';

export type AccountType = 'cash' | 'bank' | 'credit_card' | 'wallet' | 'savings' | 'digital_wallet';

export type CategoryType = 'expense' | 'income' | 'transfer';

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

export type TransactionSource = 'manual' | 'voice' | 'text' | 'import' | 'generated';

export interface UserPreferences {
  id?: string;
  currency: string;
  theme: 'light' | 'dark' | 'system';
  defaultAccountId?: string;
  speechEnabled: boolean;
  parserSettings: {
    confidenceThreshold: number;
    autoConfirm: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Account {
  id?: string;
  name: string;
  type: AccountType;
  currency: string;
  openingBalance: number;
  currentBalance: number;
  color?: string;
  icon?: string;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id?: string;
  name: string;
  type: CategoryType;
  parentId?: string;
  icon?: string;
  color?: string;
  isDefault: boolean;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id?: string;
  type: TransactionType;
  amount: number;
  currency: string;
  categoryId?: string;
  merchant?: string;
  accountId: string;
  toAccountId?: string; // For transfers
  date: Date;
  createdAt: Date;
  updatedAt: Date;
  note?: string;
  tags: string[];
  recurringRuleId?: string;
  source: TransactionSource;
  status?: 'pending' | 'confirmed';
}

export interface Budget {
  id?: string;
  categoryId?: string; // undefined for global budget
  amount: number;
  currency: string;
  period: 'monthly' | 'weekly' | 'yearly';
  startDate: Date;
  alertThresholds: {
    warning: number; // e.g., 80
    critical: number; // e.g., 100
  };
  rollover: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecurringRule {
  id?: string;
  templateTransaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>;
  recurrence: {
    frequency: RecurrenceFrequency;
    interval?: number;
    endDate?: Date;
  };
  nextRunAt: Date;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Attachment {
  id: string;
  transactionId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  createdAt: Date;
}

export interface ImportSession {
  id: string;
  sourceType: 'csv' | 'json' | 'bank_sms';
  importedAt: Date;
  rowCount: number;
  mappingConfig: Record<string, string>;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  errors?: string[];
}

export interface ParsedTransaction {
  type: TransactionType;
  amount?: number;
  currency?: string;
  category?: string;
  merchant?: string;
  account?: string;
  toAccount?: string;
  date?: string;
  recurrence?: {
    frequency: RecurrenceFrequency;
    interval?: number;
  };
  note?: string;
  tags?: string[];
  confidence: number;
  fieldConfidence: Record<string, number>;
  unparsedText?: string;
}

export interface DashboardStats {
  todaySpent: number;
  weekSpent: number;
  monthSpent: number;
  remainingBudget: number;
  budgetUtilization: number;
  accountBalances: Account[];
  recentTransactions: Transaction[];
  topCategories: Array<{
    categoryId: string;
    categoryName: string;
    amount: number;
    percentage: number;
  }>;
}

export interface AnalyticsData {
  categoryBreakdown: Array<{
    categoryId: string;
    categoryName: string;
    amount: number;
    percentage: number;
    transactionCount: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    income: number;
    expense: number;
    net: number;
  }>;
  dailyTrend: Array<{
    date: string;
    amount: number;
  }>;
  accountSpending: Array<{
    accountId: string;
    accountName: string;
    amount: number;
    transactionCount: number;
  }>;
  topMerchants: Array<{
    merchant: string;
    amount: number;
    transactionCount: number;
  }>;
}

export interface SearchFilters {
  keyword?: string;
  amountRange?: {
    min?: number;
    max?: number;
  };
  dateRange?: {
    start?: Date;
    end?: Date;
  };
  categoryIds?: string[];
  accountIds?: string[];
  merchant?: string;
  transactionTypes?: TransactionType[];
  tags?: string[];
  sources?: TransactionSource[];
}

export interface ExportOptions {
  format: 'csv' | 'json' | 'excel';
  dateRange?: {
    start: Date;
    end: Date;
  };
  includeFields: string[];
  filters?: SearchFilters;
}

export interface VoiceRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
}
