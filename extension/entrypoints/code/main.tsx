import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { CodeWindow } from '@/components/CodeWindow';
import { PreferencesProvider } from '@/hooks/usePreferences';
import { arrivedCodeItem } from '@/lib/code-window';
import '../popup/style.css';

// Preferences load a moment later. This copy of the theme avoids a flash.
document.documentElement.dataset.theme =
  localStorage.getItem('theme') ?? 'light';

async function start() {
  const arrived = await arrivedCodeItem.getValue();
  // Reloaded, for example.
  if (!arrived) return window.close();
  // From here on, only this window has it.
  await arrivedCodeItem.setValue(null);

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <PreferencesProvider>
        <CodeWindow {...arrived} />
      </PreferencesProvider>
    </StrictMode>,
  );
}

void start();
