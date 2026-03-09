import { useState, useEffect } from 'react';
import { Plus, Calendar, Clock, DollarSign, Tag, Edit, Trash2, Play, Pause } from 'lucide-react';
import { useAppStore } from '@/store';
import { RecurringRule, RecurrenceFrequency } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import RecurringRuleForm from '@/components/recurring/RecurringRuleForm';

export default function Recurring() {
  const { recurringRules, categories, accounts, createRecurringRule, updateRecurringRule, deleteRecurringRule, generateRecurringTransactions } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [editingRule, setEditingRule] = useState<RecurringRule | null>(null);

  const activeRules = recurringRules.filter(rule => rule.active);
  const inactiveRules = recurringRules.filter(rule => !rule.active);

  const handleEdit = (rule: RecurringRule) => {
    setEditingRule(rule);
    setShowForm(true);
  };

  const handleDelete = async (ruleId: string) => {
    if (confirm('Are you sure you want to delete this recurring rule?')) {
      await deleteRecurringRule(ruleId);
    }
  };

  const handleToggleActive = async (rule: RecurringRule) => {
    await updateRecurringRule(rule.id!, { active: !rule.active });
  };

  const handleGenerateTransactions = async () => {
    const generatedCount = await generateRecurringTransactions();
    alert(`Generated ${generatedCount} transactions from recurring rules`);
  };

  const getCategoryName = (categoryId?: string) => {
    if (!categoryId) return 'Uncategorized';
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Uncategorized';
  };

  const getAccountName = (accountId: string) => {
    const account = accounts.find(a => a.id === accountId);
    return account?.name || 'Unknown Account';
  };

  const getFrequencyLabel = (frequency: RecurrenceFrequency, interval?: number) => {
    const intervalText = interval && interval > 1 ? ` every ${interval}` : '';
    switch (frequency) {
      case 'daily': return `Daily${intervalText}`;
      case 'weekly': return `Weekly${intervalText}`;
      case 'monthly': return `Monthly${intervalText}`;
      case 'yearly': return `Yearly${intervalText}`;
      case 'custom': return 'Custom';
      default: return frequency;
    }
  };

  const RecurringRuleCard = ({ rule }: { rule: RecurringRule }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="font-semibold text-gray-900">
              {rule.templateTransaction.merchant || 'Recurring Transaction'}
            </h3>
            <span className={`px-2 py-1 text-xs rounded-full ${
              rule.active 
                ? 'bg-green-100 text-green-800' 
                : 'bg-gray-100 text-gray-800'
            }`}>
              {rule.active ? 'Active' : 'Paused'}
            </span>
          </div>
          
          <div className="space-y-1 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-4 h-4" />
              <span>{formatCurrency(rule.templateTransaction.amount, rule.templateTransaction.currency)}</span>
              <span className="text-gray-400">•</span>
              <span className={`font-medium ${
                rule.templateTransaction.type === 'expense' ? 'text-red-600' : 'text-green-600'
              }`}>
                {rule.templateTransaction.type}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>{getFrequencyLabel(rule.recurrence.frequency, rule.recurrence.interval)}</span>
              <span className="text-gray-400">•</span>
              <span>Next: {formatDate(rule.nextRunAt)}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Tag className="w-4 h-4" />
              <span>{getCategoryName(rule.templateTransaction.categoryId)}</span>
              <span className="text-gray-400">•</span>
              <span>{getAccountName(rule.templateTransaction.accountId)}</span>
            </div>
            
            {rule.templateTransaction.note && (
              <div className="text-gray-500 italic">
                {rule.templateTransaction.note}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2 ml-4">
          <button
            onClick={() => handleToggleActive(rule)}
            className={`p-2 rounded-lg transition-colors ${
              rule.active
                ? 'text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50'
                : 'text-green-600 hover:text-green-700 hover:bg-green-50'
            }`}
            title={rule.active ? 'Pause rule' : 'Activate rule'}
          >
            {rule.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          
          <button
            onClick={() => handleEdit(rule)}
            className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit rule"
          >
            <Edit className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => handleDelete(rule.id!)}
            className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete rule"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recurring Transactions</h1>
          <p className="text-gray-600 mt-1">Manage your automated recurring transactions</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleGenerateTransactions}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <Clock className="w-4 h-4" />
            <span>Generate Now</span>
          </button>
          
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Rule</span>
          </button>
        </div>
      </div>

      {showForm && (
        <RecurringRuleForm
          rule={editingRule}
          onSubmit={async (ruleData) => {
            if (editingRule) {
              await updateRecurringRule(editingRule.id!, ruleData);
            } else {
              await createRecurringRule(ruleData);
            }
            setShowForm(false);
            setEditingRule(null);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingRule(null);
          }}
        />
      )}

      {activeRules.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Active Rules ({activeRules.length})</h2>
          <div className="space-y-3">
            {activeRules.map(rule => (
              <RecurringRuleCard key={rule.id} rule={rule} />
            ))}
          </div>
        </div>
      )}

      {inactiveRules.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Paused Rules ({inactiveRules.length})</h2>
          <div className="space-y-3">
            {inactiveRules.map(rule => (
              <RecurringRuleCard key={rule.id} rule={rule} />
            ))}
          </div>
        </div>
      )}

      {recurringRules.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No recurring transactions</h3>
          <p className="text-gray-600 mb-6">
            Create your first recurring rule to automate repeated transactions like rent, salary, or subscriptions.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Rule</span>
          </button>
        </div>
      )}
    </div>
  );
}
