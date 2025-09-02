import { API_KEYS } from '../utils/constants';
import { storeData, getData } from './idb';

export const fetchNews = async () => {
  try {
    // Try primary news API
    const response = await fetch(
      `https://newsapi.org/v2/top-headlines?country=af&category=business&apiKey=${API_KEYS.NEWS}`
    );
    
    if (!response.ok) throw new Error('News API failed');
    
    const data = await response.json();
    
    if (data.articles && data.articles.length > 0) {
      // Cache news articles
      await storeData('newsArticles', data.articles.slice(0, 5));
      return data.articles.slice(0, 5);
    }
    
    throw new Error('No news articles available');
  } catch (error) {
    console.error('Failed to fetch news:', error);
    
    // Try to get cached news
    const cachedNews = await getData('newsArticles', 'latest');
    if (cachedNews && cachedNews.length > 0) {
      console.log('Using cached news data');
      return cachedNews;
    }
    
    // Return mock data as final fallback
    return [
      {
        title: 'Afghanistan Economic Development News',
        url: '#',
        source: { name: 'Local News' },
        urlToImage: null,
        publishedAt: new Date().toISOString()
      },
      {
        title: 'Regional Currency Exchange Updates',
        url: '#',
        source: { name: 'Financial Times' },
        urlToImage: null,
        publishedAt: new Date().toISOString()
      },
      {
        title: 'Global Market Trends Analysis',
        url: '#',
        source: { name: 'Market Watch' },
        urlToImage: null,
        publishedAt: new Date().toISOString()
      },
      {
        title: 'Digital Currency Developments',
        url: '#',
        source: { name: 'Crypto News' },
        urlToImage: null,
        publishedAt: new Date().toISOString()
      },
      {
        title: 'Central Bank Policy Updates',
        url: '#',
        source: { name: 'Central Banking' },
        urlToImage: null,
        publishedAt: new Date().toISOString()
      }
    ];
  }
};
