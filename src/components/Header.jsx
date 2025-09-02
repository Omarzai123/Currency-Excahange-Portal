import { AppBar, Toolbar, Typography, Chip } from '@mui/material';
import { CurrencyExchange } from '@mui/icons-material';

const Header = ({ isOnline = true }) => {
  return (
    <AppBar position="static" color="primary" elevation={4}>
      <Toolbar>
        <CurrencyExchange sx={{ mr: 2 }} />
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
          💱 Omarzai  Wardak Currency Exchange Portal
        </Typography>
        {!isOnline && (
          <Chip 
            label="Offline" 
            color="warning" 
            size="small"
            variant="outlined"
          />
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;
