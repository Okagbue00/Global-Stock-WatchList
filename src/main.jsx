import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import MarketClock from './MarketClock';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MarketClock />
  </StrictMode>
);
