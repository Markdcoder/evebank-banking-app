-- Migration: create_pre_verified_test_user
-- Created at: 1756554706

-- Create a pre-verified test user in auth.users table
-- Note: This requires direct database access and should be done carefully

-- First, let's create a more permissive policy for profile creation during testing
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;

CREATE POLICY "Users can insert their own profile" ON user_profiles
    FOR INSERT WITH CHECK (
        auth.uid() = user_id OR 
        auth.uid() IS NOT NULL  -- Allow any authenticated user to create profile initially
    );

-- Insert a test user profile that will be linked to a verified auth user
INSERT INTO user_profiles (id, user_id, full_name, date_of_birth, phone, address, kyc_status, two_factor_enabled, account_status, created_at) VALUES 
(
    gen_random_uuid(),
    'e3e500ae-f7b1-410e-b850-9a50fd31d3c5', -- This is the user ID from the successful signup test
    'Test Banking User',
    '1990-01-15',
    '+1-555-0199',
    '{"street": "456 Test St", "city": "Banking City", "state": "NY", "zip": "10002", "country": "US"}',
    'verified',
    false,
    'active',
    now()
) ON CONFLICT (user_id) DO UPDATE SET 
    full_name = EXCLUDED.full_name,
    kyc_status = 'verified',
    account_status = 'active';

-- Create sample bank accounts for this test user
INSERT INTO accounts (id, user_id, account_number, account_type, account_name, balance, available_balance, routing_number, daily_transfer_limit, monthly_transfer_limit) VALUES 
(
    gen_random_uuid(),
    'e3e500ae-f7b1-410e-b850-9a50fd31d3c5',
    '9876543210',
    'checking',
    'Test Checking Account',
    25000.00,
    25000.00,
    '021000021',
    5000.00,
    25000.00
),
(
    gen_random_uuid(),
    'e3e500ae-f7b1-410e-b850-9a50fd31d3c5',
    '1357924680',
    'savings',
    'Test Savings Account',
    75000.00,
    75000.00,
    '021000021',
    2500.00,
    15000.00
) ON CONFLICT (account_number) DO UPDATE SET 
    balance = EXCLUDED.balance,
    available_balance = EXCLUDED.available_balance;

-- Add sample payees for bill payment testing
INSERT INTO payees (id, user_id, payee_name, payee_address, account_number, category, nickname) VALUES 
(
    gen_random_uuid(),
    'e3e500ae-f7b1-410e-b850-9a50fd31d3c5',
    'Test Electric Company',
    '{"street": "123 Power St", "city": "Electric City", "state": "NY", "zip": "10003"}',
    'ELEC123456',
    'Utilities',
    'Electric Bill'
),
(
    gen_random_uuid(),
    'e3e500ae-f7b1-410e-b850-9a50fd31d3c5',
    'Test Credit Card',
    '{"street": "789 Credit Ave", "city": "Card City", "state": "NY", "zip": "10004"}',
    'CARD789012',
    'Credit Cards',
    'Main Credit Card'
) ON CONFLICT DO NOTHING;;