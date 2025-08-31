import React from 'react';
import { Account } from '../lib/supabase';
import { CreditCard, Eye, EyeOff, TrendingUp } from 'lucide-react';
import { useState } from 'react';

interface AccountCardProps {
  account: Account;
}

const AccountCard: React.FC<AccountCardProps> = ({ account }) => {
  const [showBalance, setShowBalance] = useState(true);

  const getAccountTypeColor = (type: string) => {
    switch (type) {
      case 'checking':
        return 'bg-primary-500';
      case 'savings':
        return 'bg-success-500';
      case 'credit':
        return 'bg-gold-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getAccountTypeLabel = (type: string) => {
    switch (type) {
      case 'checking':
        return 'Checking Account';
      case 'savings':
        return 'Savings Account';
      case 'credit':
        return 'Credit Account';
      default:
        return 'Account';
    }
  };

  const formatAccountNumber = (accountNumber: string) => {
    // Format as ****-****-****-1234
    const last4 = accountNumber.slice(-4);
    return `****-****-****-${last4}`;
  };

  const formatBalance = (balance: number) => {
    if (!showBalance) {
      return '****.**';
    }
    return balance.toLocaleString('en-US', {
      style: 'currency',
      currency: account.currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="evebank-card relative overflow-hidden">
      {/* Account Type Badge */}
      <div className="absolute top-0 right-0 w-24 h-24 opacity-10">
        <CreditCard className="h-full w-full transform rotate-12" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${getAccountTypeColor(account.account_type)}`}>
              <CreditCard className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {getAccountTypeLabel(account.account_type)}
              </h3>
              <p className="text-sm text-gray-500">
                {formatAccountNumber(account.account_number)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              title={showBalance ? 'Hide balance' : 'Show balance'}
            >
              {showBalance ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Balance */}
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-1">Available Balance</p>
          <p className="text-2xl font-bold text-gray-900">
            {formatBalance(account.balance)}
          </p>
        </div>

        {/* Status and Info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <p className="text-xs text-gray-500">Status</p>
              <div className="flex items-center space-x-1">
                <div 
                  className={`h-2 w-2 rounded-full ${
                    account.status === 'active' 
                      ? 'bg-success-500' 
                      : account.status === 'frozen' 
                      ? 'bg-warning-500' 
                      : 'bg-error-500'
                  }`}
                />
                <span className="text-sm capitalize text-gray-700">
                  {account.status}
                </span>
              </div>
            </div>
            
            <div>
              <p className="text-xs text-gray-500">Currency</p>
              <p className="text-sm font-medium text-gray-700">
                {account.currency || 'USD'}
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-center space-x-1 text-success-600">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm font-medium">+2.4%</span>
            </div>
            <p className="text-xs text-gray-500">vs last month</p>
          </div>
        </div>

        {/* Daily Limit Info */}
        {account.daily_transfer_limit && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Daily Transfer Limit</span>
              <span className="font-medium text-gray-900">
                {account.daily_transfer_limit.toLocaleString('en-US', {
                  style: 'currency',
                  currency: account.currency || 'USD',
                })}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountCard;