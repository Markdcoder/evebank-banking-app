-- Migration: create_evebank_enhanced_schema
-- Created at: 1756557729

-- EveBank Enhanced Database Schema
-- Created: 2025-08-30
-- Enhanced features: Notifications, Deposits, Multi-Currency, Profile Management

-- Enhanced user profiles with EveBank features
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS profile_picture_url TEXT;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS preferred_currency TEXT DEFAULT 'USD';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS notification_preferences JSONB DEFAULT '{"email": true, "push": true, "sms": false}';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS profile_completion_score INTEGER DEFAULT 0;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT false;

-- Notifications table for real-time banking notifications
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('transaction', 'security', 'account', 'bill_reminder', 'deposit', 'wire_transfer', 'system')),
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    is_read BOOLEAN DEFAULT false,
    action_url TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now(),
    read_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ
);

-- Deposits table for comprehensive deposit functionality
CREATE TABLE IF NOT EXISTS deposits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    to_account_id UUID NOT NULL,
    deposit_type TEXT NOT NULL CHECK (deposit_type IN ('bank_transfer', 'check', 'cash', 'wire', 'international', 'mobile_check')),
    amount DECIMAL(15,2) NOT NULL,
    currency TEXT DEFAULT 'USD',
    exchange_rate DECIMAL(10,6) DEFAULT 1.0,
    amount_usd DECIMAL(15,2) NOT NULL,
    deposit_method_details JSONB,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'clearing', 'completed', 'failed', 'cancelled')),
    confirmation_number TEXT UNIQUE,
    reference_number TEXT,
    deposit_date DATE NOT NULL,
    expected_clear_date DATE,
    actual_clear_date DATE,
    fees DECIMAL(15,2) DEFAULT 0.00,
    notes TEXT,
    verification_required BOOLEAN DEFAULT false,
    verification_status TEXT DEFAULT 'none' CHECK (verification_status IN ('none', 'pending', 'verified', 'failed')),
    deposit_location TEXT,
    image_urls TEXT[],
    transaction_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Currencies and exchange rates for multi-currency support
CREATE TABLE IF NOT EXISTS currencies (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    symbol TEXT NOT NULL,
    country_name TEXT NOT NULL,
    country_code TEXT NOT NULL,
    flag_url TEXT,
    is_active BOOLEAN DEFAULT true,
    decimal_places INTEGER DEFAULT 2,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Exchange rates table for currency conversion
CREATE TABLE IF NOT EXISTS exchange_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_currency TEXT NOT NULL,
    to_currency TEXT NOT NULL,
    rate DECIMAL(15,8) NOT NULL,
    rate_date DATE NOT NULL,
    provider TEXT DEFAULT 'internal',
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(from_currency, to_currency, rate_date)
);

-- Account multi-currency support
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'USD';
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS original_currency TEXT DEFAULT 'USD';

-- Transaction multi-currency support  
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'USD';
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS exchange_rate DECIMAL(10,6) DEFAULT 1.0;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS amount_original_currency DECIMAL(15,2);

-- Wire transfers multi-currency enhancement
ALTER TABLE wire_transfers ADD COLUMN IF NOT EXISTS from_currency TEXT DEFAULT 'USD';
ALTER TABLE wire_transfers ADD COLUMN IF NOT EXISTS to_currency TEXT DEFAULT 'USD';

-- Profile activity log for enhanced security
CREATE TABLE IF NOT EXISTS profile_activity_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    activity_type TEXT NOT NULL,
    activity_description TEXT NOT NULL,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_deposits_user_id ON deposits(user_id);
CREATE INDEX IF NOT EXISTS idx_deposits_created_at ON deposits(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_deposits_status ON deposits(status);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_date ON exchange_rates(rate_date DESC);
CREATE INDEX IF NOT EXISTS idx_profile_activity_user_id ON profile_activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_profile_activity_created_at ON profile_activity_log(created_at DESC);;