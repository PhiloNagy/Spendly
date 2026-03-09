import * as React from 'react';
import { useState, useMemo } from 'react';
import { Plus, Target, AlertTriangle, TrendingUp, Edit2, Trash2, X, Check } from 'lucide-react';
import { useAppStore } from '../store';
import { formatCurrency, formatDate, calculatePercentage } from '../lib/utils';
import { Budget, Category } from '../types';

const Budgets: React.FC = () => {
  const {
    budgets,
    categories,
    transactions,
    addBudget,
    updateBudget,
    deleteBudget,
    openQuickAdd
  } = useAppStore();

  const [showAddBudget, setShowAddBudget] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [formData, setFormData] = useState<{
    categoryId: string;
    amount: string;
    period: 'monthly' | 'weekly' | 'yearly';
    alertThresholds: {
      warning: number;
      critical: number;
    };
    rollover: boolean;
  }>({
    categoryId: '',
    amount: '',
    period: 'monthly',
    alertThresholds: {
      warning: 80,
      critical: 100
    },
    rollover: false
  });

  // Calculate budget progress and spending
  const budgetProgress = useMemo(() => {
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return budgets.map(budget => {
      // Get transactions for this budget's period
      const budgetTransactions = transactions.filter(t => {
        if (t.type !== 'expense') return false;
        
        const transactionDate = new Date(t.date);
        
        // For category budgets, filter by category
        if (budget.categoryId) {
          return t.categoryId === budget.categoryId && 
                 transactionDate >= currentMonth && 
                 transactionDate <= nextMonth;
        }
        
        // For global budget, include all expenses
        return transactionDate >= currentMonth && transactionDate <= nextMonth;
      });

      const spent = budgetTransactions.reduce((sum, t) => sum + t.amount, 0);
      const remaining = budget.amount - spent;
      const utilization = calculatePercentage(spent, budget.amount);
      
      // Determine alert level
      let alertLevel: 'normal' | 'warning' | 'critical' | 'exceeded' = 'normal';
      if (utilization >= budget.alertThresholds.critical) {
        alertLevel = utilization >= 100 ? 'exceeded' : 'critical';
      } else if (utilization >= budget.alertThresholds.warning) {
        alertLevel = 'warning';
      }

      return {
        ...budget,
        spent,
        remaining,
        utilization,
        alertLevel,
        transactionCount: budgetTransactions.length
      };
    });
  }, [budgets, transactions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const budgetData = {
      categoryId: formData.categoryId || undefined,
      amount: parseFloat(formData.amount),
      currency: 'USD',
      period: formData.period,
      startDate: new Date(),
      alertThresholds: formData.alertThresholds,
      rollover: formData.rollover
    };

    if (editingBudget) {
      updateBudget(editingBudget.id!, budgetData);
      setEditingBudget(null);
    } else {
      addBudget(budgetData);
    }

    setShowAddBudget(false);
    setFormData({
      categoryId: '',
      amount: '',
      period: 'monthly',
      alertThresholds: { warning: 80, critical: 100 },
      rollover: false
    });
  };

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setFormData({
      categoryId: budget.categoryId || '',
      amount: budget.amount.toString(),
      period: budget.period,
      alertThresholds: budget.alertThresholds,
      rollover: budget.rollover
    });
    setShowAddBudget(true);
  };

  const handleDelete = (budgetId: string) => {
    deleteBudget(budgetId);
  };

  const getAlertColor = (level: string) => {
    switch (level) {
      case 'exceeded': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      case 'critical': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20';
      case 'warning': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
      default: return 'text-green-600 bg-green-100 dark:bg-green-900/20';
    }
  };

  const getProgressColor = (utilization: number, thresholds: { warning: number; critical: number }) => {
    if (utilization >= 100) return 'bg-red-500';
    if (utilization >= thresholds.critical) return 'bg-orange-500';
    if (utilization >= thresholds.warning) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getCategoryName = (categoryId?: string) => {
    if (!categoryId) return 'Global Budget';
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Unknown Category';
  };

  const getCategoryIcon = (categoryId?: string) => {
    if (!categoryId) return '🌍';
    const category = categories.find(c => c.id === categoryId);
    return category?.icon || '📁';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Budgets
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Set and track your spending budgets
          </p>
        </div>
        <button
          onClick={() => setShowAddBudget(true)}
          className="mt-4 sm:mt-0 btn btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Budget
        </button>
      </div>

      {/* Budget Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Budget</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(budgets.reduce((sum, b) => sum + b.amount, 0))}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(budgetProgress.reduce((sum, b) => sum + b.spent, 0))}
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
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Remaining</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(budgetProgress.reduce((sum, b) => sum + b.remaining, 0))}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Budget List */}
      <div className="space-y-4">
        {budgetProgress.length === 0 ? (
          <div className="card">
            <div className="card-body text-center py-12">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No budgets set
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Create your first budget to start tracking your spending
              </p>
              <button
                onClick={() => setShowAddBudget(true)}
                className="btn btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Budget
              </button>
            </div>
          </div>
        ) : (
          budgetProgress.map((budget) => (
            <div key={budget.id} className="card">
              <div className="card-body">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <span className="text-lg">{getCategoryIcon(budget.categoryId)}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {getCategoryName(budget.categoryId)}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {budget.period.charAt(0).toUpperCase() + budget.period.slice(1)} budget
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEdit(budget)}
                      className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(budget.id!)}
                      className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      {formatCurrency(budget.spent)} of {formatCurrency(budget.amount)}
                    </span>
                    <span className={`font-medium ${getAlertColor(budget.alertLevel).split(' ')[0]}`}>
                      {budget.utilization.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(budget.utilization, budget.alertThresholds)}`}
                      style={{ width: `${Math.min(budget.utilization, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Alert Status */}
                {budget.alertLevel !== 'normal' && (
                  <div className={`mt-3 p-2 rounded-lg flex items-center ${getAlertColor(budget.alertLevel)}`}>
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    <span className="text-sm font-medium">
                      {budget.alertLevel === 'exceeded' && 'Budget exceeded!'}
                      {budget.alertLevel === 'critical' && 'Critical: Almost at limit'}
                      {budget.alertLevel === 'warning' && 'Warning: Approaching limit'}
                    </span>
                  </div>
                )}

                {/* Additional Info */}
                <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Remaining</p>
                    <p className={`font-medium ${budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(budget.remaining)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Transactions</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {budget.transactionCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Daily Average</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(budget.spent / 30)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Budget Modal */}
      {showAddBudget && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" />
            
            <div className="relative w-full max-w-md transform rounded-lg bg-white dark:bg-gray-800 shadow-xl">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {editingBudget ? 'Edit Budget' : 'Create Budget'}
                  </h3>
                  <button
                    onClick={() => {
                      setShowAddBudget(false);
                      setEditingBudget(null);
                      setFormData({
                        categoryId: '',
                        amount: '',
                        period: 'monthly',
                        alertThresholds: { warning: 80, critical: 100 },
                        rollover: false
                      });
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Budget Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Budget Type
                    </label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      className="input"
                      required
                    >
                      <option value="">Global Budget (All Categories)</option>
                      {categories
                        .filter(c => c.type === 'expense' && !c.archived)
                        .map(category => (
                          <option key={category.id} value={category.id!}>
                            {category.icon} {category.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Amount */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Budget Amount
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="input"
                      placeholder="0.00"
                      required
                    />
                  </div>

                  {/* Period */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Period
                    </label>
                    <select
                      value={formData.period}
                      onChange={(e) => setFormData({ ...formData, period: e.target.value as any })}
                      className="input"
                    >
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>

                  {/* Alert Thresholds */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Alert Thresholds
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                          Warning (%)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={formData.alertThresholds.warning}
                          onChange={(e) => setFormData({
                            ...formData,
                            alertThresholds: {
                              ...formData.alertThresholds,
                              warning: parseInt(e.target.value) || 80
                            }
                          })}
                          className="input"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                          Critical (%)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={formData.alertThresholds.critical}
                          onChange={(e) => setFormData({
                            ...formData,
                            alertThresholds: {
                              ...formData.alertThresholds,
                              critical: parseInt(e.target.value) || 100
                            }
                          })}
                          className="input"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Rollover */}
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="rollover"
                      checked={formData.rollover}
                      onChange={(e) => setFormData({ ...formData, rollover: e.target.checked })}
                      className="mr-2"
                    />
                    <label htmlFor="rollover" className="text-sm text-gray-700 dark:text-gray-300">
                      Rollover unused amount to next period
                    </label>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddBudget(false);
                        setEditingBudget(null);
                      }}
                      className="flex-1 btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 btn-primary"
                    >
                      {editingBudget ? 'Update' : 'Create'} Budget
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

export default Budgets;
