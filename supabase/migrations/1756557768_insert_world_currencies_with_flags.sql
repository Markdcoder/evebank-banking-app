-- Migration: insert_world_currencies_with_flags
-- Created at: 1756557768

-- Insert world currencies with country flags for EveBank
INSERT INTO currencies (code, name, symbol, country_name, country_code, flag_url, is_active, decimal_places) VALUES 
-- Major World Currencies
('USD', 'US Dollar', '$', 'United States', 'US', 'https://flagcdn.com/32x24/us.png', true, 2),
('EUR', 'Euro', '€', 'European Union', 'EU', 'https://flagcdn.com/32x24/eu.png', true, 2),
('GBP', 'British Pound Sterling', '£', 'United Kingdom', 'GB', 'https://flagcdn.com/32x24/gb.png', true, 2),
('JPY', 'Japanese Yen', '¥', 'Japan', 'JP', 'https://flagcdn.com/32x24/jp.png', true, 0),
('CAD', 'Canadian Dollar', 'C$', 'Canada', 'CA', 'https://flagcdn.com/32x24/ca.png', true, 2),
('AUD', 'Australian Dollar', 'A$', 'Australia', 'AU', 'https://flagcdn.com/32x24/au.png', true, 2),
('CHF', 'Swiss Franc', 'Fr', 'Switzerland', 'CH', 'https://flagcdn.com/32x24/ch.png', true, 2),
('CNY', 'Chinese Yuan', '¥', 'China', 'CN', 'https://flagcdn.com/32x24/cn.png', true, 2),
('INR', 'Indian Rupee', '₹', 'India', 'IN', 'https://flagcdn.com/32x24/in.png', true, 2),
('BRL', 'Brazilian Real', 'R$', 'Brazil', 'BR', 'https://flagcdn.com/32x24/br.png', true, 2),

-- Asian Currencies
('KRW', 'South Korean Won', '₩', 'South Korea', 'KR', 'https://flagcdn.com/32x24/kr.png', true, 0),
('SGD', 'Singapore Dollar', 'S$', 'Singapore', 'SG', 'https://flagcdn.com/32x24/sg.png', true, 2),
('HKD', 'Hong Kong Dollar', 'HK$', 'Hong Kong', 'HK', 'https://flagcdn.com/32x24/hk.png', true, 2),
('TWD', 'Taiwan Dollar', 'NT$', 'Taiwan', 'TW', 'https://flagcdn.com/32x24/tw.png', true, 2),
('THB', 'Thai Baht', '฿', 'Thailand', 'TH', 'https://flagcdn.com/32x24/th.png', true, 2),
('MYR', 'Malaysian Ringgit', 'RM', 'Malaysia', 'MY', 'https://flagcdn.com/32x24/my.png', true, 2),
('IDR', 'Indonesian Rupiah', 'Rp', 'Indonesia', 'ID', 'https://flagcdn.com/32x24/id.png', true, 0),
('PHP', 'Philippine Peso', '₱', 'Philippines', 'PH', 'https://flagcdn.com/32x24/ph.png', true, 2),
('VND', 'Vietnamese Dong', '₫', 'Vietnam', 'VN', 'https://flagcdn.com/32x24/vn.png', true, 0),

-- European Currencies
('NOK', 'Norwegian Krone', 'kr', 'Norway', 'NO', 'https://flagcdn.com/32x24/no.png', true, 2),
('SEK', 'Swedish Krona', 'kr', 'Sweden', 'SE', 'https://flagcdn.com/32x24/se.png', true, 2),
('DKK', 'Danish Krone', 'kr', 'Denmark', 'DK', 'https://flagcdn.com/32x24/dk.png', true, 2),
('PLN', 'Polish Zloty', 'zł', 'Poland', 'PL', 'https://flagcdn.com/32x24/pl.png', true, 2),
('CZK', 'Czech Koruna', 'Kč', 'Czech Republic', 'CZ', 'https://flagcdn.com/32x24/cz.png', true, 2),
('HUF', 'Hungarian Forint', 'Ft', 'Hungary', 'HU', 'https://flagcdn.com/32x24/hu.png', true, 2),
('RON', 'Romanian Leu', 'lei', 'Romania', 'RO', 'https://flagcdn.com/32x24/ro.png', true, 2),

-- Middle East & Africa
('AED', 'UAE Dirham', 'د.إ', 'United Arab Emirates', 'AE', 'https://flagcdn.com/32x24/ae.png', true, 2),
('SAR', 'Saudi Riyal', '﷼', 'Saudi Arabia', 'SA', 'https://flagcdn.com/32x24/sa.png', true, 2),
('QAR', 'Qatari Riyal', '﷼', 'Qatar', 'QA', 'https://flagcdn.com/32x24/qa.png', true, 2),
('KWD', 'Kuwaiti Dinar', 'د.ك', 'Kuwait', 'KW', 'https://flagcdn.com/32x24/kw.png', true, 3),
('BHD', 'Bahraini Dinar', '.د.ب', 'Bahrain', 'BH', 'https://flagcdn.com/32x24/bh.png', true, 3),
('OMR', 'Omani Rial', '﷼', 'Oman', 'OM', 'https://flagcdn.com/32x24/om.png', true, 3),
('JOD', 'Jordanian Dinar', 'د.ا', 'Jordan', 'JO', 'https://flagcdn.com/32x24/jo.png', true, 3),
('LBP', 'Lebanese Pound', '£', 'Lebanon', 'LB', 'https://flagcdn.com/32x24/lb.png', true, 2),
('ILS', 'Israeli Shekel', '₪', 'Israel', 'IL', 'https://flagcdn.com/32x24/il.png', true, 2),
('TRY', 'Turkish Lira', '₺', 'Turkey', 'TR', 'https://flagcdn.com/32x24/tr.png', true, 2),
('ZAR', 'South African Rand', 'R', 'South Africa', 'ZA', 'https://flagcdn.com/32x24/za.png', true, 2),
('EGP', 'Egyptian Pound', '£', 'Egypt', 'EG', 'https://flagcdn.com/32x24/eg.png', true, 2),
('NGN', 'Nigerian Naira', '₦', 'Nigeria', 'NG', 'https://flagcdn.com/32x24/ng.png', true, 2),
('KES', 'Kenyan Shilling', 'KSh', 'Kenya', 'KE', 'https://flagcdn.com/32x24/ke.png', true, 2),
('GHS', 'Ghanaian Cedi', '₵', 'Ghana', 'GH', 'https://flagcdn.com/32x24/gh.png', true, 2),

-- Americas
('MXN', 'Mexican Peso', '$', 'Mexico', 'MX', 'https://flagcdn.com/32x24/mx.png', true, 2),
('ARS', 'Argentine Peso', '$', 'Argentina', 'AR', 'https://flagcdn.com/32x24/ar.png', true, 2),
('CLP', 'Chilean Peso', '$', 'Chile', 'CL', 'https://flagcdn.com/32x24/cl.png', true, 0),
('COP', 'Colombian Peso', '$', 'Colombia', 'CO', 'https://flagcdn.com/32x24/co.png', true, 2),
('PEN', 'Peruvian Sol', 'S/', 'Peru', 'PE', 'https://flagcdn.com/32x24/pe.png', true, 2),
('UYU', 'Uruguayan Peso', '$U', 'Uruguay', 'UY', 'https://flagcdn.com/32x24/uy.png', true, 2),
('BOB', 'Bolivian Boliviano', 'Bs', 'Bolivia', 'BO', 'https://flagcdn.com/32x24/bo.png', true, 2),
('PYG', 'Paraguayan Guarani', '₲', 'Paraguay', 'PY', 'https://flagcdn.com/32x24/py.png', true, 0),

-- Additional Major Economies
('RUB', 'Russian Ruble', '₽', 'Russia', 'RU', 'https://flagcdn.com/32x24/ru.png', true, 2),
('UAH', 'Ukrainian Hryvnia', '₴', 'Ukraine', 'UA', 'https://flagcdn.com/32x24/ua.png', true, 2),
('BYN', 'Belarusian Ruble', 'Br', 'Belarus', 'BY', 'https://flagcdn.com/32x24/by.png', true, 2),
('KZT', 'Kazakhstani Tenge', '₸', 'Kazakhstan', 'KZ', 'https://flagcdn.com/32x24/kz.png', true, 2),
('UZS', 'Uzbekistani Som', 'лв', 'Uzbekistan', 'UZ', 'https://flagcdn.com/32x24/uz.png', true, 2)

ON CONFLICT (code) DO UPDATE SET 
    name = EXCLUDED.name,
    symbol = EXCLUDED.symbol,
    country_name = EXCLUDED.country_name,
    country_code = EXCLUDED.country_code,
    flag_url = EXCLUDED.flag_url;;