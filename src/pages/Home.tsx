import React from 'react';
import { useAppStore } from '../store';
import { formatCurrency, formatDate } from '../lib/utils';
import { TrendingUp, TrendingDown, DollarSign, Target } from 'lucide-react';

const Home: React.FC = () => {
  const { getDashboardStats, accounts, categories } = useAppStore();
  const stats = getDashboardStats();

  const StatCard: React.FC<{
    title: string;
    value: string;
    change?: number;
    icon: React.ReactNode;
    trend?: 'up' | 'down';
  }> = ({ title, value, change, icon, trend }) => (
    <div className="card">
      <div className="card-body">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
            {change !== undefined && (
              <div className={`flex items-center mt-1 text-sm ${
                change > 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {trend === 'up' ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                {Math.abs(change)}%
              </div>
            )}
          </div>
          <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
            {icon}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Here's your financial overview for today
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Spending"
          value={formatCurrency(stats.todaySpent)}
          icon={<DollarSign className="w-6 h-6 text-primary-600" />}
        />
        <StatCard
          title="This Week"
          value={formatCurrency(stats.weekSpent)}
          icon={<TrendingUp className="w-6 h-6 text-success-600" />}
        />
        <StatCard
          title="This Month"
          value={formatCurrency(stats.monthSpent)}
          icon={<Target className="w-6 h-6 text-warning-600" />}
        />
        <StatCard
          title="Budget Remaining"
          value={formatCurrency(stats.remainingBudget)}
          icon={<Target className="w-6 h-6 text-primary-600" />}
        />
      </div>

      {/* Budget Progress */}
      {stats.budgetUtilization > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Monthly Budget
            </h2>
          </div>
          <div className="card-body">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Spent</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {formatCurrency(stats.monthSpent)} / {formatCurrency(stats.monthSpent + stats.remainingBudget)}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    stats.budgetUtilization > 100
                      ? 'bg-danger-600'
                      : stats.budgetUtilization > 80
                      ? 'bg-warning-600'
                      : 'bg-success-600'
                  }`}
                  style={{ width: `${Math.min(stats.budgetUtilization, 100)}%` }}
                />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {stats.budgetUtilization.toFixed(1)}% of budget used
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Account Balances */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Account Balances
          </h2>
        </div>
        <div className="card-body">
          <div className="space-y-3">
            {stats.accountBalances.slice(0, 5).map((account) => (
              <div key={account.id} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-lg">{account.icon || '💳'}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{account.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{account.type}</p>
                  </div>
                </div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(account.currentBalance)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Transactions
          </h2>
        </div>
        <div className="card-body">
          <div className="space-y-3">
            {stats.recentTransactions.slice(0, 5).map((transaction) => {
              const category = categories.find(c => c.id === transaction.categoryId);
              return (
                <div key={transaction.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mr-3">
                      <span className="text-lg">{category?.icon || '📝'}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {transaction.merchant || category?.name || 'Transaction'}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(transaction.date)}
                      </p>
                    </div>
                  </div>
                  <p className={`font-semibold ${
                    transaction.type === 'expense'
                      ? 'text-danger-600'
                      : transaction.type === 'income'
                      ? 'text-success-600'
                      : 'text-gray-600'
                  }`}>
                    {transaction.type === 'expense' ? '-' : '+'}
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Categories */}
      {stats.topCategories.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Top Spending Categories
            </h2>
          </div>
          <div className="card-body">
            <div className="space-y-3">
              {stats.topCategories.map((category, index) => {
                const categoryData = categories.find(c => c.id === category.categoryId);
                return (
                  <div key={category.categoryId} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mr-3">
                        <span className="text-sm">{categoryData?.icon || '📊'}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {category.categoryName}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {category.percentage.toFixed(1)}% of spending
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(category.amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
