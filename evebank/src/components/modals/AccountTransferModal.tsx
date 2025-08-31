import React, { useState } from 'react';
import { Account, supabase } from '../../lib/supabase';
import { X, ArrowUpDown, DollarSign, ArrowRight } from 'lucide-react';

interface AccountTransferModalProps {
  accounts: Account[];
  onClose: () => void;
}

const AccountTransferModal: React.FC<AccountTransferModalProps> = ({ accounts, onClose }) => {
  const [formData, setFormData] = useState({
    fromAccountId: '',
    toAccountId: '',
    amount: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validate required fields
      if (!formData.fromAccountId || !formData.toAccountId || !formData.amount) {
        throw new Error('Please fill in all required fields');
      }

      if (parseFloat(formData.amount) <= 0) {
        throw new Error('Transfer amount must be greater than zero');
      }

      if (formData.fromAccountId === formData.toAccountId) {
        throw new Error('Cannot transfer to the same account');
      }

      // Get fresh session token
      await supabase.auth.getSession();

      const { data, error } = await supabase.functions.invoke('process-account-transfer', {
        body: {
          fromAccountId: formData.fromAccountId,
          toAccountId: formData.toAccountId,
          amount: parseFloat(formData.amount),
          description: formData.description,
        },
      });

      if (error) {
        throw error;
      }

      if (data?.data) {
        setSuccess(`Transfer completed successfully! Confirmation: ${data.data.confirmationNumber}`);
        
        // Reset form after success
        setTimeout(() => {
          onClose();
        }, 3000);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process account transfer');
    } finally {
      setLoading(false);
    }
  };

  const swapAccounts = () => {
    setFormData({
      ...formData,
      fromAccountId: formData.toAccountId,
      toAccountId: formData.fromAccountId,
    });
  };

  const getAccountDisplayName = (accountId: string) => {
    const account = accounts.find(acc => acc.id === accountId);
    if (!account) return '';
    return `${account.account_type.charAt(0).toUpperCase() + account.account_type.slice(1)} - ***${account.account_number.slice(-4)}`;
  };

  const getAccountBalance = (accountId: string) => {
    const account = accounts.find(acc => acc.id === accountId);
    if (!account) return 0;
    return account.balance;
  };

  const amount = parseFloat(formData.amount) || 0;
  const fees = 0; // No fees for internal account transfers
  const totalAmount = amount + fees;

  const fromAccountBalance = getAccountBalance(formData.fromAccountId);
  const toAccountBalance = getAccountBalance(formData.toAccountId);

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gold-100 rounded-lg">
                <ArrowUpDown className="h-6 w-6 text-gold-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Account Transfer</h2>
                <p className="text-sm text-gray-600">Transfer money between your accounts</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {error && (
              <div className="mb-4 p-4 bg-error-50 border border-error-200 rounded-lg text-error-700 text-sm">
                {error}
              </div>
            )}
            
            {success && (
              <div className="mb-4 p-4 bg-success-50 border border-success-200 rounded-lg text-success-700 text-sm">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Account Selection */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-4">Select Accounts</h4>
                <div className="grid grid-cols-1 gap-4">
                  {/* From Account */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">From Account *</label>
                    <select
                      name="fromAccountId"
                      value={formData.fromAccountId}
                      onChange={handleInputChange}
                      required
                      className="evebank-input"
                    >
                      <option value="">Select source account</option>
                      {accounts.map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.account_type.charAt(0).toUpperCase() + account.account_type.slice(1)} - 
                          ***{account.account_number.slice(-4)} ({account.currency} {account.balance.toLocaleString()})
                        </option>
                      ))}
                    </select>
                    {formData.fromAccountId && (
                      <p className="text-sm text-gray-600 mt-1">
                        Available balance: ${fromAccountBalance.toLocaleString()}
                      </p>
                    )}
                  </div>

                  {/* Swap Button */}
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={swapAccounts}
                      disabled={!formData.fromAccountId || !formData.toAccountId}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors duration-200 disabled:opacity-50"
                      title="Swap accounts"
                    >
                      <ArrowUpDown className="h-5 w-5 text-gray-600" />
                    </button>
                  </div>

                  {/* To Account */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">To Account *</label>
                    <select
                      name="toAccountId"
                      value={formData.toAccountId}
                      onChange={handleInputChange}
                      required
                      className="evebank-input"
                    >
                      <option value="">Select destination account</option>
                      {accounts.filter(account => account.id !== formData.fromAccountId).map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.account_type.charAt(0).toUpperCase() + account.account_type.slice(1)} - 
                          ***{account.account_number.slice(-4)} ({account.currency} {account.balance.toLocaleString()})
                        </option>
                      ))}
                    </select>
                    {formData.toAccountId && (
                      <p className="text-sm text-gray-600 mt-1">
                        Current balance: ${toAccountBalance.toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Transfer Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Transfer Amount *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0.01"
                    max={fromAccountBalance}
                    required
                    className="evebank-input pl-10"
                    placeholder="0.00"
                  />
                </div>
                {formData.fromAccountId && amount > fromAccountBalance && (
                  <p className="text-sm text-error-600 mt-1">
                    Amount exceeds available balance
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={2}
                  className="evebank-input"
                  placeholder="Add a note about this transfer..."
                />
              </div>

              {/* Transfer Preview */}
              {formData.fromAccountId && formData.toAccountId && amount > 0 && (
                <div className="bg-gold-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Transfer Preview</h4>
                  <div className="space-y-3">
                    {/* From Account */}
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                      <div>
                        <p className="font-medium text-gray-900">From: {getAccountDisplayName(formData.fromAccountId)}</p>
                        <p className="text-sm text-gray-600">Current: ${fromAccountBalance.toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-error-600 font-semibold">-${amount.toFixed(2)}</p>
                        <p className="text-sm text-gray-600">New: ${(fromAccountBalance - amount).toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Arrow */}
                    <div className="flex justify-center">
                      <ArrowRight className="h-5 w-5 text-gray-400" />
                    </div>

                    {/* To Account */}
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                      <div>
                        <p className="font-medium text-gray-900">To: {getAccountDisplayName(formData.toAccountId)}</p>
                        <p className="text-sm text-gray-600">Current: ${toAccountBalance.toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-success-600 font-semibold">+${amount.toFixed(2)}</p>
                        <p className="text-sm text-gray-600">New: ${(toAccountBalance + amount).toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="border-t border-gold-200 pt-3">
                      <div className="flex justify-between text-sm">
                        <span>Transfer Amount:</span>
                        <span className="font-medium">${amount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Processing Fee:</span>
                        <span className="font-medium">${fees.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-semibold mt-2 pt-2 border-t border-gold-200">
                        <span>Total:</span>
                        <span>${totalAmount.toFixed(2)}</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-2">
                        Transfer will be processed immediately
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex items-center space-x-4 pt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 evebank-button-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || amount > fromAccountBalance}
                  className="flex-1 evebank-button-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    `Transfer $${totalAmount.toFixed(2)}`
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default AccountTransferModal;