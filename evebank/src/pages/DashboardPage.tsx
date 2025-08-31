import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Account, Transaction, Notification } from '../lib/supabase';
import Header from '../components/Header';
import AccountCard from '../components/AccountCard';
import QuickActions from '../components/QuickActions';
import TransactionHistory from '../components/TransactionHistory';
import CurrencyExchange from '../components/CurrencyExchange';
import NotificationPanel from '../components/NotificationPanel';
import { PlusCircle, TrendingUp, DollarSign, CreditCard, Bell } from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadAccounts(),
        loadTransactions(),
        loadNotifications(),
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAccounts = async () => {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading accounts:', error);
      return;
    }

    setAccounts(data || []);
  };

  const loadTransactions = async () => {
    try {
      // Get transactions through accounts (since transactions don't have user_id directly)
      if (accounts.length === 0) {
        // If accounts aren't loaded yet, try to load them first
        const { data: accountData } = await supabase
          .from('accounts')
          .select('id')
          .eq('user_id', user?.id);
        
        if (accountData && accountData.length > 0) {
          const accountIds = accountData.map(acc => acc.id);
          const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .in('account_id', accountIds)
            .order('created_at', { ascending: false })
            .limit(10);

          if (!error) {
            setTransactions(data || []);
          }
        }
      } else {
        // Use already loaded accounts
        const accountIds = accounts.map(acc => acc.id);
        if (accountIds.length > 0) {
          const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .in('account_id', accountIds)
            .order('created_at', { ascending: false })
            .limit(10);

          if (!error) {
            setTransactions(data || []);
          }
        }
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const loadNotifications = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('get-notifications', {
        body: { action: 'get', limit: 10 },
      });

      if (error) {
        console.error('Error loading notifications:', error);
        return;
      }

      if (data?.data) {
        setNotifications(data.data.notifications || []);
        setUnreadCount(data.data.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error in loadNotifications:', error);
    }
  };

  const calculateTotalBalance = () => {
    return accounts.reduce((total, account) => total + account.balance, 0);
  };

  const getBalanceChangePercentage = () => {
    // Mock calculation - in real app, you'd compare with previous period
    return 2.4;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50">
        <Header onNotificationClick={() => {}} unreadCount={0} />
        <div className="flex flex-col items-center justify-center h-96 space-y-6">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-navy border-t-transparent"></div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-primary-navy">Loading your banking dashboard</h3>
            <p className="text-gray-600 mt-1">Securing your financial data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50 relative">
      {/* Header */}
      <Header 
        onNotificationClick={() => setShowNotifications(!showNotifications)}
        unreadCount={unreadCount}
      />

      {/* Notification Panel */}
      {showNotifications && (
        <NotificationPanel
          notifications={notifications}
          onClose={() => setShowNotifications(false)}
          onMarkAsRead={loadNotifications}
        />
      )}

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Premium Welcome Section */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <h1 className="text-4xl font-black text-primary-navy mb-2">
                Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}
                {profile?.first_name ? `, ${profile.first_name}` : ''}!
              </h1>
              <p className="text-xl text-gray-600 font-medium">
                Welcome to your EveBank premier banking experience
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm text-gray-500">Last login</p>
                <p className="text-sm font-semibold text-gray-700">
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'short',
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-primary-navy to-primary-blue rounded-xl flex items-center justify-center">
                <Bell className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Premium Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Total Balance Card */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-navy to-primary-blue rounded-3xl blur-xl opacity-20"></div>
            <div className="relative evebank-card bg-gradient-to-br from-primary-navy to-primary-blue text-white border-0">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-3">
                    <DollarSign className="h-6 w-6 text-gold-300" />
                    <p className="text-gold-100 font-semibold text-sm uppercase tracking-wider">Total Portfolio</p>
                  </div>
                  <p className="text-4xl font-black mb-3">
                    ${calculateTotalBalance().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <div className="flex items-center">
                    <TrendingUp className="h-4 w-4 text-green-300 mr-2" />
                    <span className="text-green-300 font-bold text-sm">+{getBalanceChangePercentage()}%</span>
                    <span className="text-blue-200 ml-2 text-sm">vs last month</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                    <DollarSign className="h-8 w-8 text-gold-300" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Active Accounts Card */}
          <div className="evebank-card bg-white border-2 border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-3">
                  <CreditCard className="h-5 w-5 text-primary-navy" />
                  <p className="text-gray-600 font-semibold text-sm uppercase tracking-wider">Active Accounts</p>
                </div>
                <p className="text-4xl font-black text-primary-navy mb-3">{accounts.length}</p>
                <p className="text-sm text-gray-600 font-medium">
                  {accounts.filter(acc => acc.account_type === 'checking').length} Checking • {' '}
                  {accounts.filter(acc => acc.account_type === 'savings').length} Savings
                </p>
              </div>
              <div className="text-right">
                <div className="w-16 h-16 bg-gradient-to-br from-gold-100 to-gold-200 rounded-2xl flex items-center justify-center">
                  <CreditCard className="h-8 w-8 text-gold-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Activity Card */}
          <div className="evebank-card bg-white border-2 border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-3">
                  <TrendingUp className="h-5 w-5 text-primary-navy" />
                  <p className="text-gray-600 font-semibold text-sm uppercase tracking-wider">This Month</p>
                </div>
                <p className="text-4xl font-black text-primary-navy mb-3">{transactions.length}</p>
                <p className="text-sm text-gray-600 font-medium">
                  Banking transactions
                </p>
              </div>
              <div className="text-right">
                <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl flex items-center justify-center">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Account Cards */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Accounts</h2>
            <button className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-medium">
              <PlusCircle className="h-5 w-5" />
              <span>Add Account</span>
            </button>
          </div>
          
          {accounts.length === 0 ? (
            <div className="evebank-card text-center py-12">
              <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No accounts found</h3>
              <p className="text-gray-600 mb-4">Get started by creating your first account</p>
              <button className="evebank-button-primary">
                Create Account
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {accounts.map((account) => (
                <AccountCard key={account.id} account={account} />
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <QuickActions accounts={accounts} onAction={loadDashboardData} />
        </div>

        {/* Two Column Layout for Transactions and Currency */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Transactions */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Transactions</h2>
            <TransactionHistory transactions={transactions} showAll={false} />
          </div>

          {/* Currency Exchange */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Currency Exchange</h2>
            <CurrencyExchange />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;