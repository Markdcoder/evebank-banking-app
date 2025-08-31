import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Transaction, supabase } from '../lib/supabase';
import Header from '../components/Header';
import TransactionHistory from '../components/TransactionHistory';
import { Filter, Download, Calendar, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

const TransactionsPage: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'completed', 'pending', 'failed'
  const [typeFilter, setTypeFilter] = useState('all'); // 'all', 'wire_transfer', 'bill_payment', 'account_transfer', 'deposit'
  const [dateRange, setDateRange] = useState('30'); // '7', '30', '90', 'all'

  useEffect(() => {
    if (user) {
      loadTransactions();
    }
  }, [user]);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading transactions:', error);
        return;
      }

      setTransactions(data || []);
    } catch (error) {
      console.error('Error in loadTransactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter((transaction) => {
    // Status filter
    const matchesStatus = filter === 'all' || transaction.status === filter;
    
    // Type filter
    const matchesType = typeFilter === 'all' || transaction.transaction_type === typeFilter;
    
    // Date filter
    let matchesDate = true;
    if (dateRange !== 'all') {
      const days = parseInt(dateRange);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      matchesDate = new Date(transaction.created_at) >= cutoffDate;
    }
    
    return matchesStatus && matchesType && matchesDate;
  });

  const calculateStats = () => {
    const completed = filteredTransactions.filter(t => t.status === 'completed');
    const totalIn = completed
      .filter(t => t.transaction_type === 'deposit')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalOut = completed
      .filter(t => t.transaction_type !== 'deposit')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      totalTransactions: filteredTransactions.length,
      totalIn,
      totalOut,
      netFlow: totalIn - totalOut,
    };
  };

  const stats = calculateStats();

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case 'wire_transfer':
        return 'Wire Transfer';
      case 'bill_payment':
        return 'Bill Payment';
      case 'account_transfer':
        return 'Account Transfer';
      case 'deposit':
        return 'Deposit';
      default:
        return 'Transaction';
    }
  };

  const formatAmount = (amount: number, currency: string = 'USD') => {
    return amount.toLocaleString('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const exportTransactions = () => {
    // In a real app, this would generate a CSV or PDF export
    const csvContent = [
      ['Date', 'Type', 'Description', 'Amount', 'Currency', 'Status', 'Reference'],
      ...filteredTransactions.map(t => [
        new Date(t.created_at).toLocaleDateString(),
        getTransactionTypeLabel(t.transaction_type),
        t.description || '',
        t.amount.toString(),
        t.currency,
        t.status,
        t.reference_number
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNotificationClick={() => {}} unreadCount={0} />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Transaction History</h1>
              <p className="text-gray-600 mt-2">View and manage all your banking transactions</p>
            </div>
            <button
              onClick={exportTransactions}
              className="evebank-button-secondary flex items-center space-x-2"
            >
              <Download className="h-5 w-5" />
              <span>Export</span>
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="evebank-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalTransactions}</p>
                </div>
                <div className="p-3 bg-primary-100 rounded-full">
                  <DollarSign className="h-6 w-6 text-primary-600" />
                </div>
              </div>
            </div>

            <div className="evebank-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Money In</p>
                  <p className="text-2xl font-bold text-success-600">
                    {formatAmount(stats.totalIn)}
                  </p>
                </div>
                <div className="p-3 bg-success-100 rounded-full">
                  <TrendingUp className="h-6 w-6 text-success-600" />
                </div>
              </div>
            </div>

            <div className="evebank-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Money Out</p>
                  <p className="text-2xl font-bold text-error-600">
                    {formatAmount(stats.totalOut)}
                  </p>
                </div>
                <div className="p-3 bg-error-100 rounded-full">
                  <TrendingDown className="h-6 w-6 text-error-600" />
                </div>
              </div>
            </div>

            <div className="evebank-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Net Flow</p>
                  <p className={`text-2xl font-bold ${
                    stats.netFlow >= 0 ? 'text-success-600' : 'text-error-600'
                  }`}>
                    {formatAmount(Math.abs(stats.netFlow))}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${
                  stats.netFlow >= 0 ? 'bg-success-100' : 'bg-error-100'
                }`}>
                  {stats.netFlow >= 0 ? (
                    <TrendingUp className="h-6 w-6 text-success-600" />
                  ) : (
                    <TrendingDown className="h-6 w-6 text-error-600" />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="evebank-card mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="evebank-input"
                >
                  <option value="all">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="evebank-input"
                >
                  <option value="all">All Types</option>
                  <option value="deposit">Deposits</option>
                  <option value="wire_transfer">Wire Transfers</option>
                  <option value="bill_payment">Bill Payments</option>
                  <option value="account_transfer">Account Transfers</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="evebank-input"
                >
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                  <option value="all">All time</option>
                </select>
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setFilter('all');
                    setTypeFilter('all');
                    setDateRange('30');
                  }}
                  className="evebank-button-secondary w-full"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          </div>

          {/* Transactions List */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
            </div>
          ) : (
            <TransactionHistory transactions={filteredTransactions} showAll={true} />
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionsPage;