import React from 'react';
import {
  Paper,
  Typography,
  Box,
  Chip,
  Grid,
  Alert
} from '@mui/material';
import { useApiRequest } from '../hooks/useApiRequest';
import { fetchExchangeRate } from '../services/api';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { COUNTRY_FLAGS } from '../utils/constants';

const FavoriteRates = () => {
  const [favorites] = useLocalStorage('favorites', []);
  const [rates, setRates] = React.useState({});

  React.useEffect(() => {
    const fetchRates = async () => {
      const newRates = {};
      for (const currency of favorites) {
        if (currency !== 'AFN') {
          try {
            const result = await fetchExchangeRate('AFN', currency);
            newRates[currency] = result.rate;
          } catch (error) {
            console.error(`Failed to fetch rate for ${currency}:`, error);
            newRates[currency] = null;
          }
        }
      }
      setRates(newRates);
    };

    if (favorites.length > 0) {
      fetchRates();
      
      // Refresh rates every 5 minutes
      const interval = setInterval(fetchRates, 5 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [favorites]);

  if (favorites.length === 0) {
    return (
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Favorite Currencies
        </Typography>
        <Alert severity="info">
          No favorites yet. Click the star icon next to any currency to add it to your favorites.
        </Alert>
      </Paper>
    );
  }

  return (
    <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
      <Typography variant="h5" gutterBottom>
        Favorite Currencies
      </Typography>
      <Grid container spacing={1}>
        {favorites.map((currency) => (
          <Grid item key={currency}>
            <Chip
              label={
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {COUNTRY_FLAGS[currency] || '🏳️'} {currency}:{' '}
                  {Number.isFinite(rates[currency]) ? rates[currency].toFixed(4) : 'N/A'}
                </Box>
              }
              variant="outlined"
              color="primary"
              sx={{ m: 0.5 }}
            />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
};

export default FavoriteRates;
