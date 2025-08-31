import React, { useState } from 'react';
import { Account, supabase } from '../../lib/supabase';
import { X, Receipt, DollarSign, Building2 } from 'lucide-react';

interface BillPaymentModalProps {
  accounts: Account[];
  onClose: () => void;
}

const BillPaymentModal: React.FC<BillPaymentModalProps> = ({ accounts, onClose }) => {
  const [formData, setFormData] = useState({
    fromAccountId: '',
    payeeName: '',
    accountNumber: '',
    amount: '',
    memo: '',
    category: 'Utilities',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const categories = [
    'Utilities',
    'Credit Cards',
    'Insurance',
    'Mortgage/Rent',
    'Phone/Internet',
    'Medical',
    'Education',
    'Other',
  ];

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
      if (!formData.fromAccountId || !formData.payeeName || !formData.accountNumber || !formData.amount) {
        throw new Error('Please fill in all required fields');
      }

      if (parseFloat(formData.amount) <= 0) {
        throw new Error('Payment amount must be greater than zero');
      }

      // Get fresh session token
      await supabase.auth.getSession();

      const { data, error } = await supabase.functions.invoke('process-bill-payment', {
        body: {
          fromAccountId: formData.fromAccountId,
          payeeName: formData.payeeName,
          accountNumber: formData.accountNumber,
          amount: parseFloat(formData.amount),
          memo: formData.memo,
          category: formData.category,
        },
      });

      if (error) {
        throw error;
      }

      if (data?.data) {
        setSuccess(`Bill payment processed successfully! Confirmation: ${data.data.confirmationNumber}`);
        
        // Reset form after success
        setTimeout(() => {
          onClose();
        }, 3000);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process bill payment');
    } finally {
      setLoading(false);
    }
  };

  const amount = parseFloat(formData.amount) || 0;
  const fees = 0; // No fees for electronic bill payments
  const totalAmount = amount + fees;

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
              <div className="p-2 bg-warning-100 rounded-lg">
                <Receipt className="h-6 w-6 text-warning-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Pay Bills</h2>
                <p className="text-sm text-gray-600">Pay your bills online securely</p>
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
              {/* From Account */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pay from Account *</label>
                <select
                  name="fromAccountId"
                  value={formData.fromAccountId}
                  onChange={handleInputChange}
                  required
                  className="evebank-input"
                >
                  <option value="">Select an account</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.account_type.charAt(0).toUpperCase() + account.account_type.slice(1)} - 
                      ***{account.account_number.slice(-4)} ({account.currency} {account.balance.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              {/* Payee Information */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                  <Building2 className="h-5 w-5 mr-2" />
                  Payee Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Payee Name *</label>
                    <input
                      type="text"
                      name="payeeName"
                      value={formData.payeeName}
                      onChange={handleInputChange}
                      required
                      className="evebank-input"
                      placeholder="e.g., Electric Company, Credit Card Co."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Account/Reference Number *</label>
                    <input
                      type="text"
                      name="accountNumber"
                      value={formData.accountNumber}
                      onChange={handleInputChange}
                      required
                      className="evebank-input"
                      placeholder="Account or reference number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="evebank-input"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Payment Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Amount *</label>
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
                    required
                    className="evebank-input pl-10"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Memo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Memo (Optional)</label>
                <textarea
                  name="memo"
                  value={formData.memo}
                  onChange={handleInputChange}
                  rows={3}
                  className="evebank-input"
                  placeholder="Additional notes or reference information..."
                />
              </div>

              {/* Payment Summary */}
              <div className="bg-warning-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Payment Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Payment Amount:</span>
                    <span className="font-medium">${amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Processing Fee:</span>
                    <span className="font-medium">${fees.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-warning-200 pt-2 flex justify-between font-semibold">
                    <span>Total Amount:</span>
                    <span>${totalAmount.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    Payment will be processed within 1 business day
                  </p>
                </div>
              </div>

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
                  disabled={loading}
                  className="flex-1 evebank-button-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    `Pay Bill ($${totalAmount.toFixed(2)})`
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

export default BillPaymentModal;