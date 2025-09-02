import React, { useEffect, useState } from 'react';
import axios from 'axios';
import CurrencyConverter from './CurrencyConverter.jsx';
import HistoricalChart from './HistoricalChart.jsx';
import FavoriteRates from './components/FavoriteRates.jsx';
import NewsFeed from './components/NewsFeed.jsx';
import { useLocalStorage } from './hooks/useLocalStorage';
import './ExchangeRates.css';

const ExchangeRates = () => {
  const [rates, setRates] = useState({});
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useLocalStorage('favorites', []);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
        setRates(response.data.rates);
      } catch (err) {
        console.error('Failed to fetch rates:', err);
        setError('Failed to fetch exchange rates. Please try again later.');
        // Set mock data for demonstration
        setRates({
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
        });
      } finally {
        setLoading(false);
      }
    };

    fetchRates();
    
    // Refresh rates every 5 minutes
    const interval = setInterval(fetchRates, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [baseCurrency]);

  const toggleFavorite = (currency) => {
    if (favorites.includes(currency)) {
      setFavorites(favorites.filter(fav => fav !== currency));
    } else {
      setFavorites([...favorites, currency]);
    }
  };

  const popularCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CNY', 'INR'];

  if (loading) {
    return (
      <div className="exchange-rates">
        <div className="loading">Loading exchange rates...</div>
      </div>
    );
  }

  return (
    <div className="exchange-rates">
      <div className="rates-section">
        <h2>Exchange Rates for {baseCurrency}</h2>
        <div className="currency-selector">
          <label htmlFor="base-currency">Base Currency:</label>
          <select 
            id="base-currency"
            onChange={(e) => setBaseCurrency(e.target.value)} 
            value={baseCurrency}
          >
            {popularCurrencies.map(currency => (
              <option key={currency} value={currency}>{currency}</option>
            ))}
          </select>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="rates-grid">
          {Object.entries(rates).slice(0, 12).map(([currency, rate]) => (
            <div key={currency} className="rate-card">
              <div className="currency-info">
                <span className="currency-code">{currency}</span>
                <span className="currency-rate">{Number.isFinite(rate) ? rate.toFixed(4) : 'N/A'}</span>
              </div>
              <button 
                onClick={() => toggleFavorite(currency)}
                className={`favorite-btn ${favorites.includes(currency) ? 'favorited' : ''}`}
              >
                {favorites.includes(currency) ? '★' : '☆'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="converter-section">
        <CurrencyConverter rates={rates} baseCurrency={baseCurrency} />
      </div>

      <div className="chart-section">
        <h3>Historical Exchange Rate (USD to EUR)</h3>
        <HistoricalChart />
      </div>

      <div className="favorites-section">
        <FavoriteRates />
      </div>

      <div className="news-section">
        <NewsFeed />
      </div>
    </div>
  );
};

export default ExchangeRates;
