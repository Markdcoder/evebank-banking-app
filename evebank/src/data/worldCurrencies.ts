export interface WorldCurrency {
  code: string;
  name: string;
  symbol: string;
  country_code: string;
  country_name: string;
  flag_emoji: string;
  exchange_rate: number;
  is_active: boolean;
  decimal_places: number;
}

export const WORLD_CURRENCIES: WorldCurrency[] = [
  // North America
  { code: 'USD', name: 'US Dollar', symbol: '$', country_code: 'US', country_name: 'United States', flag_emoji: '🇺🇸', exchange_rate: 1.0, is_active: true, decimal_places: 2 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', country_code: 'CA', country_name: 'Canada', flag_emoji: '🇨🇦', exchange_rate: 1.35, is_active: true, decimal_places: 2 },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$', country_code: 'MX', country_name: 'Mexico', flag_emoji: '🇲🇽', exchange_rate: 17.25, is_active: true, decimal_places: 2 },
  { code: 'GTQ', name: 'Guatemalan Quetzal', symbol: 'Q', country_code: 'GT', country_name: 'Guatemala', flag_emoji: '🇬🇹', exchange_rate: 7.85, is_active: true, decimal_places: 2 },
  { code: 'BZD', name: 'Belize Dollar', symbol: 'BZ$', country_code: 'BZ', country_name: 'Belize', flag_emoji: '🇧🇿', exchange_rate: 2.02, is_active: true, decimal_places: 2 },
  { code: 'CRC', name: 'Costa Rican Colón', symbol: '₡', country_code: 'CR', country_name: 'Costa Rica', flag_emoji: '🇨🇷', exchange_rate: 540.50, is_active: true, decimal_places: 2 },
  { code: 'PAB', name: 'Panamanian Balboa', symbol: 'B/.', country_code: 'PA', country_name: 'Panama', flag_emoji: '🇵🇦', exchange_rate: 1.0, is_active: true, decimal_places: 2 },
  { code: 'HNL', name: 'Honduran Lempira', symbol: 'L', country_code: 'HN', country_name: 'Honduras', flag_emoji: '🇭🇳', exchange_rate: 24.65, is_active: true, decimal_places: 2 },
  { code: 'NIO', name: 'Nicaraguan Córdoba', symbol: 'C$', country_code: 'NI', country_name: 'Nicaragua', flag_emoji: '🇳🇮', exchange_rate: 36.75, is_active: true, decimal_places: 2 },
  { code: 'SVC', name: 'Salvadoran Colón', symbol: '$', country_code: 'SV', country_name: 'El Salvador', flag_emoji: '🇸🇻', exchange_rate: 8.75, is_active: true, decimal_places: 2 },
  
  // South America
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', country_code: 'BR', country_name: 'Brazil', flag_emoji: '🇧🇷', exchange_rate: 5.12, is_active: true, decimal_places: 2 },
  { code: 'ARS', name: 'Argentine Peso', symbol: '$', country_code: 'AR', country_name: 'Argentina', flag_emoji: '🇦🇷', exchange_rate: 365.50, is_active: true, decimal_places: 2 },
  { code: 'CLP', name: 'Chilean Peso', symbol: '$', country_code: 'CL', country_name: 'Chile', flag_emoji: '🇨🇱', exchange_rate: 890.25, is_active: true, decimal_places: 0 },
  { code: 'COP', name: 'Colombian Peso', symbol: '$', country_code: 'CO', country_name: 'Colombia', flag_emoji: '🇨🇴', exchange_rate: 4125.75, is_active: true, decimal_places: 2 },
  { code: 'PEN', name: 'Peruvian Sol', symbol: 'S/', country_code: 'PE', country_name: 'Peru', flag_emoji: '🇵🇪', exchange_rate: 3.68, is_active: true, decimal_places: 2 },
  { code: 'UYU', name: 'Uruguayan Peso', symbol: '$U', country_code: 'UY', country_name: 'Uruguay', flag_emoji: '🇺🇾', exchange_rate: 39.25, is_active: true, decimal_places: 2 },
  { code: 'PYG', name: 'Paraguayan Guaraní', symbol: 'Gs', country_code: 'PY', country_name: 'Paraguay', flag_emoji: '🇵🇾', exchange_rate: 7325.50, is_active: true, decimal_places: 0 },
  { code: 'BOB', name: 'Bolivian Boliviano', symbol: '$b', country_code: 'BO', country_name: 'Bolivia', flag_emoji: '🇧🇴', exchange_rate: 6.92, is_active: true, decimal_places: 2 },
  { code: 'VED', name: 'Venezuelan Bolívar', symbol: 'Bs.', country_code: 'VE', country_name: 'Venezuela', flag_emoji: '🇻🇪', exchange_rate: 36.15, is_active: true, decimal_places: 2 },
  { code: 'GYD', name: 'Guyanese Dollar', symbol: '$', country_code: 'GY', country_name: 'Guyana', flag_emoji: '🇬🇾', exchange_rate: 209.25, is_active: true, decimal_places: 2 },
  { code: 'SRD', name: 'Surinamese Dollar', symbol: '$', country_code: 'SR', country_name: 'Suriname', flag_emoji: '🇸🇷', exchange_rate: 36.25, is_active: true, decimal_places: 2 },
  
  // Europe
  { code: 'EUR', name: 'Euro', symbol: '€', country_code: 'EU', country_name: 'European Union', flag_emoji: '🇪🇺', exchange_rate: 0.85, is_active: true, decimal_places: 2 },
  { code: 'GBP', name: 'British Pound Sterling', symbol: '£', country_code: 'GB', country_name: 'United Kingdom', flag_emoji: '🇬🇧', exchange_rate: 0.73, is_active: true, decimal_places: 2 },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', country_code: 'CH', country_name: 'Switzerland', flag_emoji: '🇨🇭', exchange_rate: 0.88, is_active: true, decimal_places: 2 },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', country_code: 'NO', country_name: 'Norway', flag_emoji: '🇳🇴', exchange_rate: 10.65, is_active: true, decimal_places: 2 },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', country_code: 'SE', country_name: 'Sweden', flag_emoji: '🇸🇪', exchange_rate: 10.45, is_active: true, decimal_places: 2 },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', country_code: 'DK', country_name: 'Denmark', flag_emoji: '🇩🇰', exchange_rate: 6.85, is_active: true, decimal_places: 2 },
  { code: 'ISK', name: 'Icelandic Króna', symbol: 'kr', country_code: 'IS', country_name: 'Iceland', flag_emoji: '🇮🇸', exchange_rate: 138.25, is_active: true, decimal_places: 0 },
  { code: 'PLN', name: 'Polish Złoty', symbol: 'zł', country_code: 'PL', country_name: 'Poland', flag_emoji: '🇵🇱', exchange_rate: 4.15, is_active: true, decimal_places: 2 },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', country_code: 'CZ', country_name: 'Czech Republic', flag_emoji: '🇨🇿', exchange_rate: 22.75, is_active: true, decimal_places: 2 },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', country_code: 'HU', country_name: 'Hungary', flag_emoji: '🇭🇺', exchange_rate: 365.50, is_active: true, decimal_places: 2 },
  { code: 'RON', name: 'Romanian Leu', symbol: 'lei', country_code: 'RO', country_name: 'Romania', flag_emoji: '🇷🇴', exchange_rate: 4.65, is_active: true, decimal_places: 2 },
  { code: 'BGN', name: 'Bulgarian Lev', symbol: 'лв', country_code: 'BG', country_name: 'Bulgaria', flag_emoji: '🇧🇬', exchange_rate: 1.82, is_active: true, decimal_places: 2 },
  { code: 'HRK', name: 'Croatian Kuna', symbol: 'kn', country_code: 'HR', country_name: 'Croatia', flag_emoji: '🇭🇷', exchange_rate: 6.85, is_active: true, decimal_places: 2 },
  { code: 'RSD', name: 'Serbian Dinar', symbol: 'RSD', country_code: 'RS', country_name: 'Serbia', flag_emoji: '🇷🇸', exchange_rate: 108.75, is_active: true, decimal_places: 2 },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽', country_code: 'RU', country_name: 'Russia', flag_emoji: '🇷🇺', exchange_rate: 92.50, is_active: true, decimal_places: 2 },
  { code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴', country_code: 'UA', country_name: 'Ukraine', flag_emoji: '🇺🇦', exchange_rate: 36.85, is_active: true, decimal_places: 2 },
  { code: 'BYN', name: 'Belarusian Ruble', symbol: 'Br', country_code: 'BY', country_name: 'Belarus', flag_emoji: '🇧🇾', exchange_rate: 3.25, is_active: true, decimal_places: 2 },
  { code: 'MDL', name: 'Moldovan Leu', symbol: 'L', country_code: 'MD', country_name: 'Moldova', flag_emoji: '🇲🇩', exchange_rate: 17.85, is_active: true, decimal_places: 2 },
  
  // Asia
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', country_code: 'JP', country_name: 'Japan', flag_emoji: '🇯🇵', exchange_rate: 149.50, is_active: true, decimal_places: 0 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', country_code: 'CN', country_name: 'China', flag_emoji: '🇨🇳', exchange_rate: 7.24, is_active: true, decimal_places: 2 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', country_code: 'IN', country_name: 'India', flag_emoji: '🇮🇳', exchange_rate: 83.25, is_active: true, decimal_places: 2 },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', country_code: 'KR', country_name: 'South Korea', flag_emoji: '🇰🇷', exchange_rate: 1325.50, is_active: true, decimal_places: 0 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', country_code: 'SG', country_name: 'Singapore', flag_emoji: '🇸🇬', exchange_rate: 1.35, is_active: true, decimal_places: 2 },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', country_code: 'HK', country_name: 'Hong Kong', flag_emoji: '🇭🇰', exchange_rate: 7.82, is_active: true, decimal_places: 2 },
  { code: 'TWD', name: 'Taiwan Dollar', symbol: 'NT$', country_code: 'TW', country_name: 'Taiwan', flag_emoji: '🇹🇼', exchange_rate: 31.85, is_active: true, decimal_places: 2 },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', country_code: 'MY', country_name: 'Malaysia', flag_emoji: '🇲🇾', exchange_rate: 4.68, is_active: true, decimal_places: 2 },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', country_code: 'TH', country_name: 'Thailand', flag_emoji: '🇹🇭', exchange_rate: 35.75, is_active: true, decimal_places: 2 },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', country_code: 'ID', country_name: 'Indonesia', flag_emoji: '🇮🇩', exchange_rate: 15750.00, is_active: true, decimal_places: 2 },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', country_code: 'PH', country_name: 'Philippines', flag_emoji: '🇵🇭', exchange_rate: 56.25, is_active: true, decimal_places: 2 },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', country_code: 'VN', country_name: 'Vietnam', flag_emoji: '🇻🇳', exchange_rate: 24350.00, is_active: true, decimal_places: 0 },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs', country_code: 'PK', country_name: 'Pakistan', flag_emoji: '🇵🇰', exchange_rate: 287.50, is_active: true, decimal_places: 2 },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', country_code: 'BD', country_name: 'Bangladesh', flag_emoji: '🇧🇩', exchange_rate: 110.25, is_active: true, decimal_places: 2 },
  { code: 'LKR', name: 'Sri Lankan Rupee', symbol: 'Rs', country_code: 'LK', country_name: 'Sri Lanka', flag_emoji: '🇱🇰', exchange_rate: 325.75, is_active: true, decimal_places: 2 },
  { code: 'NPR', name: 'Nepalese Rupee', symbol: 'Rs', country_code: 'NP', country_name: 'Nepal', flag_emoji: '🇳🇵', exchange_rate: 133.25, is_active: true, decimal_places: 2 },
  { code: 'AFN', name: 'Afghan Afghani', symbol: '؋', country_code: 'AF', country_name: 'Afghanistan', flag_emoji: '🇦🇫', exchange_rate: 76.50, is_active: true, decimal_places: 2 },
  { code: 'BND', name: 'Brunei Dollar', symbol: 'B$', country_code: 'BN', country_name: 'Brunei', flag_emoji: '🇧🇳', exchange_rate: 1.35, is_active: true, decimal_places: 2 },
  { code: 'KHR', name: 'Cambodian Riel', symbol: '៛', country_code: 'KH', country_name: 'Cambodia', flag_emoji: '🇰🇭', exchange_rate: 4125.00, is_active: true, decimal_places: 2 },
  { code: 'LAK', name: 'Laotian Kip', symbol: '₭', country_code: 'LA', country_name: 'Laos', flag_emoji: '🇱🇦', exchange_rate: 20750.00, is_active: true, decimal_places: 2 },
  { code: 'MMK', name: 'Myanmar Kyat', symbol: 'K', country_code: 'MM', country_name: 'Myanmar', flag_emoji: '🇲🇲', exchange_rate: 2095.00, is_active: true, decimal_places: 2 },
  
  // Middle East
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', country_code: 'AE', country_name: 'United Arab Emirates', flag_emoji: '🇦🇪', exchange_rate: 3.67, is_active: true, decimal_places: 2 },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼', country_code: 'SA', country_name: 'Saudi Arabia', flag_emoji: '🇸🇦', exchange_rate: 3.75, is_active: true, decimal_places: 2 },
  { code: 'QAR', name: 'Qatari Riyal', symbol: '﷼', country_code: 'QA', country_name: 'Qatar', flag_emoji: '🇶🇦', exchange_rate: 3.64, is_active: true, decimal_places: 2 },
  { code: 'OMR', name: 'Omani Rial', symbol: '﷼', country_code: 'OM', country_name: 'Oman', flag_emoji: '🇴🇲', exchange_rate: 0.385, is_active: true, decimal_places: 3 },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك', country_code: 'KW', country_name: 'Kuwait', flag_emoji: '🇰🇼', exchange_rate: 0.307, is_active: true, decimal_places: 3 },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: '.د.ب', country_code: 'BH', country_name: 'Bahrain', flag_emoji: '🇧🇭', exchange_rate: 0.377, is_active: true, decimal_places: 3 },
  { code: 'JOD', name: 'Jordanian Dinar', symbol: 'د.ا', country_code: 'JO', country_name: 'Jordan', flag_emoji: '🇯🇴', exchange_rate: 0.709, is_active: true, decimal_places: 3 },
  { code: 'LBP', name: 'Lebanese Pound', symbol: 'ل.ل', country_code: 'LB', country_name: 'Lebanon', flag_emoji: '🇱🇧', exchange_rate: 89500.00, is_active: true, decimal_places: 2 },
  { code: 'SYP', name: 'Syrian Pound', symbol: '£', country_code: 'SY', country_name: 'Syria', flag_emoji: '🇸🇾', exchange_rate: 2512.50, is_active: true, decimal_places: 2 },
  { code: 'IQD', name: 'Iraqi Dinar', symbol: 'ع.د', country_code: 'IQ', country_name: 'Iraq', flag_emoji: '🇮🇶', exchange_rate: 1310.00, is_active: true, decimal_places: 3 },
  { code: 'IRR', name: 'Iranian Rial', symbol: '﷼', country_code: 'IR', country_name: 'Iran', flag_emoji: '🇮🇷', exchange_rate: 42050.00, is_active: true, decimal_places: 2 },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', country_code: 'TR', country_name: 'Turkey', flag_emoji: '🇹🇷', exchange_rate: 27.85, is_active: true, decimal_places: 2 },
  { code: 'ILS', name: 'Israeli New Shekel', symbol: '₪', country_code: 'IL', country_name: 'Israel', flag_emoji: '🇮🇱', exchange_rate: 3.68, is_active: true, decimal_places: 2 },
  
  // Africa
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', country_code: 'ZA', country_name: 'South Africa', flag_emoji: '🇿🇦', exchange_rate: 18.75, is_active: true, decimal_places: 2 },
  { code: 'EGP', name: 'Egyptian Pound', symbol: '£', country_code: 'EG', country_name: 'Egypt', flag_emoji: '🇪🇬', exchange_rate: 30.85, is_active: true, decimal_places: 2 },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', country_code: 'NG', country_name: 'Nigeria', flag_emoji: '🇳🇬', exchange_rate: 775.50, is_active: true, decimal_places: 2 },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', country_code: 'KE', country_name: 'Kenya', flag_emoji: '🇰🇪', exchange_rate: 151.25, is_active: true, decimal_places: 2 },
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: '¢', country_code: 'GH', country_name: 'Ghana', flag_emoji: '🇬🇭', exchange_rate: 12.15, is_active: true, decimal_places: 2 },
  { code: 'MAD', name: 'Moroccan Dirham', symbol: 'د.م.', country_code: 'MA', country_name: 'Morocco', flag_emoji: '🇲🇦', exchange_rate: 10.25, is_active: true, decimal_places: 2 },
  { code: 'TND', name: 'Tunisian Dinar', symbol: 'د.ت', country_code: 'TN', country_name: 'Tunisia', flag_emoji: '🇹🇳', exchange_rate: 3.15, is_active: true, decimal_places: 3 },
  { code: 'DZD', name: 'Algerian Dinar', symbol: 'د.ج', country_code: 'DZ', country_name: 'Algeria', flag_emoji: '🇩🇿', exchange_rate: 134.75, is_active: true, decimal_places: 2 },
  { code: 'LYD', name: 'Libyan Dinar', symbol: 'ل.د', country_code: 'LY', country_name: 'Libya', flag_emoji: '🇱🇾', exchange_rate: 4.82, is_active: true, decimal_places: 3 },
  { code: 'ETB', name: 'Ethiopian Birr', symbol: 'Br', country_code: 'ET', country_name: 'Ethiopia', flag_emoji: '🇪🇹', exchange_rate: 55.75, is_active: true, decimal_places: 2 },
  { code: 'UGX', name: 'Ugandan Shilling', symbol: 'USh', country_code: 'UG', country_name: 'Uganda', flag_emoji: '🇺🇬', exchange_rate: 3785.00, is_active: true, decimal_places: 2 },
  { code: 'TZS', name: 'Tanzanian Shilling', symbol: 'TSh', country_code: 'TZ', country_name: 'Tanzania', flag_emoji: '🇹🇿', exchange_rate: 2525.00, is_active: true, decimal_places: 2 },
  { code: 'RWF', name: 'Rwandan Franc', symbol: 'FRw', country_code: 'RW', country_name: 'Rwanda', flag_emoji: '🇷🇼', exchange_rate: 1285.00, is_active: true, decimal_places: 2 },
  { code: 'ZMW', name: 'Zambian Kwacha', symbol: 'ZK', country_code: 'ZM', country_name: 'Zambia', flag_emoji: '🇿🇲', exchange_rate: 24.50, is_active: true, decimal_places: 2 },
  { code: 'BWP', name: 'Botswana Pula', symbol: 'P', country_code: 'BW', country_name: 'Botswana', flag_emoji: '🇧🇼', exchange_rate: 13.65, is_active: true, decimal_places: 2 },
  { code: 'NAD', name: 'Namibian Dollar', symbol: 'N$', country_code: 'NA', country_name: 'Namibia', flag_emoji: '🇳🇦', exchange_rate: 18.75, is_active: true, decimal_places: 2 },
  { code: 'SZL', name: 'Swazi Lilangeni', symbol: 'L', country_code: 'SZ', country_name: 'Eswatini', flag_emoji: '🇸🇿', exchange_rate: 18.75, is_active: true, decimal_places: 2 },
  { code: 'LSL', name: 'Lesotho Loti', symbol: 'L', country_code: 'LS', country_name: 'Lesotho', flag_emoji: '🇱🇸', exchange_rate: 18.75, is_active: true, decimal_places: 2 },
  { code: 'MZN', name: 'Mozambican Metical', symbol: 'MT', country_code: 'MZ', country_name: 'Mozambique', flag_emoji: '🇲🇿', exchange_rate: 63.85, is_active: true, decimal_places: 2 },
  { code: 'AOA', name: 'Angolan Kwanza', symbol: 'Kz', country_code: 'AO', country_name: 'Angola', flag_emoji: '🇦🇴', exchange_rate: 825.50, is_active: true, decimal_places: 2 },
  
  // Oceania
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', country_code: 'AU', country_name: 'Australia', flag_emoji: '🇦🇺', exchange_rate: 1.52, is_active: true, decimal_places: 2 },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', country_code: 'NZ', country_name: 'New Zealand', flag_emoji: '🇳🇿', exchange_rate: 1.64, is_active: true, decimal_places: 2 },
  { code: 'FJD', name: 'Fijian Dollar', symbol: 'FJ$', country_code: 'FJ', country_name: 'Fiji', flag_emoji: '🇫🇯', exchange_rate: 2.28, is_active: true, decimal_places: 2 },
  { code: 'PGK', name: 'Papua New Guinean Kina', symbol: 'K', country_code: 'PG', country_name: 'Papua New Guinea', flag_emoji: '🇵🇬', exchange_rate: 3.75, is_active: true, decimal_places: 2 },
  { code: 'TOP', name: 'Tongan Paʻanga', symbol: 'T$', country_code: 'TO', country_name: 'Tonga', flag_emoji: '🇹🇴', exchange_rate: 2.35, is_active: true, decimal_places: 2 },
  { code: 'WST', name: 'Samoan Tala', symbol: 'WS$', country_code: 'WS', country_name: 'Samoa', flag_emoji: '🇼🇸', exchange_rate: 2.75, is_active: true, decimal_places: 2 },
  { code: 'VUV', name: 'Vanuatu Vatu', symbol: 'VT', country_code: 'VU', country_name: 'Vanuatu', flag_emoji: '🇻🇺', exchange_rate: 119.50, is_active: true, decimal_places: 0 },
  { code: 'SBD', name: 'Solomon Islands Dollar', symbol: 'SI$', country_code: 'SB', country_name: 'Solomon Islands', flag_emoji: '🇸🇧', exchange_rate: 8.45, is_active: true, decimal_places: 2 },
  
  // Caribbean
  { code: 'XCD', name: 'East Caribbean Dollar', symbol: 'EC$', country_code: 'AG', country_name: 'Antigua and Barbuda', flag_emoji: '🇦🇬', exchange_rate: 2.70, is_active: true, decimal_places: 2 },
  { code: 'BBD', name: 'Barbadian Dollar', symbol: 'Bds$', country_code: 'BB', country_name: 'Barbados', flag_emoji: '🇧🇧', exchange_rate: 2.0, is_active: true, decimal_places: 2 },
  { code: 'BSD', name: 'Bahamian Dollar', symbol: 'B$', country_code: 'BS', country_name: 'Bahamas', flag_emoji: '🇧🇸', exchange_rate: 1.0, is_active: true, decimal_places: 2 },
  { code: 'BZD', name: 'Belize Dollar', symbol: 'BZ$', country_code: 'BZ', country_name: 'Belize', flag_emoji: '🇧🇿', exchange_rate: 2.02, is_active: true, decimal_places: 2 },
  { code: 'BMD', name: 'Bermudian Dollar', symbol: 'BD$', country_code: 'BM', country_name: 'Bermuda', flag_emoji: '🇧🇲', exchange_rate: 1.0, is_active: true, decimal_places: 2 },
  { code: 'KYD', name: 'Cayman Islands Dollar', symbol: 'CI$', country_code: 'KY', country_name: 'Cayman Islands', flag_emoji: '🇰🇾', exchange_rate: 0.83, is_active: true, decimal_places: 2 },
  { code: 'CUP', name: 'Cuban Peso', symbol: '₱', country_code: 'CU', country_name: 'Cuba', flag_emoji: '🇨🇺', exchange_rate: 24.0, is_active: true, decimal_places: 2 },
  { code: 'DOP', name: 'Dominican Peso', symbol: 'RD$', country_code: 'DO', country_name: 'Dominican Republic', flag_emoji: '🇩🇴', exchange_rate: 56.85, is_active: true, decimal_places: 2 },
  { code: 'HTG', name: 'Haitian Gourde', symbol: 'G', country_code: 'HT', country_name: 'Haiti', flag_emoji: '🇭🇹', exchange_rate: 135.50, is_active: true, decimal_places: 2 },
  { code: 'JMD', name: 'Jamaican Dollar', symbol: 'J$', country_code: 'JM', country_name: 'Jamaica', flag_emoji: '🇯🇲', exchange_rate: 155.25, is_active: true, decimal_places: 2 },
  { code: 'TTD', name: 'Trinidad and Tobago Dollar', symbol: 'TT$', country_code: 'TT', country_name: 'Trinidad and Tobago', flag_emoji: '🇹🇹', exchange_rate: 6.78, is_active: true, decimal_places: 2 },
  
  // Additional World Currencies
  { code: 'ALL', name: 'Albanian Lek', symbol: 'L', country_code: 'AL', country_name: 'Albania', flag_emoji: '🇦🇱', exchange_rate: 95.25, is_active: true, decimal_places: 2 },
  { code: 'AMD', name: 'Armenian Dram', symbol: '֏', country_code: 'AM', country_name: 'Armenia', flag_emoji: '🇦🇲', exchange_rate: 405.50, is_active: true, decimal_places: 2 },
  { code: 'AZN', name: 'Azerbaijani Manat', symbol: '₼', country_code: 'AZ', country_name: 'Azerbaijan', flag_emoji: '🇦🇿', exchange_rate: 1.70, is_active: true, decimal_places: 2 },
  { code: 'BAM', name: 'Bosnia-Herzegovina Convertible Mark', symbol: 'KM', country_code: 'BA', country_name: 'Bosnia and Herzegovina', flag_emoji: '🇧🇦', exchange_rate: 1.82, is_active: true, decimal_places: 2 },
  { code: 'GEL', name: 'Georgian Lari', symbol: '₾', country_code: 'GE', country_name: 'Georgia', flag_emoji: '🇬🇪', exchange_rate: 2.68, is_active: true, decimal_places: 2 },
  { code: 'KZT', name: 'Kazakhstani Tenge', symbol: '₸', country_code: 'KZ', country_name: 'Kazakhstan', flag_emoji: '🇰🇿', exchange_rate: 450.75, is_active: true, decimal_places: 2 },
  { code: 'KGS', name: 'Kyrgystani Som', symbol: 'лв', country_code: 'KG', country_name: 'Kyrgyzstan', flag_emoji: '🇰🇬', exchange_rate: 89.25, is_active: true, decimal_places: 2 },
  { code: 'MKD', name: 'Macedonian Denar', symbol: 'ден', country_code: 'MK', country_name: 'North Macedonia', flag_emoji: '🇲🇰', exchange_rate: 57.85, is_active: true, decimal_places: 2 },
  { code: 'MNT', name: 'Mongolian Tugrik', symbol: '₮', country_code: 'MN', country_name: 'Mongolia', flag_emoji: '🇲🇳', exchange_rate: 3485.00, is_active: true, decimal_places: 2 },
  { code: 'TJS', name: 'Tajikistani Somoni', symbol: 'SM', country_code: 'TJ', country_name: 'Tajikistan', flag_emoji: '🇹🇯', exchange_rate: 10.95, is_active: true, decimal_places: 2 },
  { code: 'TMT', name: 'Turkmenistani Manat', symbol: 'T', country_code: 'TM', country_name: 'Turkmenistan', flag_emoji: '🇹🇲', exchange_rate: 3.50, is_active: true, decimal_places: 2 },
  { code: 'UZS', name: 'Uzbekistani Som', symbol: 'лв', country_code: 'UZ', country_name: 'Uzbekistan', flag_emoji: '🇺🇿', exchange_rate: 12350.00, is_active: true, decimal_places: 2 },
];

export const getPopularCurrencies = (): WorldCurrency[] => {
  return WORLD_CURRENCIES.filter(currency => 
    ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR', 'BRL', 'KRW', 'SGD', 'HKD', 'MXN', 'ZAR', 'AED', 'SAR', 'TRY', 'RUB'].includes(currency.code)
  );
};

export const getCurrencyByCode = (code: string): WorldCurrency | undefined => {
  return WORLD_CURRENCIES.find(currency => currency.code === code);
};

export const formatCurrency = (amount: number, currencyCode: string): string => {
  const currency = getCurrencyByCode(currencyCode);
  if (!currency) return `${amount} ${currencyCode}`;
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: currency.decimal_places,
    maximumFractionDigits: currency.decimal_places,
  }).format(amount);
};

export const convertCurrency = (amount: number, fromCode: string, toCode: string): number => {
  const fromCurrency = getCurrencyByCode(fromCode);
  const toCurrency = getCurrencyByCode(toCode);
  
  if (!fromCurrency || !toCurrency) return 0;
  
  // Convert to USD first, then to target currency
  const usdAmount = amount / fromCurrency.exchange_rate;
  return usdAmount * toCurrency.exchange_rate;
};