import * as React from 'react';
import { useState, useMemo } from 'react';
import { Plus, CreditCard, Wallet, Banknote, PiggyBank, Smartphone, Edit2, Trash2, X, TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react';
import { useAppStore } from '../store';
import { formatCurrency, formatDate } from '../lib/utils';
import { Account, AccountType, Transaction } from '../types';

const accountTypeIcons: Record<AccountType, string> = {
  cash: '💵',
  bank: '🏦',
  credit_card: '💳',
  wallet: '👛',
  savings: '🏛️',
  digital_wallet: '📱'
};

const accountTypeLabels: Record<AccountType, string> = {
  cash: 'Cash',
  bank: 'Bank Account',
  credit_card: 'Credit Card',
  wallet: 'Wallet',
  savings: 'Savings',
  digital_wallet: 'Digital Wallet'
};

const Accounts: React.FC = () => {
  const {
    accounts,
    transactions,
    addAccount,
    updateAccount,
    deleteAccount,
    openQuickAdd
  } = useAppStore();

  const [showAddAccount, setShowAddAccount] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'cash' as AccountType,
    currency: 'USD',
    openingBalance: '',
    color: '#3b82f6',
    icon: '💵'
  });

  // Calculate account statistics
  const accountStats = useMemo(() => {
    return accounts.map(account => {
      const accountTransactions = transactions.filter(t => 
        t.accountId === account.id || t.toAccountId === account.id
      );

      const totalIncome = accountTransactions
        .filter(t => t.type === 'income' && t.accountId === account.id)
        .reduce((sum, t) => sum + t.amount, 0);

      const totalExpenses = accountTransactions
        .filter(t => t.type === 'expense' && t.accountId === account.id)
        .reduce((sum, t) => sum + t.amount, 0);

      const transfersIn = accountTransactions
        .filter(t => t.type === 'transfer' && t.toAccountId === account.id)
        .reduce((sum, t) => sum + t.amount, 0);

      const transfersOut = accountTransactions
        .filter(t => t.type === 'transfer' && t.accountId === account.id)
        .reduce((sum, t) => sum + t.amount, 0);

      const netChange = totalIncome - totalExpenses + transfersIn - transfersOut;
      const transactionCount = accountTransactions.length;

      return {
        ...account,
        totalIncome,
        totalExpenses,
        transfersIn,
        transfersOut,
        netChange,
        transactionCount
      };
    });
  }, [accounts, transactions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const accountData = {
      name: formData.name,
      type: formData.type,
      currency: formData.currency,
      openingBalance: parseFloat(formData.openingBalance) || 0,
      currentBalance: parseFloat(formData.openingBalance) || 0,
      color: formData.color,
      icon: formData.icon,
      archived: false
    };

    if (editingAccount) {
      updateAccount(editingAccount.id!, accountData);
      setEditingAccount(null);
    } else {
      addAccount(accountData);
    }

    setShowAddAccount(false);
    setFormData({
      name: '',
      type: 'cash',
      currency: 'USD',
      openingBalance: '',
      color: '#3b82f6',
      icon: '💵'
    });
  };

  const handleEdit = (account: Account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      type: account.type,
      currency: account.currency,
      openingBalance: account.openingBalance.toString(),
      color: account.color || '#3b82f6',
      icon: account.icon || '💵'
    });
    setShowAddAccount(true);
  };

  const handleDelete = (accountId: string) => {
    if (window.confirm('Are you sure you want to delete this account? This action cannot be undone.')) {
      deleteAccount(accountId);
    }
  };

  const handleAccountTypeChange = (type: AccountType) => {
    setFormData({
      ...formData,
      type,
      icon: accountTypeIcons[type]
    });
  };

  const totalBalance = accounts.reduce((sum, account) => sum + account.currentBalance, 0);
  const totalIncome = accountStats.reduce((sum, account) => sum + account.totalIncome, 0);
  const totalExpenses = accountStats.reduce((sum, account) => sum + account.totalExpenses, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Accounts
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your money sources
          </p>
        </div>
        <button
          onClick={() => setShowAddAccount(true)}
          className="mt-4 sm:mt-0 btn btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Account
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Balance</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(totalBalance)}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Wallet className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Income</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(totalIncome)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Expenses</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {formatCurrency(totalExpenses)}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Accounts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.length === 0 ? (
          <div className="col-span-full">
            <div className="card">
              <div className="card-body text-center py-12">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No accounts yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Create your first account to start tracking your finances
                </p>
                <button
                  onClick={() => setShowAddAccount(true)}
                  className="btn btn-primary"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Account
                </button>
              </div>
            </div>
          </div>
        ) : (
          accountStats.map((account) => (
            <div key={account.id} className="card">
              <div className="card-body">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                      style={{ backgroundColor: account.color + '20' }}
                    >
                      <span>{account.icon}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {account.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {accountTypeLabels[account.type]}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEdit(account)}
                      className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(account.id!)}
                      className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Balance */}
                <div className="mb-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Current Balance</p>
                  <p className={`text-2xl font-bold ${
                    account.currentBalance >= 0 
                      ? 'text-gray-900 dark:text-white' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {formatCurrency(account.currentBalance)}
                  </p>
                </div>

                {/* Account Stats */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Income</span>
                    <span className="text-green-600 font-medium">
                      +{formatCurrency(account.totalIncome)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Expenses</span>
                    <span className="text-red-600 font-medium">
                      -{formatCurrency(account.totalExpenses)}
                    </span>
                  </div>
                  {account.transfersIn > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Transfers In</span>
                      <span className="text-blue-600 font-medium">
                        +{formatCurrency(account.transfersIn)}
                      </span>
                    </div>
                  )}
                  {account.transfersOut > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Transfers Out</span>
                      <span className="text-blue-600 font-medium">
                        -{formatCurrency(account.transfersOut)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-gray-600 dark:text-gray-400">Net Change</span>
                    <span className={`font-medium ${
                      account.netChange >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {account.netChange >= 0 ? '+' : ''}{formatCurrency(account.netChange)}
                    </span>
                  </div>
                </div>

                {/* Transaction Count */}
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      {account.transactionCount} transactions
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">
                      Since {formatDate(account.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Account Modal */}
      {showAddAccount && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" />
            
            <div className="relative w-full max-w-md transform rounded-lg bg-white dark:bg-gray-800 shadow-xl">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {editingAccount ? 'Edit Account' : 'Create Account'}
                  </h3>
                  <button
                    onClick={() => {
                      setShowAddAccount(false);
                      setEditingAccount(null);
                      setFormData({
                        name: '',
                        type: 'cash',
                        currency: 'USD',
                        openingBalance: '',
                        color: '#3b82f6',
                        icon: '💵'
                      });
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Account Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="input"
                      placeholder="e.g., Main Checking Account"
                      required
                    />
                  </div>

                  {/* Account Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(Object.keys(accountTypeLabels) as AccountType[]).map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => handleAccountTypeChange(type)}
                          className={`p-3 rounded-lg border text-left transition-colors ${
                            formData.type === type
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">{accountTypeIcons[type]}</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {accountTypeLabels[type]}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Currency */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Currency
                    </label>
                    <select
                      value={formData.currency}
                      onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                      className="input"
                    >
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                      <option value="JPY">JPY - Japanese Yen</option>
                      <option value="CAD">CAD - Canadian Dollar</option>
                      <option value="AUD">AUD - Australian Dollar</option>
                    </select>
                  </div>

                  {/* Opening Balance */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Opening Balance
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.openingBalance}
                      onChange={(e) => setFormData({ ...formData, openingBalance: e.target.value })}
                      className="input"
                      placeholder="0.00"
                    />
                  </div>

                  {/* Color */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Color
                    </label>
                    <div className="flex gap-2">
                      {['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'].map(color => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setFormData({ ...formData, color })}
                          className={`w-8 h-8 rounded-lg border-2 ${
                            formData.color === color ? 'border-gray-900 dark:border-white' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddAccount(false);
                        setEditingAccount(null);
                      }}
                      className="flex-1 btn btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 btn btn-primary"
                    >
                      {editingAccount ? 'Update' : 'Create'} Account
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounts;
