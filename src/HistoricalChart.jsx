import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './HistoricalChart.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const HistoricalChart = () => {
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistoricalData = async () => {
      try {
        setLoading(true);
        setError(null);

        const today = new Date();
        const endDate = today.toISOString().slice(0, 10);
        const start = new Date();
        start.setDate(today.getDate() - 6);
        const startDate = start.toISOString().slice(0, 10);

        let processedData = [];
        try {
          // Primary: exchangerate.host
          const response = await axios.get('https://api.exchangerate.host/timeseries', {
            params: {
              start_date: startDate,
              end_date: endDate,
              base: 'USD',
              symbols: 'EUR',
            },
          });
          const rates = response?.data?.rates;
          if (!rates) throw new Error('Invalid API response');
          processedData = Object.entries(rates)
            .map(([iso, rateObj]) => ({
              iso,
              date: new Date(iso).toLocaleDateString(),
              rate: Number(rateObj?.EUR) || null,
            }))
            .filter(entry => Number.isFinite(entry.rate))
            .sort((a, b) => a.iso.localeCompare(b.iso));
        } catch (primaryErr) {
          // Fallback: Frankfurter API
          const url = `https://api.frankfurter.app/${startDate}..${endDate}?from=USD&to=EUR`;
          const response2 = await axios.get(url);
          const rates2 = response2?.data?.rates;
          if (!rates2) throw new Error('Invalid fallback API response');
          processedData = Object.entries(rates2)
            .map(([iso, rateObj]) => ({
              iso,
              date: new Date(iso).toLocaleDateString(),
              rate: Number(rateObj?.EUR) || null,
            }))
            .filter(entry => Number.isFinite(entry.rate))
            .sort((a, b) => a.iso.localeCompare(b.iso));
        }

        if (processedData.length === 0) throw new Error('Empty timeseries data');
        setHistoricalData(processedData.map(({ date, rate }) => ({ date, rate })));
      } catch (err) {
        console.error('Failed to fetch historical data:', err);
        setError('Failed to load historical data');

        // Fallback sample data
        const mockData = [];
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(today.getDate() - i);
          mockData.push({
            date: date.toLocaleDateString(),
            rate: 0.85 + (Math.random() * 0.02 - 0.01),
          });
        }
        setHistoricalData(mockData);
      } finally {
        setLoading(false);
      }
    };

    fetchHistoricalData();
  }, []);

  const chartData = {
    labels: historicalData.map(entry => entry.date),
    datasets: [
      {
        label: 'USD to EUR Exchange Rate',
        data: historicalData.map(entry => entry.rate ?? 0),
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgba(75, 192, 192, 1)',
        pointBorderColor: '#fff',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' },
      title: { display: true, text: '7-Day Exchange Rate History' },
      tooltip: {
        callbacks: {
          label: ctx => {
            const val = Number(ctx.raw);
            return `Rate: ${Number.isFinite(val) ? val.toFixed(4) : 'N/A'}`;
          },
        },
      },
    },
    scales: {
      x: { display: true, title: { display: true, text: 'Date' } },
      y: { display: true, title: { display: true, text: 'Exchange Rate (EUR)' }, beginAtZero: false },
    },
    interaction: { mode: 'nearest', axis: 'x', intersect: false },
  };

  if (loading) return <div className="historical-chart"><div className="loading">Loading historical data...</div></div>;

  const latestRate = historicalData[historicalData.length - 1]?.rate;
  const firstRate = historicalData[0]?.rate;
  const changePercent =
    Number.isFinite(latestRate) && Number.isFinite(firstRate) && firstRate !== 0
      ? (((latestRate - firstRate) / firstRate) * 100).toFixed(2)
      : 'N/A';

  return (
    <div className="historical-chart">
      {error && <div className="error-message">{error} - Showing sample data</div>}
      <div className="chart-container">
        <Line data={chartData} options={chartOptions} />
      </div>
      <div className="chart-info">
        <p>This chart shows the exchange rate history for USD to EUR over the past 7 days.</p>
        {historicalData.length > 0 && (
          <div className="rate-summary">
            <span>Current: {Number.isFinite(latestRate) ? latestRate.toFixed(4) : 'N/A'}</span>
            <span>7-day change: {changePercent}%</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoricalChart;

