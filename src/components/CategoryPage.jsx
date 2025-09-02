import React from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { Paper, Typography, Box, Button } from '@mui/material';

const CATEGORY_TITLES = {
  financial_news: 'Financial News',
  afghanistan_economic_development: 'Afghanistan Economic Development News',
  local_news: 'Local News',
  regional_currency_updates: 'Regional Currency Exchange Updates',
  global_market_trends: 'Global Market Trends Analysis',
  digital_currency: 'Digital Currency Developments',
  central_bank_policy: 'Central Bank Policy Updates'
};

const CategoryPage = () => {
  const { category } = useParams();
  const title = CATEGORY_TITLES[category] || 'News';

  return (
    <Paper elevation={3} sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body1" sx={{ mb: 2 }}>
        Content for {title} will appear here. This page is dedicated to the selected topic.
      </Typography>
      <Box>
        <Button component={RouterLink} to="/" variant="outlined">Back to Home</Button>
      </Box>
    </Paper>
  );
};

export default CategoryPage;


