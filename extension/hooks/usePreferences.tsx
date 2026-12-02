import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from 'react';

import {
  getPreferences,
  savePreferences,
  watchPreferences,
  type Preferences,
} from '@/lib/preferences';

interface PreferencesState {
  preferences: Preferences;
  setPreferences: (patch: Partial<Preferences>) => Promise<void>;
}

const PreferencesContext = createContext<PreferencesState | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>();

  useEffect(() => {
    void getPreferences().then(setPreferences);
    return watchPreferences(setPreferences);
  }, []);

  // style.css reads these.
  useLayoutEffect(() => {
    if (!preferences) return;
    const { dataset } = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-transparency: reduce)');
    dataset.theme = preferences.theme;
    localStorage.setItem('theme', preferences.theme); // Read in main.tsx.
    dataset.glass = preferences.glass && !reduced.matches ? 'on' : 'off';
  }, [preferences]);

  // Reading storage takes a few milliseconds, too short for a loading state.
  if (!preferences) return null;

  return (
    <PreferencesContext
      value={{
        preferences,
        setPreferences: (patch) => {
          setPreferences({ ...preferences, ...patch });
          return savePreferences(patch);
        },
      }}
    >
      {children}
    </PreferencesContext>
  );
}

export function usePreferences(): PreferencesState {
  const state = useContext(PreferencesContext);
  if (!state) throw new Error('usePreferences needs a PreferencesProvider');
  return state;
}

export function useIsDark(): boolean {
  const { theme } = usePreferences().preferences;
  return (
    theme === 'dark' ||
    (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  );
}
