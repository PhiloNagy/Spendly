import * as React from 'react';
import { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Filter,
  Download,
  Eye,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { useAppStore } from '../store';
import { formatCurrency, formatDate, calculatePercentage } from '../lib/utils';
import { format } from 'date-fns';
import { Transaction, TransactionType } from '../types';

const COLORS = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#10b981', // green
  '#f59e0b', // yellow
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
];

const Analytics: React.FC = () => {
  const { transactions, categories, accounts } = useAppStore();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');
  const [selectedChart, setSelectedChart] = useState<'overview' | 'categories' | 'trends' | 'accounts'>('overview');

  // Filter transactions based on time range
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    let startDate: Date;

    switch (timeRange) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    return transactions.filter(t => new Date(t.date) >= startDate);
  }, [transactions, timeRange]);

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    const expenses = filteredTransactions.filter(t => t.type === 'expense');
    const income = filteredTransactions.filter(t => t.type === 'income');

    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
    const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
    const netSavings = totalIncome - totalExpenses;

    // Calculate previous period for comparison
    const now = new Date();
    let previousStartDate: Date;
    let periodStartDate: Date;

    switch (timeRange) {
      case 'week':
        periodStartDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        previousStartDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        periodStartDate = new Date(now.getFullYear(), now.getMonth(), 1);
        previousStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        break;
      case 'year':
        periodStartDate = new Date(now.getFullYear(), 0, 1);
        previousStartDate = new Date(now.getFullYear() - 1, 0, 1);
        break;
    }

    const previousPeriodTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      return date >= previousStartDate && date < periodStartDate;
    });

    const previousExpenses = previousPeriodTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const previousIncome = previousPeriodTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenseChange = previousExpenses > 0 
      ? calculatePercentage(totalExpenses - previousExpenses, previousExpenses)
      : 0;
    const incomeChange = previousIncome > 0
      ? calculatePercentage(totalIncome - previousIncome, previousIncome)
      : 0;

    return {
      totalExpenses,
      totalIncome,
      netSavings,
      expenseChange,
      incomeChange,
      transactionCount: filteredTransactions.length,
      averageTransaction: filteredTransactions.length > 0 
        ? totalExpenses / filteredTransactions.filter(t => t.type === 'expense').length
        : 0
    };
  }, [filteredTransactions, transactions, timeRange]);

  // Category breakdown data
  const categoryData = useMemo(() => {
    const expensesByCategory: Record<string, number> = {};
    
    filteredTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const category = categories.find(c => c.id === t.categoryId);
        const categoryName = category?.name || 'Uncategorized';
        expensesByCategory[categoryName] = (expensesByCategory[categoryName] || 0) + t.amount;
      });

    return Object.entries(expensesByCategory)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: calculatePercentage(amount, summaryStats.totalExpenses)
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 8);
  }, [filteredTransactions, categories, summaryStats.totalExpenses]);

  // Monthly trend data
  const monthlyTrendData = useMemo(() => {
    const now = new Date();
    const months = [];
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      
      const monthTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate >= date && transactionDate <= monthEnd;
      });

      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      months.push({
        month: format(date, 'MMM yyyy'),
        expenses,
        income,
        net: income - expenses
      });
    }

    return months;
  }, [transactions]);

  // Account distribution data
  const accountData = useMemo(() => {
    const expensesByAccount: Record<string, { name: string; amount: number; transactions: number }> = {};
    
    filteredTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const account = accounts.find(a => a.id === t.accountId);
        const accountName = account?.name || 'Unknown';
        
        if (!expensesByAccount[accountName]) {
          expensesByAccount[accountName] = { name: accountName, amount: 0, transactions: 0 };
        }
        
        expensesByAccount[accountName].amount += t.amount;
        expensesByAccount[accountName].transactions += 1;
      });

    return Object.values(expensesByAccount)
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions, accounts]);

  // Top merchants data
  const merchantData = useMemo(() => {
    const expensesByMerchant: Record<string, number> = {};
    
    filteredTransactions
      .filter(t => t.type === 'expense' && t.merchant)
      .forEach(t => {
        const merchant = t.merchant!;
        expensesByMerchant[merchant] = (expensesByMerchant[merchant] || 0) + t.amount;
      });

    return Object.entries(expensesByMerchant)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10);
  }, [filteredTransactions]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-gray-900 dark:text-white">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Insights and trends about your spending
          </p>
        </div>
        <div className="flex items-center gap-2 mt-4 sm:mt-0">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as 'week' | 'month' | 'year')}
            className="input"
          >
            <option value="week">Last Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
          <button className="btn btn-secondary">
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Expenses</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(summaryStats.totalExpenses)}
                </p>
                {summaryStats.expenseChange !== 0 && (
                  <div className={`flex items-center mt-1 text-sm ${
                    summaryStats.expenseChange > 0 ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {summaryStats.expenseChange > 0 ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
                    {Math.abs(summaryStats.expenseChange)}% from last {timeRange}
                  </div>
                )}
              </div>
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Income</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(summaryStats.totalIncome)}
                </p>
                {summaryStats.incomeChange !== 0 && (
                  <div className={`flex items-center mt-1 text-sm ${
                    summaryStats.incomeChange > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {summaryStats.incomeChange > 0 ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
                    {Math.abs(summaryStats.incomeChange)}% from last {timeRange}
                  </div>
                )}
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
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Net Savings</p>
                <p className={`text-2xl font-bold ${
                  summaryStats.netSavings >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatCurrency(summaryStats.netSavings)}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {summaryStats.totalIncome > 0 
                    ? `${calculatePercentage(summaryStats.netSavings, summaryStats.totalIncome)}% of income`
                    : 'No income'
                  }
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Transactions</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {summaryStats.transactionCount}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Avg: {formatCurrency(summaryStats.averageTransaction)}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Navigation */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        {[
          { id: 'overview', label: 'Overview', icon: Eye },
          { id: 'categories', label: 'Categories', icon: Filter },
          { id: 'trends', label: 'Trends', icon: TrendingUp },
          { id: 'accounts', label: 'Accounts', icon: DollarSign }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setSelectedChart(id as any)}
            className={`flex items-center px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              selectedChart === id
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <Icon className="w-4 h-4 mr-2" />
            {label}
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="space-y-6">
        {selectedChart === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Pie Chart */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Spending by Category
                </h3>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name} ${percentage}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="amount"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Monthly Trend */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Monthly Trend
                </h3>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyTrendData.slice(-6)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `$${value}`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line type="monotone" dataKey="expenses" stroke="#ef4444" name="Expenses" />
                    <Line type="monotone" dataKey="income" stroke="#10b981" name="Income" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {selectedChart === 'categories' && (
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Category Breakdown
              </h3>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={categoryData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={(value) => `$${value}`} />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="amount" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {selectedChart === 'trends' && (
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Income vs Expenses Trend
              </h3>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `$${value}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area type="monotone" dataKey="expenses" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="income" stackId="2" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {selectedChart === 'accounts' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Account Distribution */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Spending by Account
                </h3>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={accountData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name} ${calculatePercentage(accountData.find(a => a.name === name)?.amount || 0, summaryStats.totalExpenses)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="amount"
                    >
                      {accountData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Merchants */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Top Merchants
                </h3>
              </div>
              <div className="card-body">
                <div className="space-y-3">
                  {merchantData.slice(0, 8).map((merchant, index) => (
                    <div key={merchant.name} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {index + 1}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {merchant.name}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(merchant.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
