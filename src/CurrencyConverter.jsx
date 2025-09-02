import React, { useState, useEffect } from 'react';
import './CurrencyConverter.css';

const CurrencyConverter = ({ rates, baseCurrency }) => {
  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState(baseCurrency || 'USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [error, setError] = useState('');

  const popularCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CNY', 'INR', 'PKR', 'AFN'];

  useEffect(() => {
    if (rates && Object.keys(rates).length > 0) {
      convertCurrency();
    }
  }, [amount, fromCurrency, toCurrency, rates]);

  const convertCurrency = () => {
    if (!rates || !rates[fromCurrency] || !rates[toCurrency]) {
      setError('Exchange rates not available');
      setConvertedAmount(0);
      return;
    }

    try {
      const baseRate = Number(rates[fromCurrency]);
      const targetRate = Number(rates[toCurrency]);
      const numericAmount = Number(amount);
      if (!Number.isFinite(baseRate) || !Number.isFinite(targetRate) || !Number.isFinite(numericAmount)) {
        throw new Error('Invalid numeric values');
      }
      const rate = targetRate / baseRate;
      const result = (numericAmount * rate).toFixed(4);
      setConvertedAmount(result);
      setError('');
    } catch (err) {
      setError('Error calculating conversion');
      setConvertedAmount(0);
    }
  };

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  return (
    <div className="currency-converter">
      <h3>Currency Converter</h3>
      
      <div className="converter-form">
        <div className="input-group">
          <label htmlFor="amount">Amount:</label>
          <input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
            min="0"
            step="0.01"
            placeholder="Enter amount"
          />
        </div>

        <div className="currency-selection">
          <div className="input-group">
            <label htmlFor="from-currency">From:</label>
            <select
              id="from-currency"
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
            >
              {popularCurrencies.map(currency => (
                <option key={currency} value={currency}>{currency}</option>
              ))}
            </select>
          </div>

          <button 
            className="swap-btn"
            onClick={handleSwapCurrencies}
            type="button"
            title="Swap currencies"
          >
            ⇄
          </button>

          <div className="input-group">
            <label htmlFor="to-currency">To:</label>
            <select
              id="to-currency"
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
            >
              {popularCurrencies.map(currency => (
                <option key={currency} value={currency}>{currency}</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="conversion-result">
          <div className="result-display">
            <span className="amount">{amount}</span>
            <span className="currency">{fromCurrency}</span>
            <span className="equals">=</span>
            <span className="converted-amount">{convertedAmount}</span>
            <span className="currency">{toCurrency}</span>
          </div>
          
          {rates && Number.isFinite(Number(rates[fromCurrency])) && Number.isFinite(Number(rates[toCurrency])) && (
            <div className="exchange-rate">
              1 {fromCurrency} = {(Number(rates[toCurrency]) / Number(rates[fromCurrency])).toFixed(4)} {toCurrency}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CurrencyConverter;
