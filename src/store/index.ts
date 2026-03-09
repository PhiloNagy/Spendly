import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { 
  UserPreferences, 
  Account, 
  Category, 
  Transaction, 
  Budget, 
  RecurringRule,
  DashboardStats,
  SearchFilters,
  ParsedTransaction
} from '@/types';
import { db, initializeDatabase } from '@/lib/db';
import { transactionParser, TransactionParser } from '@/lib/parser';

interface AppState {
  // Data
  userPreferences: UserPreferences | null;
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  recurringRules: RecurringRule[];
  
  // UI State
  isLoading: boolean;
  error: string | null;
  currentView: 'home' | 'transactions' | 'analytics' | 'budgets' | 'accounts' | 'settings';
  
  // Search and filters
  searchFilters: SearchFilters;
  selectedTransactionIds: string[];
  
  // Quick add state
  isQuickAddOpen: boolean;
  quickAddMode: 'voice' | 'text' | 'manual';
  parsedTransaction: ParsedTransaction | null;
  
  // Actions
  initialize: () => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setCurrentView: (view: AppState['currentView']) => void;
  
  // User preferences
  updateUserPreferences: (preferences: Partial<UserPreferences>) => Promise<void>;
  
  // Accounts
  addAccount: (account: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateAccount: (id: string, updates: Partial<Account>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  
  // Categories
  addCategory: (category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  
  // Transactions
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  duplicateTransaction: (id: string) => Promise<void>;
  bulkDeleteTransactions: (ids: string[]) => Promise<void>;
  
  // Budgets
  addBudget: (budget: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  
  // Recurring rules
  addRecurringRule: (rule: Omit<RecurringRule, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateRecurringRule: (id: string, updates: Partial<RecurringRule>) => Promise<void>;
  deleteRecurringRule: (id: string) => Promise<void>;
  createRecurringRule: (rule: Omit<RecurringRule, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  generateRecurringTransactions: () => Promise<number>;
  
  // Search and filters
  setSearchFilters: (filters: Partial<SearchFilters>) => void;
  clearSearchFilters: () => void;
  setSelectedTransactions: (ids: string[]) => void;
  toggleTransactionSelection: (id: string) => void;
  
  // Quick add
  openQuickAdd: (mode?: AppState['quickAddMode']) => void;
  closeQuickAdd: () => void;
  setQuickAddMode: (mode: AppState['quickAddMode']) => void;
  parseTransactionInput: (input: string) => ParsedTransaction;
  saveParsedTransaction: (parsed: ParsedTransaction) => Promise<void>;
  
  // Dashboard
  getDashboardStats: () => DashboardStats;
  
  // Data refresh
  refreshData: () => Promise<void>;
  
  // Helper methods
  updateAccountBalanceForTransaction: (transaction: Transaction, oldTransaction?: Transaction) => Promise<void>;
  updateAccountBalanceForTransactionDelete: (transaction: Transaction) => Promise<void>;
  recalculateAllAccountBalances: () => Promise<void>;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      userPreferences: null,
      accounts: [],
      categories: [],
      transactions: [],
      budgets: [],
      recurringRules: [],
      
      isLoading: false,
      error: null,
      currentView: 'home',
      
      searchFilters: {},
      selectedTransactionIds: [],
      
      isQuickAddOpen: false,
      quickAddMode: 'text',
      parsedTransaction: null,
      
      // Initialize app
      initialize: async () => {
        try {
          set({ isLoading: true, error: null });
          
          await initializeDatabase();
          
          // Load all data
          const [userPreferences, accounts, categories, transactions, budgets, recurringRules] = await Promise.all([
            db.userPreferences.toArray(),
            db.accounts.toArray(),
            db.categories.toArray(),
            db.transactions.toArray(),
            db.budgets.toArray(),
            db.recurringRules.toArray()
          ]);
          
          // Update parser with current data
          const activeCategories = categories.filter(c => !c.archived).map(c => c.name);
          const activeAccounts = accounts.filter(a => !a.archived).map(a => a.name);
          transactionParser.updateData(activeCategories, activeAccounts);
          
          set({
            userPreferences: userPreferences[0] || null,
            accounts,
            categories,
            transactions,
            budgets,
            recurringRules,
            isLoading: false
          });
        } catch (error) {
          console.error('Failed to initialize app:', error);
          set({ 
            error: error instanceof Error ? error.message : 'Failed to initialize app',
            isLoading: false 
          });
        }
      },
      
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      setCurrentView: (view) => set({ currentView: view }),
      
      // User preferences
      updateUserPreferences: async (updates) => {
        try {
          const current = get().userPreferences;
          if (!current || !current.id) return;
          
          const updated = { ...current, ...updates, updatedAt: new Date() };
          await db.userPreferences.update(current.id, updated);
          set({ userPreferences: updated });
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to update preferences' });
        }
      },
      
      // Accounts
      addAccount: async (account) => {
        try {
          const id = await db.accounts.add({
            ...account,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          
          const newAccount = await db.accounts.get(id);
          if (newAccount) {
            set(state => ({ 
              accounts: [...state.accounts, newAccount] 
            }));
            
            // Update parser
            const activeAccounts = get().accounts.filter(a => !a.archived).map(a => a.name);
            transactionParser.updateData(
              get().categories.filter(c => !c.archived).map(c => c.name),
              activeAccounts
            );
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to add account' });
        }
      },
      
      updateAccount: async (id, updates) => {
        try {
          await db.accounts.update(id, { ...updates, updatedAt: new Date() });
          
          set(state => ({
            accounts: state.accounts.map(account =>
              account.id === id ? { ...account, ...updates, updatedAt: new Date() } : account
            )
          }));
          
          // Update parser if name changed
          if (updates.name) {
            const activeAccounts = get().accounts.filter(a => !a.archived).map(a => a.name);
            transactionParser.updateData(
              get().categories.filter(c => !c.archived).map(c => c.name),
              activeAccounts
            );
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to update account' });
        }
      },
      
      deleteAccount: async (id) => {
        try {
          await db.accounts.delete(id);
          
          set(state => ({
            accounts: state.accounts.filter(account => account.id !== id)
          }));
          
          // Update parser
          const activeAccounts = get().accounts.filter(a => !a.archived).map(a => a.name);
          transactionParser.updateData(
            get().categories.filter(c => !c.archived).map(c => c.name),
            activeAccounts
          );
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to delete account' });
        }
      },
      
      // Categories
      addCategory: async (category) => {
        try {
          const id = await db.categories.add({
            ...category,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          
          const newCategory = await db.categories.get(id);
          if (newCategory) {
            set(state => ({ 
              categories: [...state.categories, newCategory] 
            }));
            
            // Update parser
            const activeCategories = get().categories.filter(c => !c.archived).map(c => c.name);
            transactionParser.updateData(
              activeCategories,
              get().accounts.filter(a => !a.archived).map(a => a.name)
            );
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to add category' });
        }
      },
      
      updateCategory: async (id, updates) => {
        try {
          await db.categories.update(id, { ...updates, updatedAt: new Date() });
          
          set(state => ({
            categories: state.categories.map(category =>
              category.id === id ? { ...category, ...updates, updatedAt: new Date() } : category
            )
          }));
          
          // Update parser if name changed
          if (updates.name) {
            const activeCategories = get().categories.filter(c => !c.archived).map(c => c.name);
            transactionParser.updateData(
              activeCategories,
              get().accounts.filter(a => !a.archived).map(a => a.name)
            );
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to update category' });
        }
      },
      
      deleteCategory: async (id) => {
        try {
          await db.categories.delete(id);
          
          set(state => ({
            categories: state.categories.filter(category => category.id !== id)
          }));
          
          // Update parser
          const activeCategories = get().categories.filter(c => !c.archived).map(c => c.name);
          transactionParser.updateData(
            activeCategories,
            get().accounts.filter(a => !a.archived).map(a => a.name)
          );
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to delete category' });
        }
      },
      
      // Transactions
      addTransaction: async (transaction) => {
        try {
          const id = await db.transactions.add({
            ...transaction,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          
          const newTransaction = await db.transactions.get(id);
          if (newTransaction) {
            set(state => ({ 
              transactions: [newTransaction, ...state.transactions] 
            }));
            
            // Update account balance
            await get().updateAccountBalanceForTransaction(newTransaction);
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to add transaction' });
        }
      },
      
      updateTransaction: async (id, updates) => {
        try {
          const oldTransaction = get().transactions.find(t => t.id === id);
          await db.transactions.update(id, { ...updates, updatedAt: new Date() });
          
          set(state => ({
            transactions: state.transactions.map(transaction =>
              transaction.id === id ? { ...transaction, ...updates, updatedAt: new Date() } : transaction
            )
          }));
          
          // Update account balance if amount or account changed
          if (oldTransaction && (updates.amount || updates.accountId || updates.type)) {
            const newTransaction = get().transactions.find(t => t.id === id);
            if (newTransaction) {
              await get().updateAccountBalanceForTransaction(newTransaction, oldTransaction);
            }
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to update transaction' });
        }
      },
      
      deleteTransaction: async (id) => {
        try {
          const transaction = get().transactions.find(t => t.id === id);
          await db.transactions.delete(id);
          
          set(state => ({
            transactions: state.transactions.filter(transaction => transaction.id !== id)
          }));
          
          // Update account balance
          if (transaction) {
            await get().updateAccountBalanceForTransactionDelete(transaction);
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to delete transaction' });
        }
      },
      
      duplicateTransaction: async (id) => {
        try {
          const original = get().transactions.find(t => t.id === id);
          if (!original) return;
          
          const duplicate: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'> = {
            ...original,
            date: new Date(),
            source: 'manual'
          };
          
          await get().addTransaction(duplicate);
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to duplicate transaction' });
        }
      },
      
      bulkDeleteTransactions: async (ids) => {
        try {
          await Promise.all(ids.map(id => db.transactions.delete(id)));
          
          set(state => ({
            transactions: state.transactions.filter(transaction => transaction.id && !ids.includes(transaction.id)),
            selectedTransactionIds: []
          }));
          
          // Recalculate all account balances
          await get().recalculateAllAccountBalances();
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to delete transactions' });
        }
      },
      
      // Budgets
      addBudget: async (budget) => {
        try {
          const id = await db.budgets.add({
            ...budget,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          
          const newBudget = await db.budgets.get(id);
          if (newBudget) {
            set(state => ({ 
              budgets: [...state.budgets, newBudget] 
            }));
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to add budget' });
        }
      },
      
      updateBudget: async (id, updates) => {
        try {
          await db.budgets.update(id, { ...updates, updatedAt: new Date() });
          
          set(state => ({
            budgets: state.budgets.map(budget =>
              budget.id === id ? { ...budget, ...updates, updatedAt: new Date() } : budget
            )
          }));
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to update budget' });
        }
      },
      
      deleteBudget: async (id) => {
        try {
          await db.budgets.delete(id);
          
          set(state => ({
            budgets: state.budgets.filter(budget => budget.id !== id)
          }));
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to delete budget' });
        }
      },
      
      // Recurring rules
      addRecurringRule: async (rule) => {
        try {
          const id = await db.recurringRules.add({
            ...rule,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          
          const newRule = await db.recurringRules.get(id);
          if (newRule) {
            set(state => ({ 
              recurringRules: [...state.recurringRules, newRule] 
            }));
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to add recurring rule' });
        }
      },
      
      updateRecurringRule: async (id, updates) => {
        try {
          await db.recurringRules.update(id, { ...updates, updatedAt: new Date() });
          
          set(state => ({
            recurringRules: state.recurringRules.map(rule =>
              rule.id === id ? { ...rule, ...updates, updatedAt: new Date() } : rule
            )
          }));
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to update recurring rule' });
        }
      },
      
      deleteRecurringRule: async (id) => {
        try {
          await db.recurringRules.delete(id);
          set(state => ({
            recurringRules: state.recurringRules.filter(rule => rule.id !== id)
          }));
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to delete recurring rule' });
        }
      },
      
      createRecurringRule: async (rule) => {
        try {
          const id = await db.recurringRules.add({
            ...rule,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          
          const newRule = await db.recurringRules.get(id);
          if (newRule) {
            set(state => ({
              recurringRules: [...state.recurringRules, newRule]
            }));
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to create recurring rule' });
        }
      },
      
      generateRecurringTransactions: async () => {
        try {
          const dueRules = await db.getRecurringRulesDue();
          let generatedCount = 0;
          
          for (const rule of dueRules) {
            if (!rule.active) continue;
            
            // Create transaction from rule template
            const transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'> = {
              ...rule.templateTransaction,
              date: new Date(),
              recurringRuleId: rule.id,
              source: 'generated'
            };
            
            // Add the transaction
            await db.transactions.add({
              ...transaction,
              createdAt: new Date(),
              updatedAt: new Date()
            });
            
            // Update account balance
            const { updateAccountBalanceForTransaction } = get();
            await updateAccountBalanceForTransaction(transaction as Transaction);
            
            // Calculate next run date
            const nextRunAt = calculateNextRunDate(rule.recurrence, rule.nextRunAt);
            await db.recurringRules.update(rule.id!, {
              nextRunAt,
              updatedAt: new Date()
            });
            
            generatedCount++;
          }
          
          // Refresh data to show new transactions
          const { refreshData } = get();
          await refreshData();
          
          return generatedCount;
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to generate recurring transactions' });
          return 0;
        }
      },
      
      // Search and filters
      setSearchFilters: (filters) => set(state => ({ 
        searchFilters: { ...state.searchFilters, ...filters } 
      })),
      
      clearSearchFilters: () => set({ searchFilters: {} }),
      
      setSelectedTransactions: (ids) => set({ selectedTransactionIds: ids }),
      
      toggleTransactionSelection: (id) => set(state => ({
        selectedTransactionIds: state.selectedTransactionIds.includes(id)
          ? state.selectedTransactionIds.filter(tid => tid !== id)
          : [...state.selectedTransactionIds, id]
      })),
      
      // Quick add
      openQuickAdd: (mode = 'text') => set({ 
        isQuickAddOpen: true, 
        quickAddMode: mode,
        parsedTransaction: null 
      }),
      
      closeQuickAdd: () => set({ 
        isQuickAddOpen: false, 
        parsedTransaction: null 
      }),
      
      setQuickAddMode: (mode) => set({ quickAddMode: mode }),
      
      parseTransactionInput: (input) => {
        const parsed = transactionParser.parse(input);
        set({ parsedTransaction: parsed });
        return parsed;
      },
      
      saveParsedTransaction: async (parsed) => {
        try {
          const preferences = get().userPreferences;
          const defaultAccountId = preferences?.defaultAccountId;
          
          const transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'> = {
            type: parsed.type,
            amount: parsed.amount || 0,
            currency: parsed.currency || preferences?.currency || 'USD',
            categoryId: get().categories.find(c => c.name === parsed.category)?.id,
            merchant: parsed.merchant,
            accountId: get().accounts.find(a => a.name === parsed.account)?.id || defaultAccountId || '',
            toAccountId: parsed.toAccount ? get().accounts.find(a => a.name === parsed.toAccount)?.id : undefined,
            date: parsed.date ? TransactionParser.resolveRelativeDate(parsed.date) : new Date(),
            note: parsed.note,
            tags: parsed.tags || [],
            source: 'manual'
          };
          
          await get().addTransaction(transaction);
          get().closeQuickAdd();
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to save transaction' });
        }
      },
      
      // Dashboard
      getDashboardStats: () => {
        const { transactions, accounts, budgets, categories } = get();
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        
        const todayTransactions = transactions.filter(t => 
          t.date >= today && t.type === 'expense'
        );
        const weekTransactions = transactions.filter(t => 
          t.date >= weekStart && t.type === 'expense'
        );
        const monthTransactions = transactions.filter(t => 
          t.date >= monthStart && t.type === 'expense'
        );
        
        const todaySpent = todayTransactions.reduce((sum, t) => sum + t.amount, 0);
        const weekSpent = weekTransactions.reduce((sum, t) => sum + t.amount, 0);
        const monthSpent = monthTransactions.reduce((sum, t) => sum + t.amount, 0);
        
        // Calculate remaining budget
        const activeBudgets = budgets.filter(b => {
          const budgetStart = new Date(b.startDate);
          const budgetEnd = new Date(budgetStart);
          if (b.period === 'monthly') {
            budgetEnd.setMonth(budgetEnd.getMonth() + 1);
          } else if (b.period === 'weekly') {
            budgetEnd.setDate(budgetEnd.getDate() + 7);
          } else if (b.period === 'yearly') {
            budgetEnd.setFullYear(budgetEnd.getFullYear() + 1);
          }
          return now >= budgetStart && now <= budgetEnd;
        });
        
        const totalBudget = activeBudgets.reduce((sum, b) => sum + b.amount, 0);
        const remainingBudget = totalBudget - monthSpent;
        const budgetUtilization = totalBudget > 0 ? (monthSpent / totalBudget) * 100 : 0;
        
        // Top categories
        const categorySpending: Record<string, number> = {};
        monthTransactions.forEach(t => {
          if (t.categoryId) {
            categorySpending[t.categoryId] = (categorySpending[t.categoryId] || 0) + t.amount;
          }
        });
        
        const topCategories = Object.entries(categorySpending)
          .map(([categoryId, amount]) => ({
            categoryId,
            categoryName: categories.find(c => c.id === categoryId)?.name || 'Unknown',
            amount,
            percentage: monthSpent > 0 ? (amount / monthSpent) * 100 : 0
          }))
          .sort((a, b) => b.amount - a.amount)
          .slice(0, 5);
        
        return {
          todaySpent,
          weekSpent,
          monthSpent,
          remainingBudget,
          budgetUtilization,
          accountBalances: accounts,
          recentTransactions: transactions.slice(0, 10),
          topCategories
        };
      },
      
      // Data refresh
      refreshData: async () => {
        await get().initialize();
      },
      
      // Helper methods
      updateAccountBalanceForTransaction: async (transaction: Transaction, oldTransaction?: Transaction) => {
        try {
          const account = get().accounts.find(a => a.id === transaction.accountId);
          if (!account) return;
          
          let newBalance = account.currentBalance;
          
          // Remove old transaction amount if updating
          if (oldTransaction) {
            if (oldTransaction.type === 'expense') {
              newBalance += oldTransaction.amount;
            } else if (oldTransaction.type === 'income') {
              newBalance -= oldTransaction.amount;
            }
          }
          
          // Add new transaction amount
          if (transaction.type === 'expense') {
            newBalance -= transaction.amount;
          } else if (transaction.type === 'income') {
            newBalance += transaction.amount;
          }
          
          await get().updateAccount(transaction.accountId, { currentBalance: newBalance });
          
          // Handle transfer destination account
          if (transaction.type === 'transfer' && transaction.toAccountId) {
            const toAccount = get().accounts.find(a => a.id === transaction.toAccountId);
            if (toAccount) {
              let toBalance = toAccount.currentBalance;
              
              if (oldTransaction && oldTransaction.toAccountId) {
                toBalance += oldTransaction.amount;
              }
              toBalance += transaction.amount;
              
              await get().updateAccount(transaction.toAccountId, { currentBalance: toBalance });
            }
          }
        } catch (error) {
          console.error('Failed to update account balance:', error);
        }
      },
      
      updateAccountBalanceForTransactionDelete: async (transaction: Transaction) => {
        try {
          const account = get().accounts.find(a => a.id === transaction.accountId);
          if (!account) return;
          
          let newBalance = account.currentBalance;
          
          // Reverse the transaction effect
          if (transaction.type === 'expense') {
            newBalance += transaction.amount;
          } else if (transaction.type === 'income') {
            newBalance -= transaction.amount;
          }
          
          await get().updateAccount(transaction.accountId, { currentBalance: newBalance });
          
          // Handle transfer destination account
          if (transaction.type === 'transfer' && transaction.toAccountId) {
            const toAccount = get().accounts.find(a => a.id === transaction.toAccountId);
            if (toAccount) {
              const toBalance = toAccount.currentBalance - transaction.amount;
              await get().updateAccount(transaction.toAccountId, { currentBalance: toBalance });
            }
          }
        } catch (error) {
          console.error('Failed to update account balance for delete:', error);
        }
      },
      
      recalculateAllAccountBalances: async () => {
        try {
          const { accounts, transactions } = get();
          
          for (const account of accounts) {
            let balance = account.openingBalance;
            
            const accountTransactions = transactions.filter(t => 
              t.accountId === account.id || t.toAccountId === account.id
            );
            
            for (const transaction of accountTransactions) {
              if (transaction.type === 'expense') {
                if (transaction.accountId === account.id) {
                  balance -= transaction.amount;
                }
              } else if (transaction.type === 'income') {
                if (transaction.accountId === account.id) {
                  balance += transaction.amount;
                }
              } else if (transaction.type === 'transfer') {
                if (transaction.accountId === account.id) {
                  balance -= transaction.amount;
                } else if (transaction.toAccountId === account.id) {
                  balance += transaction.amount;
                }
              }
            }
            
            if (account.id) {
              await get().updateAccount(account.id, { currentBalance: balance });
            }
          }
        } catch (error) {
          console.error('Failed to recalculate account balances:', error);
        }
      }
    }),
    {
      name: 'spendly-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist UI state, not data (data comes from IndexedDB)
        currentView: state.currentView,
        searchFilters: state.searchFilters,
        quickAddMode: state.quickAddMode,
        // Don't persist: error, isLoading, isQuickAddOpen, parsedTransaction, selectedTransactionIds
      }),
      onRehydrateStorage: () => (state) => {
        // Re-initialize data from IndexedDB after hydration
        if (state) {
          state.initialize();
        }
      }
    }
  )
);

// Helper function to calculate next run date for recurring transactions
function calculateNextRunDate(recurrence: RecurringRule['recurrence'], fromDate: Date): Date {
  const nextRun = new Date(fromDate);
  const interval = recurrence.interval || 1;
  
  switch (recurrence.frequency) {
    case 'daily':
      nextRun.setDate(nextRun.getDate() + interval);
      break;
    case 'weekly':
      nextRun.setDate(nextRun.getDate() + (interval * 7));
      break;
    case 'monthly':
      nextRun.setMonth(nextRun.getMonth() + interval);
      break;
    case 'yearly':
      nextRun.setFullYear(nextRun.getFullYear() + interval);
      break;
    case 'custom':
      // For custom, default to monthly
      nextRun.setMonth(nextRun.getMonth() + interval);
      break;
  }
  
  // Check if the calculated date is after the end date
  if (recurrence.endDate && nextRun > recurrence.endDate) {
    return new Date(0); // Return epoch date to indicate no more runs
  }
  
  return nextRun;
}

