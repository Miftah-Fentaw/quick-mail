import { Bug } from 'lucide-react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Splash } from '@/components/Splash';
import { primaryButton, StatusMessage } from '@/components/StatusMessage';
import { AccountProvider } from '@/hooks/useAccount';
import { PreferencesProvider } from '@/hooks/usePreferences';
import { persister } from '@/lib/query-client';
import App from './App';
import './style.css';

// Preferences load a moment later. This copy of the theme avoids a flash.
document.documentElement.dataset.theme =
  localStorage.getItem('theme') ?? 'light';

/** The saved lists may be what went wrong, so start without them. */
async function startOver() {
  await persister.removeClient();
  location.reload();
}

const crashed = (
  <main className="flex h-full">
    <StatusMessage
      icon={Bug}
      title="Something went wrong"
      actions={
        <button
          type="button"
          onClick={() => void startOver()}
          className={primaryButton}
        >
          Reload Quick Mail
        </button>
      }
    >
      Your email is safe in Gmail.
    </StatusMessage>
  </main>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
    <ErrorBoundary fallback={crashed}>
      <PreferencesProvider>
        <AccountProvider>
          <App />
        </AccountProvider>
      </PreferencesProvider>
    </ErrorBoundary>
  </StrictMode>,
);
