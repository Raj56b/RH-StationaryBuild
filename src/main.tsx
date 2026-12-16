import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { dismissBootLoader } from './components/Motion';
import { AuthProvider } from './context/AuthContext';
import './index.css';
import { captureAuthRedirectError } from './lib/authRedirectError';

// A refused Google / Microsoft sign-in comes back as #error=… : show it on the sign-in page, not as a 404.
captureAuthRedirectError();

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
