import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { dismissBootLoader } from './components/Motion';
import { AuthProvider } from './context/AuthContext';
import './index.css';

// Scroll-reveal content starts hidden only once we know JavaScript is running.
document.documentElement.classList.add('js-reveal');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
);

dismissBootLoader();
