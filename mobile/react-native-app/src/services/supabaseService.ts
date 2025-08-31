import {createClient} from '@supabase/supabase-js';
import Config from 'react-native-config';

const supabaseUrl = Config.SUPABASE_URL || '';
const supabaseAnonKey = Config.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase configuration. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: undefined, // We'll use AsyncStorage through our auth context
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database types
export interface Account {
  id: string;
  user_id: string;
  account_number: string;
  account_type: 'checking' | 'savings' | 'investment';
  currency: string;
  balance: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  account_id: string;
  transaction_type: 'deposit' | 'withdrawal' | 'transfer' | 'wire' | 'bill_payment';
  amount: number;
  currency: string;
  description: string;
  reference_number?: string;
  from_account?: string;
  to_account?: string;
  recipient_name?: string;
  recipient_email?: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  is_read: boolean;
  created_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  date_of_birth: string | null;
  created_at: string;
  updated_at: string;
}

// API helper functions
export const apiCall = async (functionName: string, data: any = {}) => {
  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/${functionName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error(`API call to ${functionName} failed:`, error);
    throw error;
  }
};

// Banking API functions
export const bankingAPI = {
  processWireTransfer: (data: {
    account_id: string;
    recipient_name: string;
    recipient_email: string;
    amount: number;
    currency: string;
    description: string;
  }) => apiCall('process-wire-transfer', data),

  processBillPayment: (data: {
    account_id: string;
    payee_name: string;
    amount: number;
    currency: string;
    description: string;
  }) => apiCall('process-bill-payment', data),

  processAccountTransfer: (data: {
    from_account_id: string;
    to_account_id: string;
    amount: number;
    description: string;
  }) => apiCall('process-account-transfer', data),

  processDeposit: (data: {
    account_id: string;
    amount: number;
    currency: string;
    description: string;
  }) => apiCall('process-deposit', data),

  getExchangeRates: () => apiCall('get-exchange-rates'),

  getNotifications: (user_id: string) => apiCall('get-notifications', {user_id}),
};

export default supabase;