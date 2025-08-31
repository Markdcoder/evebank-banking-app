-- Migration: enable_rls_evebank_tables
-- Created at: 1756557740

-- Enable Row Level Security for EveBank enhanced tables
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE currencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_activity_log ENABLE ROW LEVEL SECURITY;

-- Notifications: Users can only see their own notifications
CREATE POLICY "Users can view their own notifications" ON notifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" ON notifications
    FOR UPDATE USING (auth.uid() = user_id);

-- Deposits: Users can only see and create their own deposits
CREATE POLICY "Users can view their own deposits" ON deposits
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own deposits" ON deposits
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own deposits" ON deposits
    FOR UPDATE USING (auth.uid() = user_id);

-- Currencies: Public read access for all users
CREATE POLICY "Currencies are publicly readable" ON currencies
    FOR SELECT USING (true);

-- Exchange rates: Public read access for all users
CREATE POLICY "Exchange rates are publicly readable" ON exchange_rates
    FOR SELECT USING (true);

-- Profile activity log: Users can only see their own activity
CREATE POLICY "Users can view their own profile activity" ON profile_activity_log
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert profile activity" ON profile_activity_log
    FOR INSERT WITH CHECK (true);;