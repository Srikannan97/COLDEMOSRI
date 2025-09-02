import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Development environment logging integration (optional)
if (import.meta.env.DEV) {
  // Development mode logging can be added here if needed
  console.log('HeartConnect Development Mode Active');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
