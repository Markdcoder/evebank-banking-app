-- Migration: enable_row_level_security
-- Created at: 1756552544

-- Enable Row Level Security for all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE wire_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bill_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE payees ENABLE ROW LEVEL SECURITY;
ALTER TABLE linked_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE two_factor_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_statements ENABLE ROW LEVEL SECURITY;

-- User profiles: Users can only see and modify their own profile
CREATE POLICY "Users can view their own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Accounts: Users can only see and modify their own accounts
CREATE POLICY "Users can view their own accounts" ON accounts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own accounts" ON accounts
    FOR UPDATE USING (auth.uid() = user_id);

-- Transactions: Users can only see transactions for their accounts
CREATE POLICY "Users can view their own transactions" ON transactions
    FOR SELECT USING (
        auth.uid() IN (
            SELECT user_id FROM accounts WHERE id = transactions.account_id
        )
    );

CREATE POLICY "System can insert transactions" ON transactions
    FOR INSERT WITH CHECK (
        auth.uid() IN (
            SELECT user_id FROM accounts WHERE id = transactions.account_id
        )
    );

-- Wire transfers: Users can only see and create their own wire transfers
CREATE POLICY "Users can view their own wire transfers" ON wire_transfers
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own wire transfers" ON wire_transfers
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own wire transfers" ON wire_transfers
    FOR UPDATE USING (auth.uid() = user_id);

-- Bill payments: Users can only see and create their own bill payments
CREATE POLICY "Users can view their own bill payments" ON bill_payments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own bill payments" ON bill_payments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bill payments" ON bill_payments
    FOR UPDATE USING (auth.uid() = user_id);

-- Account transfers: Users can only see and create their own transfers
CREATE POLICY "Users can view their own account transfers" ON account_transfers
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own account transfers" ON account_transfers
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own account transfers" ON account_transfers
    FOR UPDATE USING (auth.uid() = user_id);

-- Payees: Users can only see and manage their own payees
CREATE POLICY "Users can view their own payees" ON payees
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own payees" ON payees
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own payees" ON payees
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own payees" ON payees
    FOR DELETE USING (auth.uid() = user_id);

-- Linked accounts: Users can only see and manage their own linked accounts
CREATE POLICY "Users can view their own linked accounts" ON linked_accounts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own linked accounts" ON linked_accounts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own linked accounts" ON linked_accounts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own linked accounts" ON linked_accounts
    FOR DELETE USING (auth.uid() = user_id);

-- Security logs: Users can only view their own security logs
CREATE POLICY "Users can view their own security logs" ON security_logs
    FOR SELECT USING (auth.uid() = user_id);

-- Security alerts: Users can only view and acknowledge their own alerts
CREATE POLICY "Users can view their own security alerts" ON security_alerts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own security alerts" ON security_alerts
    FOR UPDATE USING (auth.uid() = user_id);

-- Two-factor tokens: Users can only view their own tokens
CREATE POLICY "Users can view their own 2FA tokens" ON two_factor_tokens
    FOR SELECT USING (auth.uid() = user_id);

-- Account statements: Users can only view statements for their accounts
CREATE POLICY "Users can view their own account statements" ON account_statements
    FOR SELECT USING (
        auth.uid() IN (
            SELECT user_id FROM accounts WHERE id = account_statements.account_id
        )
    );;