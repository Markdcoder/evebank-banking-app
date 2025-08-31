CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    account_number TEXT UNIQUE NOT NULL,
    account_type TEXT NOT NULL,
    account_name TEXT NOT NULL,
    balance DECIMAL(15,2) DEFAULT 0.00,
    available_balance DECIMAL(15,2) DEFAULT 0.00,
    routing_number TEXT NOT NULL,
    account_status TEXT DEFAULT 'active',
    daily_transfer_limit DECIMAL(15,2) DEFAULT 10000.00,
    monthly_transfer_limit DECIMAL(15,2) DEFAULT 50000.00,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);