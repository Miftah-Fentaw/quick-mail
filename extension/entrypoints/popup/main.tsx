import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { Splash } from '@/components/Splash';
import { AccountProvider } from '@/hooks/useAccount';
import { PreferencesProvider } from '@/hooks/usePreferences';
import App from './App';
import './style.css';

// Preferences load a moment later. This copy of the theme avoids a flash.
document.documentElement.dataset.theme =
  localStorage.getItem('theme') ?? 'light';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
    <PreferencesProvider>
      <AccountProvider>
        <App />
      </AccountProvider>
    </PreferencesProvider>
  </StrictMode>,
);
