-- Migration: insert_sample_exchange_rates
-- Created at: 1756557786

-- Insert sample exchange rates (USD as base currency)
INSERT INTO exchange_rates (from_currency, to_currency, rate, rate_date) VALUES 
-- USD to major currencies
('USD', 'EUR', 0.85, CURRENT_DATE),
('USD', 'GBP', 0.73, CURRENT_DATE),
('USD', 'JPY', 110.50, CURRENT_DATE),
('USD', 'CAD', 1.35, CURRENT_DATE),
('USD', 'AUD', 1.45, CURRENT_DATE),
('USD', 'CHF', 0.92, CURRENT_DATE),
('USD', 'CNY', 7.15, CURRENT_DATE),
('USD', 'INR', 82.50, CURRENT_DATE),
('USD', 'BRL', 5.20, CURRENT_DATE),
('USD', 'KRW', 1320.00, CURRENT_DATE),
('USD', 'MXN', 18.50, CURRENT_DATE),
('USD', 'SGD', 1.38, CURRENT_DATE),
('USD', 'HKD', 7.85, CURRENT_DATE),
('USD', 'NOK', 10.80, CURRENT_DATE),
('USD', 'SEK', 10.95, CURRENT_DATE),
('USD', 'DKK', 6.35, CURRENT_DATE),
('USD', 'PLN', 3.95, CURRENT_DATE),
('USD', 'CZK', 22.50, CURRENT_DATE),
('USD', 'AED', 3.67, CURRENT_DATE),
('USD', 'SAR', 3.75, CURRENT_DATE),
('USD', 'ZAR', 18.75, CURRENT_DATE),
('USD', 'RUB', 95.00, CURRENT_DATE),
('USD', 'TRY', 28.50, CURRENT_DATE),
('USD', 'THB', 35.80, CURRENT_DATE),
('USD', 'MYR', 4.65, CURRENT_DATE),
('USD', 'IDR', 15200.00, CURRENT_DATE),
('USD', 'PHP', 56.50, CURRENT_DATE),
('USD', 'VND', 24500.00, CURRENT_DATE),

-- Reverse rates (major currencies to USD)
('EUR', 'USD', 1.18, CURRENT_DATE),
('GBP', 'USD', 1.37, CURRENT_DATE),
('JPY', 'USD', 0.009, CURRENT_DATE),
('CAD', 'USD', 0.74, CURRENT_DATE),
('AUD', 'USD', 0.69, CURRENT_DATE),
('CHF', 'USD', 1.09, CURRENT_DATE),
('CNY', 'USD', 0.14, CURRENT_DATE),
('INR', 'USD', 0.012, CURRENT_DATE),
('BRL', 'USD', 0.19, CURRENT_DATE),
('KRW', 'USD', 0.00076, CURRENT_DATE)

ON CONFLICT (from_currency, to_currency, rate_date) DO UPDATE SET 
    rate = EXCLUDED.rate;;