import { useState, useEffect } from 'react';
import { X, Calendar, Clock, Info } from 'lucide-react';
import { RecurringRule, RecurrenceFrequency, TransactionType, Account, Category } from '@/types';
import { useAppStore } from '@/store';

interface RecurringRuleFormProps {
  rule?: RecurringRule | null;
  onSubmit: (ruleData: Omit<RecurringRule, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

export default function RecurringRuleForm({ rule, onSubmit, onCancel }: RecurringRuleFormProps) {
  const { accounts, categories } = useAppStore();
  
  const [formData, setFormData] = useState<any>({
    templateTransaction: {
      type: 'expense' as TransactionType,
      amount: '',
      currency: 'USD',
      categoryId: '',
      merchant: '',
      accountId: '',
      toAccountId: '',
      note: '',
      tags: [] as string[],
      source: 'manual' as const,
      date: new Date()
    },
    recurrence: {
      frequency: 'monthly' as RecurrenceFrequency,
      interval: 1,
      endDate: ''
    },
    nextRunAt: new Date(),
    active: true
  });

  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (rule) {
      setFormData({
        templateTransaction: {
          ...rule.templateTransaction,
          amount: rule.templateTransaction.amount.toString(),
          tags: rule.templateTransaction.tags || []
        },
        recurrence: {
          ...rule.recurrence,
          endDate: rule.recurrence.endDate ? rule.recurrence.endDate.toISOString().split('T')[0] : ''
        },
        nextRunAt: rule.nextRunAt,
        active: rule.active
      });
    }
  }, [rule]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const amount = parseFloat(formData.templateTransaction.amount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const submitData = {
      templateTransaction: {
        ...formData.templateTransaction,
        amount,
        tags: formData.templateTransaction.tags,
        date: new Date()
      },
      recurrence: {
        ...formData.recurrence,
        endDate: formData.recurrence.endDate ? new Date(formData.recurrence.endDate) : undefined
      },
      nextRunAt: formData.nextRunAt,
      active: formData.active
    };

    onSubmit(submitData);
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = tagInput.trim();
    if (tag && !formData.templateTransaction.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        templateTransaction: {
          ...prev.templateTransaction,
          tags: [...prev.templateTransaction.tags, tag]
        }
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      templateTransaction: {
        ...prev.templateTransaction,
        tags: prev.templateTransaction.tags.filter(tag => tag !== tagToRemove)
      }
    }));
  };

  const calculateNextRunDate = () => {
    const { frequency, interval } = formData.recurrence;
    const nextRun = new Date();
    
    switch (frequency) {
      case 'daily':
        nextRun.setDate(nextRun.getDate() + (interval || 1));
        break;
      case 'weekly':
        nextRun.setDate(nextRun.getDate() + ((interval || 1) * 7));
        break;
      case 'monthly':
        nextRun.setMonth(nextRun.getMonth() + (interval || 1));
        break;
      case 'yearly':
        nextRun.setFullYear(nextRun.getFullYear() + (interval || 1));
        break;
    }
    
    setFormData(prev => ({ ...prev, nextRunAt: nextRun }));
  };

  useEffect(() => {
    calculateNextRunDate();
  }, [formData.recurrence.frequency, formData.recurrence.interval]);

  const expenseCategories = categories.filter(c => c.type === 'expense' && !c.archived);
  const incomeCategories = categories.filter(c => c.type === 'income' && !c.archived);
  const activeAccounts = accounts.filter(a => !a.archived);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {rule ? 'Edit Recurring Rule' : 'Create Recurring Rule'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Transaction Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Transaction Details</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transaction Type
                </label>
                <select
                  value={formData.templateTransaction.type}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    templateTransaction: {
                      ...prev.templateTransaction,
                      type: e.target.value as TransactionType,
                      categoryId: ''
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.templateTransaction.amount}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    templateTransaction: {
                      ...prev.templateTransaction,
                      amount: e.target.value
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={formData.templateTransaction.merchant}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    templateTransaction: {
                      ...prev.templateTransaction,
                      merchant: e.target.value
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Monthly Rent, Netflix Subscription"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account
                </label>
                <select
                  value={formData.templateTransaction.accountId}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    templateTransaction: {
                      ...prev.templateTransaction,
                      accountId: e.target.value
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select account</option>
                  {activeAccounts.map(account => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={formData.templateTransaction.categoryId}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    templateTransaction: {
                      ...prev.templateTransaction,
                      categoryId: e.target.value
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">No category</option>
                  {(formData.templateTransaction.type === 'expense' ? expenseCategories : incomeCategories).map(category => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Currency
                </label>
                <select
                  value={formData.templateTransaction.currency}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    templateTransaction: {
                      ...prev.templateTransaction,
                      currency: e.target.value
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="JPY">JPY</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Note
              </label>
              <textarea
                value={formData.templateTransaction.note}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  templateTransaction: {
                    ...prev.templateTransaction,
                    note: e.target.value
                  }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={2}
                placeholder="Optional notes about this transaction"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.templateTransaction.tags.map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <form onSubmit={handleAddTag} className="flex space-x-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Add a tag"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add
                </button>
              </form>
            </div>
          </div>

          {/* Recurrence Settings */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recurrence Settings</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frequency
                </label>
                <select
                  value={formData.recurrence.frequency}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    recurrence: {
                      ...prev.recurrence,
                      frequency: e.target.value as RecurrenceFrequency
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Repeat Every
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    min="1"
                    value={formData.recurrence.interval}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      recurrence: {
                        ...prev.recurrence,
                        interval: parseInt(e.target.value) || 1
                      }
                    }))}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <span className="flex items-center text-gray-600">
                    {formData.recurrence.frequency === 'daily' ? 'day(s)' :
                     formData.recurrence.frequency === 'weekly' ? 'week(s)' :
                     formData.recurrence.frequency === 'monthly' ? 'month(s)' :
                     formData.recurrence.frequency === 'yearly' ? 'year(s)' : ''}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date (Optional)
                </label>
                <input
                  type="date"
                  value={formData.recurrence.endDate}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    recurrence: {
                      ...prev.recurrence,
                      endDate: e.target.value
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Next Run Date
                </label>
                <input
                  type="date"
                  value={formData.nextRunAt.toISOString().split('T')[0]}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    nextRunAt: new Date(e.target.value)
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center space-x-2">
              <input
                type="checkbox"
                id="active"
                checked={formData.active}
                onChange={(e) => setFormData(prev => ({ ...prev, active: e.target.checked }))}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="active" className="text-sm text-gray-700">
                Rule is active
              </label>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-blue-50 p-3 rounded-lg">
            <Info className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-blue-800">
              This rule will automatically generate transactions based on the schedule you've set.
              You can pause or delete the rule at any time.
            </span>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {rule ? 'Update Rule' : 'Create Rule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
