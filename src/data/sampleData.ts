import { Transaction } from '@/types';

export const sampleTransactions: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    type: 'expense',
    amount: 5.50,
    currency: 'USD',
    categoryId: '', // Will be set after categories are created
    merchant: 'Starbucks',
    accountId: '', // Will be set after accounts are created
    date: new Date(),
    note: 'Morning coffee',
    tags: ['coffee', 'morning'],
    source: 'manual'
  },
  {
    type: 'expense',
    amount: 25.00,
    currency: 'USD',
    categoryId: '',
    merchant: 'Uber',
    accountId: '',
    date: new Date(Date.now() - 86400000), // Yesterday
    note: 'Ride to work',
    tags: ['transport', 'commute'],
    source: 'manual'
  },
  {
    type: 'expense',
    amount: 120.00,
    currency: 'USD',
    categoryId: '',
    merchant: 'Whole Foods',
    accountId: '',
    date: new Date(Date.now() - 172800000), // 2 days ago
    note: 'Weekly groceries',
    tags: ['groceries', 'weekly'],
    source: 'manual'
  },
  {
    type: 'income',
    amount: 3000.00,
    currency: 'USD',
    categoryId: '',
    merchant: 'Company Inc',
    accountId: '',
    date: new Date(Date.now() - 604800000), // 1 week ago
    note: 'Monthly salary',
    tags: ['salary', 'monthly'],
    source: 'manual'
  },
  {
    type: 'expense',
    amount: 15.99,
    currency: 'USD',
    categoryId: '',
    merchant: 'Netflix',
    accountId: '',
    date: new Date(Date.now() - 2592000000), // 30 days ago
    note: 'Monthly subscription',
    tags: ['subscription', 'entertainment'],
    source: 'manual'
  }
];

export function addSampleData() {
  // This function can be called from the browser console to add sample data
  console.log('Sample data available for testing');
  return sampleTransactions;
}
