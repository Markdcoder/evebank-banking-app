import React, { useState } from 'react';
import { Account, supabase } from '../../lib/supabase';
import { X, PlusCircle, Upload, DollarSign } from 'lucide-react';
import CurrencySelector from '../CurrencySelector';

interface DepositModalProps {
  accounts: Account[];
  onClose: () => void;
}

const DepositModal: React.FC<DepositModalProps> = ({ accounts, onClose }) => {
  const [formData, setFormData] = useState({
    accountId: '',
    depositType: 'bank_transfer',
    amount: '',
    currency: 'USD',
    routingNumber: '',
    accountNumber: '',
    description: '',
  });
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const depositTypes = [
    { value: 'bank_transfer', label: 'Bank Transfer', requiresAccount: true },
    { value: 'check', label: 'Check Deposit', requiresAccount: false },
    { value: 'wire', label: 'Wire Transfer', requiresAccount: true },
    { value: 'cash', label: 'Cash Deposit (ATM)', requiresAccount: false },
    { value: 'internal', label: 'Internal Transfer', requiresAccount: false },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProofFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validate form
      if (!formData.accountId || !formData.amount) {
        throw new Error('Please fill in all required fields');
      }

      const selectedType = depositTypes.find(t => t.value === formData.depositType);
      if (selectedType?.requiresAccount && (!formData.routingNumber || !formData.accountNumber)) {
        throw new Error('Bank account details are required for this deposit type');
      }

      // Prepare file data if exists
      let proofData = null;
      if (proofFile) {
        const reader = new FileReader();
        proofData = await new Promise((resolve) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(proofFile);
        });
      }

      const { data, error } = await supabase.functions.invoke('process-deposit', {
        body: {
          action: 'submit',
          accountId: formData.accountId,
          depositType: formData.depositType,
          amount: parseFloat(formData.amount),
          currency: formData.currency,
          routingNumber: formData.routingNumber || null,
          accountNumber: formData.accountNumber || null,
          description: formData.description || null,
          depositProof: proofData,
        },
      });

      if (error) {
        throw error;
      }

      if (data?.data) {
        setSuccess(`Deposit ${data.data.status === 'completed' ? 'completed' : 'submitted'} successfully! Reference: ${data.data.reference}`);
        
        // Reset form after success
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process deposit');
    } finally {
      setLoading(false);
    }
  };

  const selectedType = depositTypes.find(t => t.value === formData.depositType);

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
              <div className="p-2 bg-success-100 rounded-lg">
                <PlusCircle className="h-6 w-6 text-success-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Make a Deposit</h2>
                <p className="text-sm text-gray-600">Add money to your account</p>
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Deposit to Account *</label>
                <select
                  name="accountId"
                  value={formData.accountId}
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

              {/* Deposit Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Deposit Type *</label>
                <select
                  name="depositType"
                  value={formData.depositType}
                  onChange={handleInputChange}
                  required
                  className="evebank-input"
                >
                  {depositTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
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

              {/* Bank Account Details (if required) */}
              {selectedType?.requiresAccount && (
                <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-gray-900">Bank Account Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Routing Number *</label>
                      <input
                        type="text"
                        name="routingNumber"
                        value={formData.routingNumber}
                        onChange={handleInputChange}
                        className="evebank-input"
                        placeholder="123456789"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Account Number *</label>
                      <input
                        type="text"
                        name="accountNumber"
                        value={formData.accountNumber}
                        onChange={handleInputChange}
                        className="evebank-input"
                        placeholder="1234567890"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  className="evebank-input"
                  placeholder="Additional notes about this deposit..."
                />
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Proof of Deposit (Optional)</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-primary-400 transition-colors duration-200">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600">
                      <label className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                        <span>Upload a file</span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PNG, JPG, PDF up to 10MB</p>
                    {proofFile && (
                      <p className="text-sm text-success-600 font-medium">File selected: {proofFile.name}</p>
                    )}
                  </div>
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
                    'Submit Deposit'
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

export default DepositModal;