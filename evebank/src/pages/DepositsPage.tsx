import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Account, Deposit, supabase } from '../lib/supabase';
import Header from '../components/Header';
import { PlusCircle, CreditCard, Clock, CheckCircle, XCircle, DollarSign } from 'lucide-react';
import DepositModal from '../components/modals/DepositModal';

const DepositsPage: React.FC = () => {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDepositModal, setShowDepositModal] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadAccounts(), loadDeposits()]);
    } catch (error) {
      console.error('Error loading data:', error);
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

  const loadDeposits = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('process-deposit', {
        body: { action: 'get_history', limit: 50 },
      });

      if (error) {
        console.error('Error loading deposits:', error);
        return;
      }

      if (data?.data) {
        setDeposits(data.data.deposits || []);
      }
    } catch (error) {
      console.error('Error in loadDeposits:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return CheckCircle;
      case 'pending':
        return Clock;
      case 'failed':
      case 'cancelled':
        return XCircle;
      default:
        return Clock;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-success-600 bg-success-50';
      case 'pending':
        return 'text-warning-600 bg-warning-50';
      case 'failed':
      case 'cancelled':
        return 'text-error-600 bg-error-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getDepositTypeLabel = (type: string) => {
    switch (type) {
      case 'bank_transfer':
        return 'Bank Transfer';
      case 'check':
        return 'Check Deposit';
      case 'cash':
        return 'Cash Deposit';
      case 'wire':
        return 'Wire Transfer';
      case 'international':
        return 'International Transfer';
      case 'internal':
        return 'Internal Transfer';
      default:
        return 'Deposit';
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const totalDeposits = deposits
    .filter(d => d.status === 'completed')
    .reduce((sum, d) => sum + d.amount, 0);
  const pendingDeposits = deposits.filter(d => d.status === 'pending').length;
  const thisMonthDeposits = deposits.filter(d => {
    const depositDate = new Date(d.created_at);
    const now = new Date();
    return depositDate.getMonth() === now.getMonth() && depositDate.getFullYear() === now.getFullYear();
  }).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNotificationClick={() => {}} unreadCount={0} />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Deposits</h1>
              <p className="text-gray-600 mt-2">Add money to your accounts easily and securely</p>
            </div>
            <button
              onClick={() => setShowDepositModal(true)}
              className="evebank-button-primary flex items-center space-x-2"
            >
              <PlusCircle className="h-5 w-5" />
              <span>New Deposit</span>
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="evebank-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Deposits</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatAmount(totalDeposits)}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">All time</p>
                </div>
                <div className="p-3 bg-success-100 rounded-full">
                  <DollarSign className="h-6 w-6 text-success-600" />
                </div>
              </div>
            </div>

            <div className="evebank-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">This Month</p>
                  <p className="text-2xl font-bold text-gray-900">{thisMonthDeposits}</p>
                  <p className="text-sm text-gray-500 mt-1">Deposits made</p>
                </div>
                <div className="p-3 bg-primary-100 rounded-full">
                  <CreditCard className="h-6 w-6 text-primary-600" />
                </div>
              </div>
            </div>

            <div className="evebank-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">{pendingDeposits}</p>
                  <p className="text-sm text-gray-500 mt-1">Under review</p>
                </div>
                <div className="p-3 bg-warning-100 rounded-full">
                  <Clock className="h-6 w-6 text-warning-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Deposits List */}
          <div className="evebank-card">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Deposit History</h2>
              <p className="text-gray-600 mt-1">View all your deposit transactions</p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
              </div>
            ) : deposits.length === 0 ? (
              <div className="text-center py-12">
                <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No deposits yet</h3>
                <p className="text-gray-600 mb-4">Make your first deposit to get started</p>
                <button
                  onClick={() => setShowDepositModal(true)}
                  className="evebank-button-primary"
                >
                  Make Your First Deposit
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type & Reference
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {deposits.map((deposit) => {
                      const StatusIcon = getStatusIcon(deposit.status);
                      return (
                        <tr key={deposit.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {getDepositTypeLabel(deposit.deposit_type)}
                              </div>
                              <div className="text-sm text-gray-500 font-mono">
                                {deposit.reference_number}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-gray-900">
                              {formatAmount(deposit.amount, deposit.currency)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(deposit.status)}`}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {deposit.status.charAt(0).toUpperCase() + deposit.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatDate(deposit.created_at)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <DepositModal
          accounts={accounts}
          onClose={() => {
            setShowDepositModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
};

export default DepositsPage;