import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

interface ExchangeRatesData {
  baseCurrency: string;
  rates: Record<string, number>;
  timestamp: string;
  source: 'live' | 'cache';
  rateCount?: number;
}

interface ExchangeRatesState {
  data: ExchangeRatesData | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

export const useExchangeRates = (baseCurrency: string = 'USD', targetCurrencies?: string[]) => {
  const [state, setState] = useState<ExchangeRatesState>({
    data: null,
    loading: false,
    error: null,
    lastUpdated: null
  });

  const fetchExchangeRates = useCallback(async (forceRefresh: boolean = false) => {
    // Don't fetch if we have recent data and not forcing refresh
    if (!forceRefresh && state.data && state.lastUpdated) {
      const timeSinceUpdate = Date.now() - state.lastUpdated.getTime();
      const fiveMinutes = 5 * 60 * 1000;
      if (timeSinceUpdate < fiveMinutes) {
        return; // Data is still fresh
      }
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const { data, error } = await supabase.functions.invoke('get-exchange-rates', {
        body: {
          baseCurrency,
          targetCurrencies
        }
      });

      if (error) {
        throw error;
      }

      if (data?.data) {
        setState({
          data: data.data,
          loading: false,
          error: null,
          lastUpdated: new Date()
        });
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err: any) {
      console.error('Exchange rates fetch error:', err);
      setState(prev => ({
        ...prev,
        loading: false,
        error: err.message || 'Failed to fetch exchange rates'
      }));
    }
  }, [baseCurrency, targetCurrencies, state.data, state.lastUpdated]);

  // Auto-fetch on mount and when dependencies change
  useEffect(() => {
    fetchExchangeRates();
  }, [baseCurrency, targetCurrencies]);

  // Auto-refresh every 10 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchExchangeRates(true);
    }, 10 * 60 * 1000); // 10 minutes

    return () => clearInterval(interval);
  }, [fetchExchangeRates]);

  const convertCurrency = useCallback((amount: number, fromCurrency: string, toCurrency: string): number => {
    if (!state.data?.rates) return 0;
    
    // If base currency is not USD, we need to convert through USD
    const fromRate = fromCurrency === state.data.baseCurrency ? 1 : (state.data.rates[fromCurrency] || 1);
    const toRate = toCurrency === state.data.baseCurrency ? 1 : (state.data.rates[toCurrency] || 1);
    
    // Convert from source currency to base currency, then to target currency
    const baseAmount = amount / fromRate;
    return baseAmount * toRate;
  }, [state.data]);

  const getExchangeRate = useCallback((fromCurrency: string, toCurrency: string): number => {
    return convertCurrency(1, fromCurrency, toCurrency);
  }, [convertCurrency]);

  const refresh = useCallback(() => {
    fetchExchangeRates(true);
  }, [fetchExchangeRates]);

  return {
    ...state,
    convertCurrency,
    getExchangeRate,
    refresh,
    isStale: state.lastUpdated ? (Date.now() - state.lastUpdated.getTime()) > (10 * 60 * 1000) : true
  };
};

export default useExchangeRates;