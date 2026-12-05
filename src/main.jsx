import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import CatalogGate from './components/CatalogGate';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CatalogGate>
      <App />
    </CatalogGate>
  </StrictMode>,
);
