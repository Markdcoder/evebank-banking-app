-- Migration: create_user_profiles_table
-- Created at: 1756549507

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
);;