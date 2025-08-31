import React, { useState, useMemo } from 'react';
import { WORLD_CURRENCIES, WorldCurrency, getPopularCurrencies } from '../data/worldCurrencies';
import { Search, Star } from 'lucide-react';

interface CurrencySelectorProps {
  value: string;
  onChange: (currencyCode: string) => void;
  className?: string;
  placeholder?: string;
  showPopular?: boolean;
}

const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  value,
  onChange,
  className = '',
  placeholder = 'Select currency',
  showPopular = true
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAllCurrencies, setShowAllCurrencies] = useState(false);

  const popularCurrencies = getPopularCurrencies();
  
  const filteredCurrencies = useMemo(() => {
    const currencies = showAllCurrencies ? WORLD_CURRENCIES : popularCurrencies;
    if (!searchTerm) return currencies;
    
    return currencies.filter(currency =>
      currency.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      currency.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      currency.country_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, showAllCurrencies]);

  const selectedCurrency = WORLD_CURRENCIES.find(c => c.code === value);

  const handleSelect = (currency: WorldCurrency) => {
    onChange(currency.code);
    setShowDropdown(false);
    setSearchTerm('');
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setShowDropdown(!showDropdown)}
        className="evebank-input flex items-center justify-between w-full text-left"
      >
        {selectedCurrency ? (
          <div className="flex items-center space-x-2">
            <span className="text-lg">{selectedCurrency.flag_emoji}</span>
            <span>{selectedCurrency.code}</span>
            <span className="text-gray-500">- {selectedCurrency.name}</span>
          </div>
        ) : (
          <span className="text-gray-500">{placeholder}</span>
        )}
        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {showDropdown && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setShowDropdown(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-elevation-high max-h-96 overflow-hidden">
            {/* Search */}
            <div className="p-3 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search currencies..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Toggle Popular/All */}
            <div className="p-2 border-b border-gray-200 bg-gray-50">
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowAllCurrencies(false)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    !showAllCurrencies 
                      ? 'bg-primary-500 text-white' 
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Star className="h-3 w-3 inline mr-1" />
                  Popular ({popularCurrencies.length})
                </button>
                <button
                  onClick={() => setShowAllCurrencies(true)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    showAllCurrencies 
                      ? 'bg-primary-500 text-white' 
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  All Countries ({WORLD_CURRENCIES.length})
                </button>
              </div>
            </div>

            {/* Currency List */}
            <div className="overflow-y-auto max-h-64">
              {filteredCurrencies.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  No currencies found
                </div>
              ) : (
                filteredCurrencies.map((currency) => (
                  <button
                    key={currency.code}
                    onClick={() => handleSelect(currency)}
                    className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center space-x-3 ${
                      value === currency.code ? 'bg-primary-50 border-r-2 border-primary-500' : ''
                    }`}
                  >
                    <span className="text-lg">{currency.flag_emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">{currency.code}</span>
                        <span className="text-sm text-gray-500 truncate">{currency.name}</span>
                      </div>
                      <div className="text-xs text-gray-400 truncate">{currency.country_name}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{currency.symbol}</div>
                      <div className="text-xs text-gray-500">{currency.exchange_rate.toFixed(4)}</div>
                    </div>
                  </button>
                ))
              )}
            </div>

            {!showAllCurrencies && (
              <div className="p-3 border-t border-gray-200 bg-gray-50">
                <button
                  onClick={() => setShowAllCurrencies(true)}
                  className="w-full text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  View all {WORLD_CURRENCIES.length} currencies →
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CurrencySelector;