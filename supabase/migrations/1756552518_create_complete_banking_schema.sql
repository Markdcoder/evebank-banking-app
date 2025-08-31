-- Migration: create_complete_banking_schema
-- Created at: 1756552518

-- Comprehensive Banking Application Database Schema
-- Created: 2025-08-30
-- Author: MiniMax Agent

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- User profiles table with KYC information and security settings
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    date_of_birth DATE,
    phone TEXT,
    address JSONB,
    ssn_encrypted TEXT,
    account_status TEXT DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'closed')),
    kyc_status TEXT DEFAULT 'pending' CHECK (kyc_status IN ('pending', 'verified', 'rejected')),
    kyc_verification_date TIMESTAMPTZ,
    two_factor_enabled BOOLEAN DEFAULT false,
    security_questions JSONB,
    failed_login_attempts INTEGER DEFAULT 0,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Bank accounts with balances and limits
CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    account_number TEXT UNIQUE NOT NULL,
    account_type TEXT NOT NULL CHECK (account_type IN ('checking', 'savings', 'business_checking', 'money_market')),
    account_name TEXT NOT NULL,
    balance DECIMAL(15,2) DEFAULT 0.00,
    available_balance DECIMAL(15,2) DEFAULT 0.00,
    routing_number TEXT NOT NULL,
    account_status TEXT DEFAULT 'active' CHECK (account_status IN ('active', 'frozen', 'closed')),
    daily_transfer_limit DECIMAL(15,2) DEFAULT 10000.00,
    monthly_transfer_limit DECIMAL(15,2) DEFAULT 50000.00,
    overdraft_protection BOOLEAN DEFAULT false,
    interest_rate DECIMAL(5,4) DEFAULT 0.0000,
    opened_date DATE DEFAULT CURRENT_DATE,
    closed_date DATE,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- All banking transactions with detailed tracking
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL,
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('debit', 'credit', 'transfer', 'wire', 'bill_payment', 'deposit', 'withdrawal', 'fee')),
    amount DECIMAL(15,2) NOT NULL,
    description TEXT NOT NULL,
    reference_number TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
    category TEXT,
    merchant_name TEXT,
    location TEXT,
    balance_after DECIMAL(15,2) NOT NULL,
    transaction_date TIMESTAMPTZ DEFAULT now(),
    posted_date TIMESTAMPTZ DEFAULT now(),
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Wire transfer records with recipient and bank details
CREATE TABLE IF NOT EXISTS wire_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    from_account_id UUID NOT NULL,
    transfer_type TEXT NOT NULL CHECK (transfer_type IN ('domestic', 'international')),
    amount DECIMAL(15,2) NOT NULL,
    currency TEXT DEFAULT 'USD',
    recipient_name TEXT NOT NULL,
    recipient_address JSONB NOT NULL,
    recipient_account_number TEXT NOT NULL,
    recipient_bank_name TEXT NOT NULL,
    recipient_bank_address JSONB NOT NULL,
    recipient_routing_number TEXT,
    swift_code TEXT,
    intermediary_bank_info JSONB,
    purpose_of_payment TEXT NOT NULL,
    additional_message TEXT,
    fees DECIMAL(15,2) DEFAULT 0.00,
    exchange_rate DECIMAL(10,6),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'received', 'failed', 'cancelled')),
    confirmation_number TEXT UNIQUE,
    estimated_arrival DATE,
    actual_arrival DATE,
    transaction_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Bill payment records with delivery tracking
CREATE TABLE IF NOT EXISTS bill_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    from_account_id UUID NOT NULL,
    payee_id UUID NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    payment_date DATE NOT NULL,
    memo TEXT,
    confirmation_number TEXT UNIQUE,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'delivered', 'failed', 'cancelled')),
    fees DECIMAL(15,2) DEFAULT 0.00,
    delivery_method TEXT DEFAULT 'electronic' CHECK (delivery_method IN ('electronic', 'check', 'overnight')),
    estimated_delivery_date DATE,
    actual_delivery_date DATE,
    is_recurring BOOLEAN DEFAULT false,
    recurring_frequency TEXT CHECK (recurring_frequency IN ('weekly', 'bi_weekly', 'monthly', 'quarterly', 'annually')),
    next_payment_date DATE,
    transaction_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Account transfer records
CREATE TABLE IF NOT EXISTS account_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    from_account_id UUID NOT NULL,
    to_account_id UUID NOT NULL,
    transfer_type TEXT NOT NULL CHECK (transfer_type IN ('internal', 'external', 'ach')),
    amount DECIMAL(15,2) NOT NULL,
    description TEXT,
    confirmation_number TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled', 'scheduled')),
    fees DECIMAL(15,2) DEFAULT 0.00,
    scheduled_date DATE,
    processing_date DATE,
    is_recurring BOOLEAN DEFAULT false,
    recurring_frequency TEXT CHECK (recurring_frequency IN ('weekly', 'bi_weekly', 'monthly', 'quarterly', 'annually')),
    next_transfer_date DATE,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Payee management for bill payments
CREATE TABLE IF NOT EXISTS payees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    payee_name TEXT NOT NULL,
    payee_address JSONB,
    account_number TEXT,
    routing_number TEXT,
    category TEXT NOT NULL DEFAULT 'Utilities' CHECK (category IN ('Utilities', 'Credit Cards', 'Loans', 'Insurance', 'Telecom', 'Government', 'Other')),
    payment_method TEXT DEFAULT 'electronic' CHECK (payment_method IN ('electronic', 'check')),
    is_active BOOLEAN DEFAULT true,
    nickname TEXT,
    website_url TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- External linked accounts for transfers
CREATE TABLE IF NOT EXISTS linked_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    bank_name TEXT NOT NULL,
    account_name TEXT NOT NULL,
    external_account_number TEXT NOT NULL,
    external_routing_number TEXT NOT NULL,
    account_type TEXT NOT NULL CHECK (account_type IN ('checking', 'savings')),
    nickname TEXT,
    verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'failed')),
    verification_amounts DECIMAL(10,2)[] DEFAULT '{}',
    verification_attempts INTEGER DEFAULT 0,
    last_used_date TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Security logs for audit trail and monitoring
CREATE TABLE IF NOT EXISTS security_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    action TEXT NOT NULL,
    risk_score INTEGER DEFAULT 0,
    risk_factors TEXT[],
    alert_level TEXT DEFAULT 'low' CHECK (alert_level IN ('low', 'medium', 'high', 'critical')),
    transaction_id UUID,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Security alerts for high-risk activities
CREATE TABLE IF NOT EXISTS security_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    alert_type TEXT NOT NULL CHECK (alert_type IN ('security', 'fraud', 'compliance', 'system')),
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    metadata JSONB,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'resolved', 'false_positive')),
    acknowledged_at TIMESTAMPTZ,
    acknowledged_by UUID,
    resolved_at TIMESTAMPTZ,
    resolved_by UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Two-factor authentication tokens
CREATE TABLE IF NOT EXISTS two_factor_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    token_type TEXT NOT NULL CHECK (token_type IN ('sms', 'email', 'authenticator', 'backup')),
    token_value TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    is_used BOOLEAN DEFAULT false,
    purpose TEXT NOT NULL CHECK (purpose IN ('login', 'transaction', 'account_change', 'password_reset')),
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Account statements for record keeping
CREATE TABLE IF NOT EXISTS account_statements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL,
    statement_period_start DATE NOT NULL,
    statement_period_end DATE NOT NULL,
    opening_balance DECIMAL(15,2) NOT NULL,
    closing_balance DECIMAL(15,2) NOT NULL,
    total_credits DECIMAL(15,2) DEFAULT 0.00,
    total_debits DECIMAL(15,2) DEFAULT 0.00,
    statement_file_url TEXT,
    generated_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_accounts_account_number ON accounts(account_number);
CREATE INDEX IF NOT EXISTS idx_transactions_account_id ON transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_reference ON transactions(reference_number);
CREATE INDEX IF NOT EXISTS idx_wire_transfers_user_id ON wire_transfers(user_id);
CREATE INDEX IF NOT EXISTS idx_wire_transfers_confirmation ON wire_transfers(confirmation_number);
CREATE INDEX IF NOT EXISTS idx_bill_payments_user_id ON bill_payments(user_id);
CREATE INDEX IF NOT EXISTS idx_account_transfers_user_id ON account_transfers(user_id);
CREATE INDEX IF NOT EXISTS idx_payees_user_id ON payees(user_id);
CREATE INDEX IF NOT EXISTS idx_linked_accounts_user_id ON linked_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_security_logs_user_id ON security_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_security_logs_date ON security_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_alerts_user_id ON security_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_two_factor_tokens_user_id ON two_factor_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_account_statements_account_id ON account_statements(account_id);;