import * as React from 'react';
import { useState } from 'react';
import { User, Moon, Sun, Monitor, Globe, Download, Upload, Trash2, Shield, Bell, Palette, Mic, Volume2, FileSpreadsheet } from 'lucide-react';
import { useAppStore } from '../store';
import { useTheme } from '../contexts/ThemeContext';
import { exportDatabase, resetDatabase } from '../lib/db';
import { UserPreferences } from '../types';
import CSVImport from '../components/import/CSVImport';

const Settings: React.FC = () => {
  const { userPreferences, accounts, updateUserPreferences, transactions } = useAppStore();
  const { theme, setTheme } = useTheme();
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showCSVImport, setShowCSVImport] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    if (userPreferences) {
      updateUserPreferences({ theme: newTheme });
    }
  };

  const handleCurrencyChange = (currency: string) => {
    if (userPreferences) {
      updateUserPreferences({ currency });
    }
  };

  const handleDefaultAccountChange = (accountId: string) => {
    if (userPreferences) {
      updateUserPreferences({ defaultAccountId: accountId });
    }
  };

  const handleSpeechToggle = (speechEnabled: boolean) => {
    if (userPreferences) {
      updateUserPreferences({ speechEnabled });
    }
  };

  const handleParserSettingsChange = (settings: UserPreferences['parserSettings']) => {
    if (userPreferences) {
      updateUserPreferences({ parserSettings: settings });
    }
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const data = await exportDatabase();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `spendly-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      // Create CSV content
      const headers = ['Date', 'Type', 'Amount', 'Currency', 'Description', 'Category', 'Account', 'Note', 'Tags'];
      const csvRows = [headers.join(',')];

      transactions.forEach(transaction => {
        const row = [
          transaction.date.toISOString().split('T')[0],
          transaction.type,
          transaction.amount.toString(),
          transaction.currency,
          transaction.merchant || '',
          '', // Category name would need lookup
          '', // Account name would need lookup
          transaction.note || '',
          transaction.tags.join(';')
        ];
        csvRows.push(row.join(','));
      });

      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `spendly-transactions-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('CSV export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      // For Excel export, we'll create a simple CSV format that Excel can open
      // In a real implementation, you'd use a library like xlsx or exceljs
      const headers = ['Date', 'Type', 'Amount', 'Currency', 'Description', 'Category', 'Account', 'Note', 'Tags'];
      const csvRows = [headers.join(',')];

      transactions.forEach(transaction => {
        const row = [
          transaction.date.toISOString().split('T')[0],
          transaction.type,
          transaction.amount.toString(),
          transaction.currency,
          transaction.merchant || '',
          '', // Category name would need lookup
          '', // Account name would need lookup
          transaction.note || '',
          transaction.tags.join(';')
        ];
        csvRows.push(row.join(','));
      });

      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `spendly-transactions-${new Date().toISOString().split('T')[0]}.xls`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Excel export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleResetData = async () => {
    setIsResetting(true);
    try {
      await resetDatabase();
      window.location.reload();
    } catch (error) {
      console.error('Failed to reset data:', error);
      alert('Failed to reset data. Please try again.');
      setIsResetting(false);
    }
  };

  if (!userPreferences) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-gray-600 dark:text-gray-400">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your app preferences
        </p>
      </div>

      {/* Appearance */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
            <Palette className="w-5 h-5 mr-2" />
            Appearance
          </h2>
        </div>
        <div className="card-body space-y-4">
          {/* Theme */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Theme
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => handleThemeChange('light')}
                className={`btn ripple ${
                  theme === 'light'
                    ? 'btn-primary'
                    : 'btn-secondary'
                } animate-fade-in hover-lift`}
                style={{ animationDelay: '0ms' }}
              >
                <div className="flex items-center space-x-3 relative z-10">
                  <Sun className="w-5 h-5 animate-float" style={{ animationDelay: '0.2s' }} />
                  <span className="font-semibold">Light</span>
                </div>
              </button>
              <button
                onClick={() => handleThemeChange('dark')}
                className={`btn ripple ${
                  theme === 'dark'
                    ? 'btn-primary'
                    : 'btn-secondary'
                } animate-fade-in hover-lift`}
                style={{ animationDelay: '100ms' }}
              >
                <div className="flex items-center space-x-3 relative z-10">
                  <Moon className="w-5 h-5 animate-float" style={{ animationDelay: '0.4s' }} />
                  <span className="font-semibold">Dark</span>
                </div>
              </button>
              <button
                onClick={() => handleThemeChange('system')}
                className={`btn ripple ${
                  theme === 'system'
                    ? 'btn-primary'
                    : 'btn-secondary'
                } animate-fade-in hover-lift`}
                style={{ animationDelay: '200ms' }}
              >
                <div className="flex items-center space-x-3 relative z-10">
                  <Monitor className="w-5 h-5 animate-float" style={{ animationDelay: '0.6s' }} />
                  <span className="font-semibold">System</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* General */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
            <Globe className="w-5 h-5 mr-2" />
            General
          </h2>
        </div>
        <div className="card-body space-y-4">
          {/* Currency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Default Currency
            </label>
            <select
              value={userPreferences.currency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="input"
            >
              <option value="USD">USD - US Dollar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="GBP">GBP - British Pound</option>
              <option value="JPY">JPY - Japanese Yen</option>
              <option value="CAD">CAD - Canadian Dollar</option>
              <option value="AUD">AUD - Australian Dollar</option>
              <option value="CHF">CHF - Swiss Franc</option>
              <option value="CNY">CNY - Chinese Yuan</option>
              <option value="INR">INR - Indian Rupee</option>
            </select>
          </div>

          {/* Default Account */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Default Account
            </label>
            <select
              value={userPreferences.defaultAccountId || ''}
              onChange={(e) => handleDefaultAccountChange(e.target.value)}
              className="input"
            >
              <option value="">No default account</option>
              {accounts.filter(a => !a.archived).map(account => (
                <option key={account.id} value={account.id!}>
                  {account.icon} {account.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Voice & Input */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
            <Mic className="w-5 h-5 mr-2" />
            Voice & Input
          </h2>
        </div>
        <div className="card-body space-y-4">
          {/* Speech Recognition */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">Enable Voice Input</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Use voice commands to add transactions
              </p>
            </div>
            <button
              onClick={() => handleSpeechToggle(!userPreferences.speechEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                userPreferences.speechEnabled ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  userPreferences.speechEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Parser Settings */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">Transaction Parser</h3>
            
            {/* Confidence Threshold */}
            <div>
              <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                Confidence Threshold: {userPreferences.parserSettings.confidenceThreshold}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={userPreferences.parserSettings.confidenceThreshold}
                onChange={(e) => handleParserSettingsChange({
                  ...userPreferences.parserSettings,
                  confidenceThreshold: parseInt(e.target.value)
                })}
                className="w-full"
              />
            </div>

            {/* Auto Confirm */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">Auto Confirm</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Automatically save high-confidence transactions
                </p>
              </div>
              <button
                onClick={() => handleParserSettingsChange({
                  ...userPreferences.parserSettings,
                  autoConfirm: !userPreferences.parserSettings.autoConfirm
                })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  userPreferences.parserSettings.autoConfirm ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    userPreferences.parserSettings.autoConfirm ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Data Management
          </h2>
        </div>
        <div className="card-body space-y-4">
          {/* Export */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Export Data</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Download your transactions and data in various formats
            </p>
            <div className="space-y-2">
              <button
                onClick={handleExportData}
                disabled={isExporting}
                className="btn btn-secondary w-full text-left ripple animate-slide-up hover-lift"
                style={{ animationDelay: '0ms' }}
              >
                <Download className="w-4 h-4 mr-3 animate-float" style={{ animationDelay: '0.3s' }} />
                <span className="flex-1">{isExporting ? 'Exporting...' : 'Export JSON Backup'}</span>
                <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
              </button>
              <button
                onClick={handleExportCSV}
                disabled={isExporting}
                className="btn btn-secondary w-full text-left ripple animate-slide-up hover-lift"
                style={{ animationDelay: '100ms' }}
              >
                <Download className="w-4 h-4 mr-3 animate-float" style={{ animationDelay: '0.4s' }} />
                <span className="flex-1">{isExporting ? 'Exporting...' : 'Export CSV'}</span>
                <div className="w-2 h-2 rounded-full bg-success-500 animate-pulse" />
              </button>
              <button
                onClick={handleExportExcel}
                disabled={isExporting}
                className="btn btn-secondary w-full text-left ripple animate-slide-up hover-lift"
                style={{ animationDelay: '200ms' }}
              >
                <FileSpreadsheet className="w-4 h-4 mr-3 animate-float" style={{ animationDelay: '0.5s' }} />
                <span className="flex-1">{isExporting ? 'Exporting...' : 'Export Excel'}</span>
                <div className="w-2 h-2 rounded-full bg-warning-500 animate-pulse" />
              </button>
            </div>
          </div>

          {/* Import */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Import Data</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Import transactions from a CSV file
            </p>
            <button
              onClick={() => setShowCSVImport(true)}
              className="btn btn-primary ripple animate-bounce-in hover-glow"
            >
              <Upload className="w-4 h-4 mr-3 animate-float" style={{ animationDelay: '0.2s' }} />
              Import CSV
            </button>
          </div>

          {/* Reset */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h3 className="text-sm font-medium text-red-600 dark:text-red-400 mb-2">Danger Zone</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Reset all data and start fresh. This action cannot be undone.
            </p>
            <button
              onClick={() => setShowResetConfirm(true)}
              className="btn btn-danger ripple animate-slide-in-right hover-glow"
            >
              <Trash2 className="w-4 h-4 mr-3 animate-float" style={{ animationDelay: '0.2s' }} />
              Reset All Data
            </button>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
            <User className="w-5 h-5 mr-2" />
            About
          </h2>
        </div>
        <div className="card-body space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Version</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Created</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {new Date(userPreferences.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Last Updated</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {new Date(userPreferences.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" />
            
            <div className="relative w-full max-w-md transform rounded-lg bg-white dark:bg-gray-800 shadow-xl">
              <div className="p-6">
                <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 dark:bg-red-900/20 rounded-full mb-4">
                  <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-center text-gray-900 dark:text-white mb-2">
                  Reset All Data
                </h3>
                <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
                  Are you sure you want to reset all data? This will permanently delete all transactions, accounts, budgets, and settings. This action cannot be undone.
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="flex-1 btn btn-secondary ripple animate-scale-in hover-lift"
                    disabled={isResetting}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleResetData}
                    className="flex-1 btn btn-danger ripple animate-scale-in hover-glow"
                    disabled={isResetting}
                  >
                    {isResetting ? 'Resetting...' : 'Reset Everything'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {showCSVImport && (
        <CSVImport onClose={() => setShowCSVImport(false)} />
      )}
    </div>
  );
};

export default Settings;
