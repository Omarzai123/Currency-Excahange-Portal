import React from 'react';
import {
  Paper,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Link,
  Chip,
  CircularProgress,
  Alert
} from '@mui/material';
import { Article } from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { useApiRequest } from '../hooks/useApiRequest';
import { fetchNews } from '../services/newsApi';

const NewsFeed = () => {
  const { data: news, isLoading, error } = useApiRequest(fetchNews, []);

  const featured = [
    { title: 'Financial News', source: 'Local News', date: '9/2/2025', to: '/category/financial_news' },
    { title: 'Local News', source: 'Local', date: '9/2/2025', to: '/category/local_news' },
    { title: 'Regional Currency Exchange Updates', source: 'Financial Times', date: '9/2/2025', to: '/category/regional_currency_updates' },
    { title: 'Global Market Trends Analysis', source: 'Market Watch', date: '9/2/2025', to: '/category/global_market_trends' },
    { title: 'Digital Currency Developments', source: 'Crypto News', date: '9/2/2025', to: '/category/digital_currency' },
    { title: 'Central Bank Policy Updates', source: 'Central Banking', date: '9/2/2025', to: '/category/central_bank_policy' },
    { title: 'Afghanistan Economic Development News', source: 'Local News', date: '9/2/2025', to: '/category/afghanistan_economic_development' }
  ];

  // De-duplicate API news by title and exclude items that match featured titles
  const featuredTitles = new Set(featured.map(i => i.title.trim().toLowerCase()));
  const uniqueNews = (news || []).reduce((acc, article) => {
    const t = (article?.title || '').trim().toLowerCase();
    if (!t || featuredTitles.has(t)) return acc;
    if (acc.__seen.has(t)) return acc;
    acc.__seen.add(t);
    acc.items.push(article);
    return acc;
  }, { __seen: new Set(), items: [] }).items;

  return (
    <Paper elevation={3} sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Financial News
      </Typography>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <CircularProgress />
        </Box>
      )}

      <List sx={{ mb: 2 }}>
        {featured.map((item, index) => (
          <ListItem key={index} divider sx={{ alignItems: 'flex-start' }} button component={RouterLink} to={item.to}>
            <ListItemIcon sx={{ minWidth: 40, pt: 1 }}>
              <Article color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={
                <Typography sx={{ fontWeight: 600 }}>{item.title}</Typography>
              }
              secondary={
                <Box sx={{ mt: 1 }}>
                  <Chip label={item.source} size="small" variant="outlined" sx={{ mr: 1 }} />
                  {item.date}
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>

      {uniqueNews && uniqueNews.length > 0 && (
        <List>
          {uniqueNews.map((article, index) => (
            <ListItem
              key={index}
              divider={index < uniqueNews.length - 1}
              sx={{ alignItems: 'flex-start' }}
            >
              <ListItemIcon sx={{ minWidth: 40, pt: 1 }}>
                <Article color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Link
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                  >
                    {article.title}
                  </Link>
                }
                secondary={
                  <Box sx={{ mt: 1 }}>
                    <Chip
                      label={article.source.name}
                      size="small"
                      variant="outlined"
                      sx={{ mr: 1 }}
                    />
                    {new Date(article.publishedAt || new Date()).toLocaleDateString()}
                  </Box>
                }
              />
            </ListItem>
          ))}
        </List>
      )}

      {!isLoading && (!news || news.length === 0) && (
        <Alert severity="info">
          No news articles available at the moment.
        </Alert>
      )}
    </Paper>
  );
};

export default NewsFeed;
