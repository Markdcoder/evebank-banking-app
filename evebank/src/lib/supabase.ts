import { createClient } from '@supabase/supabase-js';
import { supabaseUrl, supabaseAnonKey } from '../config/env';

// Create the Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types for our database
export interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  country: string | null;
  date_of_birth: string | null;
  occupation: string | null;
  profile_picture_url: string | null;
  preferences: any;
  created_at: string;
  updated_at: string;
}

export interface Account {
  id: string;
  user_id: string;
  account_type: 'checking' | 'savings' | 'credit';
  account_number: string;
  balance: number;
  currency: string;
  status: 'active' | 'closed' | 'frozen';
  daily_transfer_limit: number;
  monthly_transfer_limit: number;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  from_account_id: string | null;
  to_account_id: string | null;
  transaction_type: 'wire_transfer' | 'bill_payment' | 'account_transfer' | 'deposit';
  amount: number;
  currency: string;
  description: string;
  reference_number: string;
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
  processed_at: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  is_read: boolean;
  metadata: any;
  created_at: string;
  read_at: string | null;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  country_code: string;
  country_name: string;
  flag_emoji: string;
  exchange_rate: number;
  is_active: boolean;
}

export interface Deposit {
  id: string;
  user_id: string;
  account_id: string;
  deposit_type: 'bank_transfer' | 'check' | 'cash' | 'wire' | 'international' | 'internal';
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  reference_number: string;
  routing_number: string | null;
  account_number: string | null;
  proof_url: string | null;
  description: string | null;
  metadata: any;
  created_at: string;
  processed_at: string | null;
}