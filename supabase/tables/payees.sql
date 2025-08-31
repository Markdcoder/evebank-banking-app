CREATE TABLE payees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    payee_name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Utilities',
    account_number TEXT,
    routing_number TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);