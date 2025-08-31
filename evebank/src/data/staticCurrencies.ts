// Fallback static currency data for when API is unavailable
export interface FallbackCurrency {
  code: string;
  name: string;
  symbol: string;
  country_code: string;
  country_name: string;
  flag_emoji: string;
  decimal_places: number;
}

// Reduced set of most common currencies as fallback
export const FALLBACK_CURRENCIES: FallbackCurrency[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', country_code: 'US', country_name: 'United States', flag_emoji: '🇺🇸', decimal_places: 2 },
  { code: 'EUR', name: 'Euro', symbol: '€', country_code: 'EU', country_name: 'European Union', flag_emoji: '🇪🇺', decimal_places: 2 },
  { code: 'GBP', name: 'British Pound Sterling', symbol: '£', country_code: 'GB', country_name: 'United Kingdom', flag_emoji: '🇬🇧', decimal_places: 2 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', country_code: 'JP', country_name: 'Japan', flag_emoji: '🇯🇵', decimal_places: 0 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', country_code: 'CA', country_name: 'Canada', flag_emoji: '🇨🇦', decimal_places: 2 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', country_code: 'AU', country_name: 'Australia', flag_emoji: '🇦🇺', decimal_places: 2 },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', country_code: 'CH', country_name: 'Switzerland', flag_emoji: '🇨🇭', decimal_places: 2 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', country_code: 'CN', country_name: 'China', flag_emoji: '🇨🇳', decimal_places: 2 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', country_code: 'IN', country_name: 'India', flag_emoji: '🇮🇳', decimal_places: 2 },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', country_code: 'BR', country_name: 'Brazil', flag_emoji: '🇧🇷', decimal_places: 2 },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', country_code: 'KR', country_name: 'South Korea', flag_emoji: '🇰🇷', decimal_places: 0 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', country_code: 'SG', country_name: 'Singapore', flag_emoji: '🇸🇬', decimal_places: 2 },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', country_code: 'HK', country_name: 'Hong Kong', flag_emoji: '🇭🇰', decimal_places: 2 },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$', country_code: 'MX', country_name: 'Mexico', flag_emoji: '🇲🇽', decimal_places: 2 },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', country_code: 'NO', country_name: 'Norway', flag_emoji: '🇳🇴', decimal_places: 2 },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', country_code: 'SE', country_name: 'Sweden', flag_emoji: '🇸🇪', decimal_places: 2 },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', country_code: 'DK', country_name: 'Denmark', flag_emoji: '🇩🇰', decimal_places: 2 },
  { code: 'PLN', name: 'Polish Złoty', symbol: 'zł', country_code: 'PL', country_name: 'Poland', flag_emoji: '🇵🇱', decimal_places: 2 },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', country_code: 'TR', country_name: 'Turkey', flag_emoji: '🇹🇷', decimal_places: 2 },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽', country_code: 'RU', country_name: 'Russia', flag_emoji: '🇷🇺', decimal_places: 2 },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', country_code: 'ZA', country_name: 'South Africa', flag_emoji: '🇿🇦', decimal_places: 2 },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', country_code: 'AE', country_name: 'United Arab Emirates', flag_emoji: '🇦🇪', decimal_places: 2 },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼', country_code: 'SA', country_name: 'Saudi Arabia', flag_emoji: '🇸🇦', decimal_places: 2 },
];

// Default exchange rates as fallback (approximate values)
export const FALLBACK_EXCHANGE_RATES: Record<string, number> = {
  'USD': 1.0,
  'EUR': 0.85,
  'GBP': 0.73,
  'JPY': 149.50,
  'CAD': 1.35,
  'AUD': 1.52,
  'CHF': 0.88,
  'CNY': 7.24,
  'INR': 83.25,
  'BRL': 5.12,
  'KRW': 1325.50,
  'SGD': 1.35,
  'HKD': 7.82,
  'MXN': 17.25,
  'NOK': 10.65,
  'SEK': 10.45,
  'DKK': 6.85,
  'PLN': 4.15,
  'TRY': 27.85,
  'RUB': 92.50,
  'ZAR': 18.75,
  'AED': 3.67,
  'SAR': 3.75,
};

export const convertCurrencyFallback = (amount: number, fromCode: string, toCode: string): number => {
  const fromRate = FALLBACK_EXCHANGE_RATES[fromCode] || 1;
  const toRate = FALLBACK_EXCHANGE_RATES[toCode] || 1;
  
  // Convert to USD first, then to target currency
  const usdAmount = amount / fromRate;
  return usdAmount * toRate;
};

export const formatCurrencyFallback = (amount: number, currencyCode: string): string => {
  const currency = FALLBACK_CURRENCIES.find(c => c.code === currencyCode);
  if (!currency) return `${amount} ${currencyCode}`;
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: currency.decimal_places,
    maximumFractionDigits: currency.decimal_places,
  }).format(amount);
};