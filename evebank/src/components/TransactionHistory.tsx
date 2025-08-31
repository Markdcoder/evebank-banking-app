import React from 'react';
import { Transaction } from '../lib/supabase';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  CreditCard, 
  Receipt, 
  ArrowUpDown,
  PlusCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TransactionHistoryProps {
  transactions: Transaction[];
  showAll?: boolean;
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({ 
  transactions, 
  showAll = false 
}) => {
  const navigate = useNavigate();
  
  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'wire_transfer':
        return ArrowUpRight;
      case 'bill_payment':
        return Receipt;
      case 'account_transfer':
        return ArrowUpDown;
      case 'deposit':
        return PlusCircle;
      default:
        return CreditCard;
    }
  };

  const getTransactionColor = (type: string, amount: number) => {
    if (type === 'deposit') {
      return 'text-success-600';
    }
    return amount > 0 ? 'text-success-600' : 'text-error-600';
  };

  const getTransactionLabel = (type: string) => {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-success-100 text-success-800';
      case 'pending':
        return 'bg-warning-100 text-warning-800';
      case 'failed':
        return 'bg-error-100 text-error-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const displayTransactions = showAll ? transactions : transactions.slice(0, 5);

  if (transactions.length === 0) {
    return (
      <div className="evebank-card text-center py-12">
        <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
        <p className="text-gray-600 mb-4">Your transaction history will appear here</p>
        <button 
          onClick={() => {/* Handle first transaction */}}
          className="evebank-button-primary"
        >
          Make Your First Transaction
        </button>
      </div>
    );
  }

  return (
    <div className="evebank-card">
      <div className="space-y-4">
        {displayTransactions.map((transaction) => {
          const Icon = getTransactionIcon(transaction.transaction_type);
          return (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors duration-200 cursor-pointer"
              onClick={() => {/* Handle transaction detail view */}}
            >
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-gray-100 rounded-full">
                  <Icon className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">
                    {getTransactionLabel(transaction.transaction_type)}
                  </h4>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm text-gray-600">
                      {transaction.description || 'No description'}
                    </p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                      {transaction.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {formatDate(transaction.created_at)}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <p className={`font-semibold ${getTransactionColor(transaction.transaction_type, transaction.amount)}`}>
                  {transaction.transaction_type === 'deposit' ? '+' : '-'}
                  {formatAmount(Math.abs(transaction.amount), transaction.currency)}
                </p>
                <p className="text-xs text-gray-500">
                  Ref: {transaction.reference_number}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      
      {!showAll && transactions.length > 5 && (
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/transactions')}
            className="text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
          >
            View All Transactions ({transactions.length})
          </button>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;