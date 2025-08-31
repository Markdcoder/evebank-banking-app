import React, { useState } from 'react';
import { Account } from '../lib/supabase';
import { 
  Send, 
  CreditCard, 
  ArrowUpDown, 
  PlusCircle, 
  Receipt, 
  Download
} from 'lucide-react';
import WireTransferModal from './modals/WireTransferModal';
import BillPaymentModal from './modals/BillPaymentModal';
import AccountTransferModal from './modals/AccountTransferModal';
import DepositModal from './modals/DepositModal';

interface QuickActionsProps {
  accounts: Account[];
  onAction: () => void;
}

const QuickActions: React.FC<QuickActionsProps> = ({ accounts, onAction }) => {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const quickActionItems = [
    {
      id: 'deposit',
      title: 'Deposit',
      description: 'Add money to your account',
      icon: PlusCircle,
      color: 'bg-success-500',
      hoverColor: 'hover:bg-success-600',
    },
    {
      id: 'wire-transfer',
      title: 'Wire Transfer',
      description: 'Send money anywhere',
      icon: Send,
      color: 'bg-primary-500',
      hoverColor: 'hover:bg-primary-600',
    },
    {
      id: 'bill-payment',
      title: 'Pay Bills',
      description: 'Pay your bills online',
      icon: Receipt,
      color: 'bg-warning-500',
      hoverColor: 'hover:bg-warning-600',
    },
    {
      id: 'account-transfer',
      title: 'Transfer',
      description: 'Move between accounts',
      icon: ArrowUpDown,
      color: 'bg-gold-500',
      hoverColor: 'hover:bg-gold-600',
    },
  ];

  const handleModalClose = () => {
    setActiveModal(null);
    onAction(); // Refresh data
  };

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActionItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveModal(item.id)}
              className={`evebank-card text-left group transition-all duration-200 ${item.hoverColor} hover:text-white hover:shadow-elevation-high transform hover:-translate-y-1`}
            >
              <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-lg ${item.color} group-hover:bg-white/20 transition-colors duration-200`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900 group-hover:text-white transition-colors duration-200">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 group-hover:text-white/90 transition-colors duration-200">
                    {item.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Modals */}
      {activeModal === 'deposit' && (
        <DepositModal
          accounts={accounts}
          onClose={handleModalClose}
        />
      )}
      
      {activeModal === 'wire-transfer' && (
        <WireTransferModal
          accounts={accounts}
          onClose={handleModalClose}
        />
      )}
      
      {activeModal === 'bill-payment' && (
        <BillPaymentModal
          accounts={accounts}
          onClose={handleModalClose}
        />
      )}
      
      {activeModal === 'account-transfer' && (
        <AccountTransferModal
          accounts={accounts}
          onClose={handleModalClose}
        />
      )}
    </>
  );
};

export default QuickActions;