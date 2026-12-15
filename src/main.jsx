import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Same order as the two <style> blocks in the original V4 file.
import './styles/v4.css';
import './styles/v4-v33.css';
// Additions made after the port (loaded last so they sit on top of the V4 styles).
import './styles/viewtabs.css';
import './styles/menu.css';
import './styles/back.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
