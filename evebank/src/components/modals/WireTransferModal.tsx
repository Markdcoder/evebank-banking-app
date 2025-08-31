import React, { useState } from 'react';
import { Account, supabase } from '../../lib/supabase';
import { X, Send, DollarSign, Building, User } from 'lucide-react';
import CurrencySelector from '../CurrencySelector';

interface WireTransferModalProps {
  accounts: Account[];
  onClose: () => void;
}

const WireTransferModal: React.FC<WireTransferModalProps> = ({ accounts, onClose }) => {
  const [formData, setFormData] = useState({
    fromAccountId: '',
    transferType: 'domestic',
    amount: '',
    currency: 'USD',
    recipientName: '',
    recipientAddress: '',
    recipientAccountNumber: '',
    recipientBankName: '',
    recipientBankAddress: '',
    recipientRoutingNumber: '',
    swiftCode: '',
    purposeOfPayment: '',
    additionalMessage: '',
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
      if (!formData.fromAccountId || !formData.amount || !formData.recipientName || !formData.recipientAccountNumber) {
        throw new Error('Please fill in all required fields');
      }

      if (formData.transferType === 'international' && !formData.swiftCode) {
        throw new Error('SWIFT code is required for international transfers');
      }

      // Get fresh session token
      await supabase.auth.getSession();

      const { data, error } = await supabase.functions.invoke('process-wire-transfer', {
        body: {
          transferType: formData.transferType,
          amount: parseFloat(formData.amount),
          currency: formData.currency,
          fromAccountId: formData.fromAccountId,
          recipientName: formData.recipientName,
          recipientAddress: formData.recipientAddress,
          recipientAccountNumber: formData.recipientAccountNumber,
          recipientBankName: formData.recipientBankName,
          recipientBankAddress: formData.recipientBankAddress,
          recipientRoutingNumber: formData.recipientRoutingNumber,
          swiftCode: formData.swiftCode,
          purposeOfPayment: formData.purposeOfPayment,
          additionalMessage: formData.additionalMessage,
        },
      });

      if (error) {
        throw error;
      }

      if (data?.data) {
        setSuccess(`Wire transfer initiated successfully! Confirmation: ${data.data.confirmationNumber}`);
        
        // Reset form after success
        setTimeout(() => {
          onClose();
        }, 3000);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process wire transfer');
    } finally {
      setLoading(false);
    }
  };

  const calculateFees = () => {
    const amount = parseFloat(formData.amount) || 0;
    if (formData.transferType === 'domestic') {
      return amount > 5000 ? 25.00 : 15.00;
    } else {
      return amount > 10000 ? 45.00 : 30.00;
    }
  };

  const fees = calculateFees();
  const totalAmount = (parseFloat(formData.amount) || 0) + fees;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <Send className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Wire Transfer</h2>
                <p className="text-sm text-gray-600">Send money anywhere in the world</p>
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
              {/* Transfer Type and From Account */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Transfer Type *</label>
                  <select
                    name="transferType"
                    value={formData.transferType}
                    onChange={handleInputChange}
                    required
                    className="evebank-input"
                  >
                    <option value="domestic">Domestic Wire Transfer</option>
                    <option value="international">International Wire Transfer</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">From Account *</label>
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
              </div>

              {/* Amount and Currency */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount *</label>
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
                  <CurrencySelector
                    value={formData.currency}
                    onChange={(currencyCode) => setFormData({ ...formData, currency: currencyCode })}
                    placeholder="Select currency"
                    showPopular={true}
                  />
                </div>
              </div>

              {/* Recipient Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Recipient Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Recipient Name *</label>
                    <input
                      type="text"
                      name="recipientName"
                      value={formData.recipientName}
                      onChange={handleInputChange}
                      required
                      className="evebank-input"
                      placeholder="Full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Account Number *</label>
                    <input
                      type="text"
                      name="recipientAccountNumber"
                      value={formData.recipientAccountNumber}
                      onChange={handleInputChange}
                      required
                      className="evebank-input"
                      placeholder="Account number"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Recipient Address</label>
                    <input
                      type="text"
                      name="recipientAddress"
                      value={formData.recipientAddress}
                      onChange={handleInputChange}
                      className="evebank-input"
                      placeholder="Full address"
                    />
                  </div>
                </div>
              </div>

              {/* Bank Information */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                  <Building className="h-5 w-5 mr-2" />
                  Bank Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Bank Name</label>
                    <input
                      type="text"
                      name="recipientBankName"
                      value={formData.recipientBankName}
                      onChange={handleInputChange}
                      className="evebank-input"
                      placeholder="Bank name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Routing Number</label>
                    <input
                      type="text"
                      name="recipientRoutingNumber"
                      value={formData.recipientRoutingNumber}
                      onChange={handleInputChange}
                      className="evebank-input"
                      placeholder="Routing number"
                    />
                  </div>
                  {formData.transferType === 'international' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">SWIFT Code *</label>
                      <input
                        type="text"
                        name="swiftCode"
                        value={formData.swiftCode}
                        onChange={handleInputChange}
                        className="evebank-input"
                        placeholder="SWIFT/BIC code"
                      />
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Bank Address</label>
                    <input
                      type="text"
                      name="recipientBankAddress"
                      value={formData.recipientBankAddress}
                      onChange={handleInputChange}
                      className="evebank-input"
                      placeholder="Bank address"
                    />
                  </div>
                </div>
              </div>

              {/* Purpose and Message */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Purpose of Payment</label>
                  <input
                    type="text"
                    name="purposeOfPayment"
                    value={formData.purposeOfPayment}
                    onChange={handleInputChange}
                    className="evebank-input"
                    placeholder="e.g., Personal transfer, Business payment"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Additional Message</label>
                  <textarea
                    name="additionalMessage"
                    value={formData.additionalMessage}
                    onChange={handleInputChange}
                    rows={2}
                    className="evebank-input"
                    placeholder="Optional message for recipient"
                  />
                </div>
              </div>

              {/* Fee Summary */}
              <div className="bg-gold-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Transfer Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Transfer Amount:</span>
                    <span className="font-medium">${(parseFloat(formData.amount) || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Processing Fee:</span>
                    <span className="font-medium">${fees.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-gold-200 pt-2 flex justify-between font-semibold">
                    <span>Total Amount:</span>
                    <span>${totalAmount.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    Estimated arrival: {formData.transferType === 'domestic' ? '1 business day' : '3-5 business days'}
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
                    `Send Wire Transfer ($${totalAmount.toFixed(2)})`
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

export default WireTransferModal;