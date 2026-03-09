import Dexie, { Table } from 'dexie';
import {
  UserPreferences,
  Account,
  Category,
  Transaction,
  Budget,
  RecurringRule,
  Attachment,
  ImportSession
} from '@/types';

// Database-specific types without ID for insertion
type InsertUserPreferences = Omit<UserPreferences, 'id'>;
type InsertAccount = Omit<Account, 'id'>;
type InsertCategory = Omit<Category, 'id'>;
type InsertTransaction = Omit<Transaction, 'id'>;
type InsertBudget = Omit<Budget, 'id'>;
type InsertRecurringRule = Omit<RecurringRule, 'id'>;

export class SpendlyDatabase extends Dexie {
  userPreferences!: Table<UserPreferences>;
  accounts!: Table<Account>;
  categories!: Table<Category>;
  transactions!: Table<Transaction>;
  budgets!: Table<Budget>;
  recurringRules!: Table<RecurringRule>;
  attachments!: Table<Attachment>;
  importSessions!: Table<ImportSession>;

  constructor() {
    super('SpendlyDatabase');
    
    this.version(1).stores({
      userPreferences: '++id, currency, theme, createdAt, updatedAt',
      accounts: '++id, name, type, currency, archived, createdAt, updatedAt',
      categories: '++id, name, type, parentId, isDefault, archived, createdAt, updatedAt',
      transactions: '++id, type, amount, currency, categoryId, accountId, toAccountId, date, createdAt, updatedAt, source, tags',
      budgets: '++id, categoryId, amount, currency, period, startDate, createdAt, updatedAt',
      recurringRules: '++id, nextRunAt, active, createdAt, updatedAt',
      attachments: '++id, transactionId, fileName, createdAt',
      importSessions: '++id, sourceType, importedAt, status'
    });

    // Hooks for data validation and cascading deletes
    this.transactions.hook('creating', (_primKey, obj) => {
      if (obj) {
        obj.createdAt = new Date();
        obj.updatedAt = new Date();
      }
    });

    this.transactions.hook('updating', (modifications, _primKey, _obj) => {
      if (modifications) {
        (modifications as any).updatedAt = new Date();
      }
    });

    this.accounts.hook('creating', (_primKey, obj) => {
      if (obj) {
        obj.createdAt = new Date();
        obj.updatedAt = new Date();
      }
    });

    this.accounts.hook('updating', (modifications, _primKey, _obj) => {
      if (modifications) {
        (modifications as any).updatedAt = new Date();
      }
    });

    this.categories.hook('creating', (_primKey, obj) => {
      if (obj) {
        obj.createdAt = new Date();
        obj.updatedAt = new Date();
      }
    });

    this.categories.hook('updating', (modifications, _primKey, _obj) => {
      if (modifications) {
        (modifications as any).updatedAt = new Date();
      }
    });

    this.budgets.hook('creating', (_primKey, obj) => {
      if (obj) {
        obj.createdAt = new Date();
        obj.updatedAt = new Date();
      }
    });

    this.budgets.hook('updating', (modifications, _primKey, _obj) => {
      if (modifications) {
        (modifications as any).updatedAt = new Date();
      }
    });

    this.recurringRules.hook('creating', (_primKey, obj) => {
      if (obj) {
        obj.createdAt = new Date();
        obj.updatedAt = new Date();
      }
    });

    this.recurringRules.hook('updating', (modifications, _primKey, _obj) => {
      if (modifications) {
        (modifications as any).updatedAt = new Date();
      }
    });
  }

  // Transaction methods
  async getTransactionsByDateRange(startDate: Date, endDate: Date): Promise<Transaction[]> {
    return this.transactions
      .where('date')
      .between(startDate, endDate)
      .toArray();
  }

  async getTransactionsByAccount(accountId: string): Promise<Transaction[]> {
    return this.transactions
      .where('accountId')
      .equals(accountId)
      .toArray();
  }

  async getTransactionsByCategory(categoryId: string): Promise<Transaction[]> {
    return this.transactions
      .where('categoryId')
      .equals(categoryId)
      .toArray();
  }

  async getTransactionsByType(type: 'expense' | 'income' | 'transfer'): Promise<Transaction[]> {
    return this.transactions
      .where('type')
      .equals(type as any)
      .toArray();
  }

  async searchTransactions(query: string): Promise<Transaction[]> {
    const lowerQuery = query.toLowerCase();
    return this.transactions
      .filter((transaction: any) => 
        transaction.merchant?.toLowerCase().includes(lowerQuery) ||
        transaction.note?.toLowerCase().includes(lowerQuery) ||
        transaction.tags.some((tag: string) => tag.toLowerCase().includes(lowerQuery))
      )
      .toArray();
  }

  // Account methods
  async updateAccountBalance(accountId: string, newBalance: number): Promise<void> {
    await this.accounts.update(accountId, { currentBalance: newBalance });
  }

  async getActiveAccounts(): Promise<Account[]> {
    return this.accounts
      .where('archived')
      .equals(false as any)
      .toArray();
  }

  // Category methods
  async getActiveCategories(): Promise<Category[]> {
    return this.categories
      .where('archived')
      .equals(false as any)
      .toArray();
  }

  async getCategoriesByType(type: 'expense' | 'income' | 'transfer'): Promise<Category[]> {
    return this.categories
      .where(['type', 'archived'])
      .equals([type, false] as any)
      .toArray();
  }

  // Budget methods
  async getActiveBudgets(): Promise<Budget[]> {
    const now = new Date();
    return this.budgets
      .where('startDate')
      .belowOrEqual(now)
      .toArray();
  }

  async getBudgetByCategory(categoryId: string): Promise<Budget | undefined> {
    return this.budgets
      .where('categoryId')
      .equals(categoryId)
      .first();
  }

  // Recurring rules methods
  async getActiveRecurringRules(): Promise<RecurringRule[]> {
    return this.recurringRules
      .where('active')
      .equals(true as any)
      .toArray();
  }

  async getRecurringRulesDue(): Promise<RecurringRule[]> {
    const now = new Date();
    return this.recurringRules
      .where(['active', 'nextRunAt'])
      .between([true, new Date(0)], [true, now])
      .toArray();
  }

  // Analytics methods
  async getMonthlySpending(year: number, month: number): Promise<number> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    const transactions = await this.getTransactionsByDateRange(startDate, endDate);
    return transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  async getCategorySpending(categoryId: string, startDate: Date, endDate: Date): Promise<number> {
    const transactions = await this.getTransactionsByDateRange(startDate, endDate);
    return transactions
      .filter(t => t.type === 'expense' && t.categoryId === categoryId)
      .reduce((sum, t) => sum + t.amount, 0);
  }

  async getAccountBalanceHistory(accountId: string, days: number): Promise<Array<{date: Date, balance: number}>> {
    // This is a simplified version - in production, you'd want to store balance snapshots
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const transactions = await this.getTransactionsByDateRange(startDate, endDate);
    const accountTransactions = transactions.filter(t => t.accountId === accountId || t.toAccountId === accountId);
    
    // Calculate running balance
    let balance = 0;
    const history: Array<{date: Date, balance: number}> = [];
    
    const sortedTransactions = accountTransactions.sort((a, b) => a.date.getTime() - b.date.getTime());
    
    for (const transaction of sortedTransactions) {
      if (transaction.type === 'expense') {
        balance -= transaction.amount;
      } else if (transaction.type === 'income') {
        balance += transaction.amount;
      } else if (transaction.type === 'transfer') {
        if (transaction.accountId === accountId) {
          balance -= transaction.amount;
        } else if (transaction.toAccountId === accountId) {
          balance += transaction.amount;
        }
      }
      
      history.push({
        date: transaction.date,
        balance
      });
    }
    
    return history;
  }
}

export const db = new SpendlyDatabase();

// Database initialization and migration
export async function initializeDatabase(): Promise<void> {
  try {
    // Open the database first
    await db.open();
    
    // Check if this is first run by checking if user preferences exist
    const existingPrefs = await db.userPreferences.toArray();
    if (existingPrefs.length === 0) {
      await createDefaultData();
    }
  } catch (error) {
    console.error('Failed to initialize database:', error);
    
    // If there's a version mismatch or corruption, try to delete and recreate
    if (error instanceof Error && error.message.includes('version')) {
      try {
        await db.delete();
        await db.open();
        await createDefaultData();
      } catch (retryError) {
        console.error('Failed to recreate database:', retryError);
        throw new Error('Database initialization failed');
      }
    } else {
      throw error;
    }
  }
}

async function createDefaultData(): Promise<void> {
  try {
    // Create default user preferences
    await db.userPreferences.add({
      currency: 'USD',
      theme: 'system',
      speechEnabled: true,
      parserSettings: {
        confidenceThreshold: 0.7,
        autoConfirm: false
      },
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Create default expense categories
    const expenseCategories = [
      { name: 'Food & Drinks', icon: '🍔', color: '#ef4444' },
      { name: 'Groceries', icon: '🛒', color: '#f59e0b' },
      { name: 'Transport', icon: '🚗', color: '#3b82f6' },
      { name: 'Shopping', icon: '🛍️', color: '#8b5cf6' },
      { name: 'Bills & Utilities', icon: '📄', color: '#06b6d4' },
      { name: 'Rent', icon: '🏠', color: '#10b981' },
      { name: 'Health & Pharmacy', icon: '💊', color: '#ec4899' },
      { name: 'Entertainment', icon: '🎮', color: '#f97316' }
    ];

    for (const category of expenseCategories) {
      await db.categories.add({
        name: category.name,
        type: 'expense',
        icon: category.icon,
        color: category.color,
        isDefault: true,
        archived: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    // Create default income categories
    const incomeCategories = [
      { name: 'Salary', icon: '💰', color: '#10b981' },
      { name: 'Freelance', icon: '💻', color: '#3b82f6' },
      { name: 'Business', icon: '🏢', color: '#8b5cf6' },
      { name: 'Gift Received', icon: '🎁', color: '#ec4899' }
    ];

    for (const category of incomeCategories) {
      await db.categories.add({
        name: category.name,
        type: 'income',
        icon: category.icon,
        color: category.color,
        isDefault: true,
        archived: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    // Create default accounts
    const defaultAccounts = [
      { name: 'Cash', type: 'cash' as const, icon: '💵', color: '#10b981' },
      { name: 'Wallet', type: 'wallet' as const, icon: '👛', color: '#3b82f6' },
      { name: 'Bank Account', type: 'bank' as const, icon: '🏦', color: '#8b5cf6' },
      { name: 'Visa', type: 'credit_card' as const, icon: '💳', color: '#ef4444' }
    ];

    for (const account of defaultAccounts) {
      await db.accounts.add({
        name: account.name,
        type: account.type,
        currency: 'USD',
        openingBalance: 0,
        currentBalance: 0,
        icon: account.icon,
        color: account.color,
        archived: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
  } catch (error) {
    console.error('Failed to create default data:', error);
    throw error;
  }
}

// Utility functions
export async function resetDatabase(): Promise<void> {
  await db.delete();
  await db.open();
  await createDefaultData();
}

export async function exportDatabase(): Promise<any> {
  const data = {
    userPreferences: await db.userPreferences.toArray(),
    accounts: await db.accounts.toArray(),
    categories: await db.categories.toArray(),
    transactions: await db.transactions.toArray(),
    budgets: await db.budgets.toArray(),
    recurringRules: await db.recurringRules.toArray(),
    attachments: await db.attachments.toArray(),
    importSessions: await db.importSessions.toArray(),
    exportedAt: new Date().toISOString()
  };
  return data;
}
