-- Migration: insert_sample_banking_data
-- Created at: 1756552612

-- Sample data for comprehensive banking application
-- Note: This is demonstration data. In production, data would be created through the application.

-- Create a demo user for auth.users (this user won't be able to login without proper auth setup)
-- We'll create data for testing purposes

-- Insert demo user profile with a fixed UUID for consistency
INSERT INTO user_profiles (id, user_id, full_name, date_of_birth, phone, address, kyc_status, two_factor_enabled, created_at) VALUES 
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000001', -- Demo user ID
    'Demo User',
    '1985-06-15',
    '+1-555-0123',
    '{"street": "123 Main St", "city": "New York", "state": "NY", "zip": "10001", "country": "US"}',
    'verified',
    true,
    now()
) ON CONFLICT (user_id) DO UPDATE SET 
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    address = EXCLUDED.address;

-- Sample bank accounts for the demo user
INSERT INTO accounts (id, user_id, account_number, account_type, account_name, balance, available_balance, routing_number, daily_transfer_limit, monthly_transfer_limit) VALUES 
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000001',
    '1234567890',
    'checking',
    'Primary Checking',
    15750.25,
    15750.25,
    '021000021',
    5000.00,
    25000.00
),
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000001',
    '0987654321',
    'savings',
    'High Yield Savings',
    45230.80,
    45230.80,
    '021000021',
    2500.00,
    15000.00
) ON CONFLICT (account_number) DO UPDATE SET 
    balance = EXCLUDED.balance,
    available_balance = EXCLUDED.available_balance;

-- Sample payees for bill payments
INSERT INTO payees (id, user_id, payee_name, payee_address, account_number, category, nickname) VALUES 
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000001',
    'Con Edison',
    '{"street": "4 Irving Pl", "city": "New York", "state": "NY", "zip": "10003"}',
    'CONED123456',
    'Utilities',
    'Electric Bill'
),
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000001',
    'Chase Credit Card',
    '{"street": "270 Park Ave", "city": "New York", "state": "NY", "zip": "10017"}',
    'CHASE789012',
    'Credit Cards',
    'Chase Sapphire'
),
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000001',
    'Verizon Wireless',
    '{"street": "1095 Avenue of the Americas", "city": "New York", "state": "NY", "zip": "10036"}',
    'VZW345678',
    'Telecom',
    'Mobile Phone'
) ON CONFLICT DO NOTHING;

-- Sample transactions (recent history)
INSERT INTO transactions (id, account_id, transaction_type, amount, description, reference_number, status, category, balance_after, transaction_date) VALUES 
(
    gen_random_uuid(),
    (SELECT id FROM accounts WHERE account_number = '1234567890' LIMIT 1),
    'credit',
    3200.00,
    'Direct Deposit - Salary',
    'DD' || to_char(now(), 'YYYYMMDDHH24MISS') || '001',
    'completed',
    'Income',
    15750.25,
    now() - interval '1 day'
),
(
    gen_random_uuid(),
    (SELECT id FROM accounts WHERE account_number = '1234567890' LIMIT 1),
    'debit',
    -125.50,
    'Bill Payment - Con Edison',
    'BP' || to_char(now(), 'YYYYMMDDHH24MISS') || '002',
    'completed',
    'Bills',
    15624.75,
    now() - interval '2 days'
),
(
    gen_random_uuid(),
    (SELECT id FROM accounts WHERE account_number = '1234567890' LIMIT 1),
    'debit',
    -89.32,
    'Purchase - Amazon.com',
    'PU' || to_char(now(), 'YYYYMMDDHH24MISS') || '003',
    'completed',
    'Shopping',
    15535.43,
    now() - interval '3 days'
),
(
    gen_random_uuid(),
    (SELECT id FROM accounts WHERE account_number = '0987654321' LIMIT 1),
    'credit',
    18.75,
    'Interest Payment',
    'IN' || to_char(now(), 'YYYYMMDDHH24MISS') || '004',
    'completed',
    'Interest',
    45230.80,
    now() - interval '1 day'
) ON CONFLICT (reference_number) DO NOTHING;

-- Sample external linked account
INSERT INTO linked_accounts (id, user_id, bank_name, account_name, external_account_number, external_routing_number, account_type, nickname, verification_status) VALUES 
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000001',
    'Bank of America',
    'BOA Checking Account',
    '****5678',
    '011000138',
    'checking',
    'BOA External',
    'verified'
) ON CONFLICT DO NOTHING;

-- Sample security log entries
INSERT INTO security_logs (id, user_id, action, risk_score, alert_level, ip_address, metadata) VALUES 
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000001',
    'login',
    5,
    'low',
    '192.168.1.100',
    '{"device": "iPhone 14", "browser": "Safari", "location": {"city": "New York", "country": "US"}}'
),
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000001',
    'wire_transfer',
    25,
    'medium',
    '192.168.1.100',
    '{"amount": 5000, "destination": "International", "device": "iPhone 14"}'
) ON CONFLICT DO NOTHING;;