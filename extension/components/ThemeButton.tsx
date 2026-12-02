import { Moon, Sun } from 'lucide-react';

import { useIsDark, usePreferences } from '@/hooks/usePreferences';
import { GlassGroup, IconButton } from './IconButton';

/** Flips between light and dark. Settings also offers following the system. */
export function ThemeButton() {
  const { setPreferences } = usePreferences();
  const isDark = useIsDark();

  return (
    <GlassGroup>
      <IconButton
        label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        icon={isDark ? Sun : Moon}
        onClick={() => void setPreferences({ theme: isDark ? 'light' : 'dark' })}
      />
    </GlassGroup>
  );
}
