import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

/** The first version with everything style.css uses (anchor positioning). */
const MIN_CHROME = '125';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  // A function, because .env files are read after this file is loaded.
  manifest: ({ mode }) => {
    const isForStore = mode === 'store';
    const clientId = import.meta.env.WXT_GOOGLE_CLIENT_ID;
    // The Chrome Web Store adds its own.
    const key = !isForStore && import.meta.env.WXT_EXTENSION_KEY;
    if (isForStore && !clientId) {
      throw new Error('Nobody could sign in: WXT_GOOGLE_CLIENT_ID is not set.');
    }
    return {
      name: 'Quick Mail',
      description:
        'Read, search, filter and tidy your Gmail from the toolbar.',
      minimum_chrome_version: MIN_CHROME,
      permissions: [
        'alarms',
        'identity',
        'notifications',
        'sidePanel',
        'storage',
      ],
      host_permissions: ['https://gmail.googleapis.com/*'],
      // Chrome refuses to load an empty client ID or key, so leave them out.
      ...(key && { key }),
      ...(clientId && {
        oauth2: {
          client_id: clientId,
          scopes: [
            // Together these do less than gmail.modify, which can also send.
            'https://www.googleapis.com/auth/gmail.messages.readonly',
            'https://www.googleapis.com/auth/gmail.messages.modify',
            // For the unread number and the filter by label.
            'https://www.googleapis.com/auth/gmail.labels.readonly',
            // For the user's address and photo.
            'https://www.googleapis.com/auth/userinfo.email',
            'https://www.googleapis.com/auth/userinfo.profile',
          ],
        },
      }),
    };
  },
  // Google sign-in needs your own Chrome profile, not the blank one that the
  // dev server would open. Load .output/chrome-mv3-dev there instead.
  webExt: { disabled: true },
  vite: () => ({
    // Only Chrome runs this, so leave modern CSS as it is written.
    plugins: [tailwindcss({ optimize: false })],
    build: { cssTarget: `chrome${MIN_CHROME}` },
  }),
});
