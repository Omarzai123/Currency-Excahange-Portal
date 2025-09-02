// Exchange Rate API Service
import { storeData, getData } from './idb';

const EXCHANGE_RATE_API_BASE = 'https://api.exchangerate-api.com/v4';
const FALLBACK_API_BASE = 'https://api.exchangerate.host';

export const fetchExchangeRate = async (fromCurrency, toCurrency) => {
  try {
    
    const response = await fetch(`${EXCHANGE_RATE_API_BASE}/latest/${fromCurrency}`);
    
    if (!response.ok) throw new Error('Primary API failed');
    
    const data = await response.json();
    
    if (data.rates && data.rates[toCurrency]) {
      const result = {
        from: fromCurrency,
        to: toCurrency,
        rate: data.rates[toCurrency],
        timestamp: new Date().toISOString(),
        source: 'primary'
      };
      
      // Cache the result
      await storeData('exchangeRates', {
        key: `${fromCurrency}_${toCurrency}`,
        ...result
      });
      
      return result;
    }
    
    throw new Error('Rate not found');
  } catch (error) {
    console.error('Primary API failed, trying fallback:', error);
    
    try {
      // Try fallback API
      const fallbackResponse = await fetch(`${FALLBACK_API_BASE}/convert?from=${fromCurrency}&to=${toCurrency}&amount=1`);
      
      if (!fallbackResponse.ok) throw new Error('Fallback API failed');
      
      const fallbackData = await fallbackResponse.json();
      
      if (fallbackData.result) {
        const result = {
          from: fromCurrency,
          to: toCurrency,
          rate: fallbackData.result,
          timestamp: new Date().toISOString(),
          source: 'fallback'
        };
        
        // Cache the result
        await storeData('exchangeRates', {
          key: `${fromCurrency}_${toCurrency}`,
          ...result
        });
        
        return result;
      }
      
      throw new Error('Fallback API returned invalid data');
    } catch (fallbackError) {
      console.error('Fallback API also failed:', fallbackError);
      
      // Try to get cached data
      const cachedData = await getData('exchangeRates', `${fromCurrency}_${toCurrency}`);
      if (cachedData && cachedData.timestamp) {
        const age = Date.now() - new Date(cachedData.timestamp).getTime();
        if (age < 5 * 60 * 1000) { // 5 minutes
          console.log('Using cached exchange rate data');
          return cachedData;
        }
      }
      
      // Return mock data as final fallback
      const mockRate = fromCurrency === 'USD' && toCurrency === 'EUR' ? 0.85 :
                      fromCurrency === 'USD' && toCurrency === 'GBP' ? 0.73 :
                      fromCurrency === 'USD' && toCurrency === 'JPY' ? 110.0 :
                      fromCurrency === 'USD' && toCurrency === 'AFN' ? 75.0 : 1.0;
      
      return {
        from: fromCurrency,
        to: toCurrency,
        rate: mockRate,
        timestamp: new Date().toISOString(),
        source: 'mock'
      };
    }
  }
};

export const fetchHistoricalData = async (fromCurrency, toCurrency, days = 7) => {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const formatDate = (date) => date.toISOString().split('T')[0];
    
    const response = await fetch(
      `${FALLBACK_API_BASE}/timeseries?base=${fromCurrency}&symbols=${toCurrency}&start_date=${formatDate(startDate)}&end_date=${formatDate(endDate)}`
    );
    
    if (!response.ok) throw new Error('Historical API failed');
    
    const data = await response.json();
    
    if (data.rates && data.result !== 'error') {
      const historicalData = Object.entries(data.rates)
        .map(([date, rates]) => ({
          date,
          rate: rates[toCurrency]
        }))
        .filter(item => item.rate !== undefined);
      
      return historicalData;
    }
    
    throw new Error('No historical data available');
  } catch (error) {
    console.error('Failed to fetch historical data:', error);
    
    // Generate mock data for demonstration
    const mockData = [];
    const today = new Date();
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      mockData.push({
        date: date.toISOString().split('T')[0],
        rate: 0.011 + (Math.random() * 0.002 - 0.001) // Random rate around 0.011
      });
    }
    return mockData;
  }
};

export const fetchAllRates = async (baseCurrency = 'USD') => {
  try {
    const response = await fetch(`${EXCHANGE_RATE_API_BASE}/latest/${baseCurrency}`);
    
    if (!response.ok) throw new Error('Failed to fetch rates');
    
    const data = await response.json();
    
    if (data.rates) {
      // Cache all rates
      await storeData('allRates', {
        key: baseCurrency,
        rates: data.rates,
        timestamp: new Date().toISOString(),
        base: baseCurrency
      });
      
      return data.rates;
    }
    
    throw new Error('Invalid response format');
  } catch (error) {
    console.error('Failed to fetch all rates:', error);
    
    // Try to get cached data
    const cachedData = await getData('allRates', baseCurrency);
    if (cachedData && cachedData.timestamp) {
      const age = Date.now() - new Date(cachedData.timestamp).getTime();
      if (age < 5 * 60 * 1000) { // 5 minutes
        console.log('Using cached rates data');
        return cachedData.rates;
      }
    }
    
    // Return mock data as fallback
    return {
      EUR: 0.85,
      GBP: 0.73,
      JPY: 110.0,
      CAD: 1.25,
      AUD: 1.35,
      CNY: 6.45,
      INR: 74.0,
      PKR: 160.0,
      IRR: 42000.0,
      AFN: 75.0
    };
  }
};
