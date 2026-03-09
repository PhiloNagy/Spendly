import * as React from 'react';
import { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  Edit2, 
  Trash2, 
  MoreVertical,
  Calendar,
  ArrowUpDown,
  X,
  Check,
  ChevronDown
} from 'lucide-react';
import { useAppStore } from '../store';
import { formatCurrency, formatDate } from '../lib/utils';
import { Transaction, TransactionType, SearchFilters } from '../types';

const Transactions: React.FC = () => {
  const {
    transactions,
    categories,
    accounts,
    searchFilters,
    setSearchFilters,
    clearSearchFilters,
    deleteTransaction,
    duplicateTransaction,
    selectedTransactionIds,
    setSelectedTransactions,
    toggleTransactionSelection,
    openQuickAdd
  } = useAppStore();

  const [showFilters, setShowFilters] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions];

    // Apply search filters
    if (searchFilters.keyword) {
      const keyword = searchFilters.keyword.toLowerCase();
      filtered = filtered.filter(t => 
        t.merchant?.toLowerCase().includes(keyword) ||
        t.note?.toLowerCase().includes(keyword) ||
        t.tags.some(tag => tag.toLowerCase().includes(keyword))
      );
    }

    if (searchFilters.transactionTypes && searchFilters.transactionTypes.length > 0) {
      filtered = filtered.filter(t => searchFilters.transactionTypes!.includes(t.type));
    }

    if (searchFilters.categoryIds && searchFilters.categoryIds.length > 0) {
      filtered = filtered.filter(t => t.categoryId && searchFilters.categoryIds!.includes(t.categoryId));
    }

    if (searchFilters.accountIds && searchFilters.accountIds.length > 0) {
      filtered = filtered.filter(t => searchFilters.accountIds!.includes(t.accountId));
    }

    if (searchFilters.dateRange) {
      const { start, end } = searchFilters.dateRange;
      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.date);
        return (!start || transactionDate >= start) && (!end || transactionDate <= end);
      });
    }

    if (searchFilters.amountRange) {
      const { min, max } = searchFilters.amountRange;
      filtered = filtered.filter(t => {
        return (!min || t.amount >= min) && (!max || t.amount <= max);
      });
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return filtered;
  }, [transactions, searchFilters]);

  const handleSearch = (keyword: string) => {
    setSearchFilters({ keyword });
  };

  const handleFilterChange = (filters: Partial<SearchFilters>) => {
    setSearchFilters(filters);
  };

  const handleClearFilters = () => {
    clearSearchFilters();
  };

  const handleDeleteTransaction = (transaction: Transaction) => {
    setTransactionToDelete(transaction);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (transactionToDelete) {
      deleteTransaction(transactionToDelete.id!);
      setShowDeleteConfirm(false);
      setTransactionToDelete(null);
    }
  };

  const handleBulkDelete = () => {
    if (selectedTransactionIds.length > 0) {
      // This would need to be implemented in the store
      console.log('Bulk delete:', selectedTransactionIds);
      setSelectedTransactions([]);
    }
  };

  const getTransactionIcon = (transaction: Transaction) => {
    const category = categories.find(c => c.id === transaction.categoryId);
    return category?.icon || '📝';
  };

  const getTransactionColor = (type: TransactionType) => {
    switch (type) {
      case 'expense':
        return 'text-red-600 dark:text-red-400';
      case 'income':
        return 'text-green-600 dark:text-green-400';
      case 'transfer':
        return 'text-blue-600 dark:text-blue-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getAccountName = (accountId: string) => {
    const account = accounts.find(a => a.id === accountId);
    return account?.name || 'Unknown';
  };

  const getCategoryName = (categoryId?: string) => {
    if (!categoryId) return 'Uncategorized';
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Unknown';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Transactions
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            View and manage all your transactions
          </p>
        </div>
        <button
          onClick={() => openQuickAdd('manual')}
          className="mt-4 sm:mt-0 btn btn-primary ripple animate-bounce-in hover-glow"
        >
          <Plus className="w-4 h-4 mr-3 animate-float" style={{ animationDelay: '0.2s' }} />
          Add Transaction
        </button>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="card-body space-y-4">
          {/* Search Bar */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchFilters.keyword || ''}
                onChange={(e) => handleSearch(e.target.value)}
                className="input pl-10"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`btn ripple animate-slide-up hover-lift ${
                showFilters ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              <Filter className="w-4 h-4 mr-3 animate-float" style={{ animationDelay: '0.1s' }} />
              Filters
              {Object.keys(searchFilters).filter(key => 
                key !== 'keyword' && searchFilters[key as keyof SearchFilters] !== undefined
              ).length > 0 && (
                <span className="ml-2 badge-primary animate-scale-in">
                  {Object.keys(searchFilters).filter(key => 
                    key !== 'keyword' && searchFilters[key as keyof SearchFilters] !== undefined
                  ).length}
                </span>
              )}
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="border-t pt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Transaction Types */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Transaction Types
                  </label>
                  <div className="space-y-2">
                    {(['expense', 'income', 'transfer'] as TransactionType[]).map(type => (
                      <label key={type} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={searchFilters.transactionTypes?.includes(type) || false}
                          onChange={(e) => {
                            const current = searchFilters.transactionTypes || [];
                            const updated = e.target.checked
                              ? [...current, type]
                              : current.filter(t => t !== type);
                            handleFilterChange({ transactionTypes: updated });
                          }}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                          {type}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Categories
                  </label>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {categories.filter(c => !c.archived).map(category => (
                      <label key={category.id} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={searchFilters.categoryIds?.includes(category.id!) || false}
                          onChange={(e) => {
                            const current = searchFilters.categoryIds || [];
                            const updated = e.target.checked
                              ? [...current, category.id!]
                              : current.filter(id => id !== category.id);
                            handleFilterChange({ categoryIds: updated });
                          }}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {category.icon} {category.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Accounts */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Accounts
                  </label>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {accounts.filter(a => !a.archived).map(account => (
                      <label key={account.id} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={searchFilters.accountIds?.includes(account.id!) || false}
                          onChange={(e) => {
                            const current = searchFilters.accountIds || [];
                            const updated = e.target.checked
                              ? [...current, account.id!]
                              : current.filter(id => id !== account.id);
                            handleFilterChange({ accountIds: updated });
                          }}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {account.icon} {account.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clear Filters Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleClearFilters}
                  className="btn btn-secondary ripple animate-fade-in hover-lift"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transaction List */}
      <div className="card">
        <div className="card-body">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No transactions found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {transactions.length === 0 
                  ? "Start by adding your first transaction"
                  : "Try adjusting your search or filters"
                }
              </p>
              {transactions.length === 0 && (
                <button
                  onClick={() => openQuickAdd('manual')}
                  className="btn btn-primary ripple animate-bounce-in hover-glow"
                >
                  <Plus className="w-4 h-4 mr-3 animate-float" style={{ animationDelay: '0.2s' }} />
                  Add First Transaction
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {/* Bulk Actions */}
              {selectedTransactionIds.length > 0 && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4 flex items-center justify-between">
                  <span className="text-sm text-blue-800 dark:text-blue-200">
                    {selectedTransactionIds.length} transaction{selectedTransactionIds.length > 1 ? 's' : ''} selected
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedTransactions([])}
                      className="btn btn-secondary ripple text-sm animate-scale-in hover-lift"
                    >
                      Clear Selection
                    </button>
                    <button
                      onClick={handleBulkDelete}
                      className="btn btn-danger ripple text-sm animate-scale-in hover-glow"
                    >
                      Delete Selected
                    </button>
                  </div>
                </div>
              )}

              {/* Transaction Items */}
              {filteredTransactions.map((transaction, index) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 bg-white dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-700/50 rounded-2xl hover:shadow-lg hover:scale-[1.01] transition-all duration-300 animate-fade-in hover-lift"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center space-x-3">
                    {/* Checkbox */}
                    <input
                      type="checkbox"
                      checked={selectedTransactionIds.includes(transaction.id!)}
                      onChange={() => toggleTransactionSelection(transaction.id!)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />

                    {/* Icon */}
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/30 dark:to-primary-800/30 rounded-2xl flex items-center justify-center shadow-sm">
                      <span className="text-xl animate-float" style={{ animationDelay: `${index * 0.1}s` }}>{getTransactionIcon(transaction)}</span>
                    </div>

                    {/* Transaction Details */}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {transaction.merchant || getCategoryName(transaction.categoryId)}
                        </p>
                        {transaction.tags.length > 0 && (
                          <div className="flex gap-1">
                            {transaction.tags.slice(0, 2).map((tag, tagIndex) => (
                              <span
                                key={tag}
                                className="badge badge-secondary animate-scale-in"
                                style={{ animationDelay: `${tagIndex * 0.1}s` }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                        <span>{formatDate(transaction.date)}</span>
                        <span>{getAccountName(transaction.accountId)}</span>
                        {transaction.note && (
                          <span className="truncate max-w-xs">{transaction.note}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Amount and Actions */}
                  <div className="flex items-center space-x-4">
                    <div className={`text-xl font-bold ${getTransactionColor(transaction.type)} animate-float`} style={{ animationDelay: `${index * 0.15}s` }}>
                      {transaction.type === 'expense' ? '-' : '+'}
                      {formatCurrency(transaction.amount)}
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => duplicateTransaction(transaction.id!)}
                        className="p-2 text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all duration-200 hover:scale-110"
                        title="Duplicate"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTransaction(transaction)}
                        className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200 hover:scale-110"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && transactionToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" />
            
            <div className="relative w-full max-w-md transform rounded-lg bg-white dark:bg-gray-800 shadow-xl">
              <div className="p-6">
                <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 dark:bg-red-900/20 rounded-full mb-4">
                  <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-center text-gray-900 dark:text-white mb-2">
                  Delete Transaction
                </h3>
                <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
                  Are you sure you want to delete this transaction? This action cannot be undone.
                </p>
                
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {transactionToDelete.merchant || getCategoryName(transactionToDelete.categoryId)}
                    </span>
                    <span className={`font-semibold ${getTransactionColor(transactionToDelete.type)}`}>
                      {transactionToDelete.type === 'expense' ? '-' : '+'}
                      {formatCurrency(transactionToDelete.amount)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 btn btn-secondary ripple animate-scale-in hover-lift"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="flex-1 btn btn-danger ripple animate-scale-in hover-glow"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
