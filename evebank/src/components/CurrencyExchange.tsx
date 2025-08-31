import React, { useState, useEffect } from 'react';
import { ArrowUpDown, TrendingUp, TrendingDown, Globe, Star, RefreshCw, Wifi, WifiOff, Clock } from 'lucide-react';
import { WORLD_CURRENCIES, WorldCurrency, getPopularCurrencies, formatCurrency } from '../data/worldCurrencies';
import { FALLBACK_CURRENCIES, convertCurrencyFallback, formatCurrencyFallback } from '../data/staticCurrencies';
import CurrencySelector from './CurrencySelector';
import useExchangeRates from '../hooks/useExchangeRates';

const CurrencyExchange: React.FC = () => {
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [amount, setAmount] = useState('1000');
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [showTrends, setShowTrends] = useState(false);
  const [useRealTimeRates, setUseRealTimeRates] = useState(true);

  const popularCurrencies = getPopularCurrencies();
  const {
    data: exchangeData,
    loading: ratesLoading,
    error: ratesError,
    lastUpdated,
    convertCurrency: convertWithLiveRates,
    getExchangeRate,
    refresh,
    isStale
  } = useExchangeRates('USD');

  useEffect(() => {
    calculateConversion();
  }, [fromCurrency, toCurrency, amount, exchangeData, useRealTimeRates]);

  const calculateConversion = () => {
    const inputAmount = parseFloat(amount) || 0;
    let converted = 0;
    
    if (useRealTimeRates && exchangeData?.rates && !ratesError) {
      // Use real-time rates
      converted = convertWithLiveRates(inputAmount, fromCurrency, toCurrency);
    } else {
      // Fallback to static rates
      converted = convertCurrencyFallback(inputAmount, fromCurrency, toCurrency);
    }
    
    setConvertedAmount(converted);
  };

  const swapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };



  const getCurrentExchangeRate = () => {
    if (useRealTimeRates && exchangeData?.rates && !ratesError) {
      return getExchangeRate(fromCurrency, toCurrency);
    } else {
      return convertCurrencyFallback(1, fromCurrency, toCurrency);
    }
  };

  const formatAmount = (value: number, currency: string) => {
    if (useRealTimeRates && exchangeData?.rates && !ratesError) {
      return formatCurrency(value, currency);
    } else {
      return formatCurrencyFallback(value, currency);
    }
  };

  const getDataSource = () => {
    if (ratesError) return 'error';
    if (!useRealTimeRates) return 'static';
    if (exchangeData?.source === 'live') return 'live';
    if (exchangeData?.source === 'cache') return 'cache';
    return 'loading';
  };

  const getLastUpdateTime = () => {
    if (!lastUpdated) return null;
    const now = new Date();
    const diffMs = now.getTime() - lastUpdated.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just updated';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const popularPairs = [
    { from: 'USD', to: 'EUR' },
    { from: 'USD', to: 'GBP' },
    { from: 'USD', to: 'JPY' },
    { from: 'EUR', to: 'GBP' },
    { from: 'USD', to: 'CAD' },
    { from: 'USD', to: 'AUD' },
    { from: 'GBP', to: 'JPY' },
    { from: 'EUR', to: 'CHF' },
  ];

  return (
    <div className="space-y-6">
      {/* Currency Converter */}
      <div className="evebank-card">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Currency Converter</h3>
          <p className="text-sm text-gray-600">Convert between world currencies</p>
        </div>

        {/* Amount Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="evebank-input"
            placeholder="Enter amount"
          />
        </div>

        {/* Currency Selection */}
        <div className="space-y-4 mb-6">
          {/* From Currency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">From</label>
            <CurrencySelector
              value={fromCurrency}
              onChange={setFromCurrency}
              placeholder="Select source currency"
            />
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <button
              onClick={swapCurrencies}
              className="p-3 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              title="Swap currencies"
            >
              <ArrowUpDown className="h-5 w-5 text-white" />
            </button>
          </div>

          {/* To Currency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">To</label>
            <CurrencySelector
              value={toCurrency}
              onChange={setToCurrency}
              placeholder="Select target currency"
            />
          </div>
        </div>

        {/* Conversion Result */}
        <div className="bg-gradient-to-r from-primary-50 to-blue-50 p-6 rounded-xl mb-6 border border-primary-100">
          <div className="text-center">
            {/* Data Source Indicator */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2 text-xs">
                {getDataSource() === 'live' && (
                  <>
                    <Wifi className="h-3 w-3 text-green-500" />
                    <span className="text-green-600 font-medium">Live Rates</span>
                  </>
                )}
                {getDataSource() === 'cache' && (
                  <>
                    <Clock className="h-3 w-3 text-blue-500" />
                    <span className="text-blue-600 font-medium">Cached Rates</span>
                  </>
                )}
                {getDataSource() === 'static' && (
                  <>
                    <WifiOff className="h-3 w-3 text-gray-500" />
                    <span className="text-gray-600 font-medium">Static Rates</span>
                  </>
                )}
                {getDataSource() === 'error' && (
                  <>
                    <WifiOff className="h-3 w-3 text-red-500" />
                    <span className="text-red-600 font-medium">Offline Mode</span>
                  </>
                )}
                {getDataSource() === 'loading' && (
                  <>
                    <div className="animate-spin h-3 w-3 border border-gray-400 border-t-transparent rounded-full" />
                    <span className="text-gray-600 font-medium">Loading...</span>
                  </>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setUseRealTimeRates(!useRealTimeRates)}
                  className={`text-xs px-2 py-1 rounded transition-colors ${
                    useRealTimeRates 
                      ? 'bg-primary-500 text-white' 
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  }`}
                  title="Toggle real-time rates"
                >
                  {useRealTimeRates ? 'Live' : 'Static'}
                </button>
                
                <button
                  onClick={refresh}
                  disabled={ratesLoading}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors disabled:opacity-50"
                  title="Refresh rates"
                >
                  <RefreshCw className={`h-3 w-3 ${ratesLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-2">Converted Amount</p>
            <p className="text-3xl font-bold text-primary-600 mb-1">
              {formatAmount(convertedAmount, toCurrency)}
            </p>
            <p className="text-sm text-gray-500">
              1 {fromCurrency} = {getCurrentExchangeRate().toFixed(6)} {toCurrency}
            </p>
            
            {/* Last Update Time */}
            {getLastUpdateTime() && (
              <div className="mt-3 flex items-center justify-center space-x-2 text-xs text-gray-500">
                <Clock className="h-3 w-3" />
                <span>Updated {getLastUpdateTime()}</span>
                {isStale && <span className="text-orange-500">(Stale)</span>}
              </div>
            )}

            {/* Error Message */}
            {ratesError && (
              <div className="mt-3 text-xs text-red-600 bg-red-50 px-3 py-1 rounded">
                {ratesError} - Using fallback rates
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Popular Currency Pairs */}
      <div className="evebank-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Popular Pairs</h3>
          <button
            onClick={() => setShowTrends(!showTrends)}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            {showTrends ? 'Hide Trends' : 'Show Trends'}
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {popularPairs.map((pair) => {
            let rate = 0;
            if (useRealTimeRates && exchangeData?.rates && !ratesError) {
              rate = getExchangeRate(pair.from, pair.to);
            } else {
              rate = convertCurrencyFallback(1, pair.from, pair.to);
            }
            const isPositive = Math.random() > 0.5; // Mock trend
            const change = (Math.random() * 2).toFixed(2);
            
            return (
              <div
                key={`${pair.from}-${pair.to}`}
                className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg hover:from-primary-50 hover:to-blue-50 transition-all duration-200 cursor-pointer border border-gray-200 hover:border-primary-200"
                onClick={() => {
                  setFromCurrency(pair.from);
                  setToCurrency(pair.to);
                }}
              >
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    <span className="text-lg">{WORLD_CURRENCIES.find(c => c.code === pair.from)?.flag_emoji}</span>
                    <span className="text-lg">{WORLD_CURRENCIES.find(c => c.code === pair.to)?.flag_emoji}</span>
                  </div>
                  <span className="font-medium text-gray-900">
                    {pair.from}/{pair.to}
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">{rate.toFixed(4)}</div>
                  {showTrends && (
                    <div className={`flex items-center space-x-1 text-xs ${
                      isPositive ? 'text-success-600' : 'text-error-600'
                    }`}>
                      {isPositive ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      <span>{isPositive ? '+' : '-'}{change}%</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Market Trends */}
      <div className="evebank-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Top Currencies</h3>
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <Star className="h-3 w-3" />
            <span>Live rates</span>
          </div>
        </div>
        <div className="space-y-3">
          {popularCurrencies.slice(0, 8).map((currency) => {
            const isPositive = Math.random() > 0.5; // Mock trend
            const change = (Math.random() * 2).toFixed(2);
            
            return (
              <div key={currency.code} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{currency.flag_emoji}</span>
                  <div>
                    <p className="font-medium text-gray-900">{currency.code}</p>
                    <p className="text-xs text-gray-500">{currency.country_name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm">{currency.exchange_rate.toFixed(4)}</p>
                  <div className={`flex items-center space-x-1 text-xs ${
                    isPositive ? 'text-success-600' : 'text-error-600'
                  }`}>
                    {isPositive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span>{isPositive ? '+' : '-'}{change}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CurrencyExchange;