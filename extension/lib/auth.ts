import { browser } from 'wxt/browser';
import { storage } from 'wxt/utils/storage';

import { GmailError, type Account } from './types';

/**
 * Who is signed in. Chrome keeps the Google grant after signing out, so this,
 * not the token, decides whether the user is signed in to Quick Mail.
 */
export const accountItem = storage.defineItem<Account | null>('local:account', {
  fallback: null,
});

/**
 * Why the last sign-in failed. Stored because the Google window closes the
 * popup, so the popup that started the sign-in may not be there to hear it.
 */
export const signInErrorItem = storage.defineItem<string | null>(
  'session:signInError',
  { fallback: null },
);

/** Sent by the popup. The background answers when sign-in has finished. */
export const SIGN_IN_MESSAGE = 'sign-in';

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

/** Chrome caches tokens and renews them, so call this before every request. */
export async function getToken(): Promise<string> {
  try {
    const { token } = await browser.identity.getAuthToken({
      interactive: false,
    });
    if (token) return token;
  } catch (error) {
    const message = messageOf(error);
    if (!navigator.onLine || /connection failed/i.test(message)) {
      throw new GmailError('offline');
    }
    // A hiccup at Google. Asking the user to sign in again would not help.
    if (/request failed/i.test(message) && !/credentials|grant/i.test(message)) {
      throw new GmailError('unknown', message);
    }
  }
  throw new GmailError('auth');
}

/** Makes Chrome fetch a new token next time, after Google rejected this one. */
export async function discardToken(token: string): Promise<void> {
  await browser.identity.removeCachedAuthToken({ token });
}

/** Asks the user for access. Opens a Google window if it was not given yet. */
export async function authorize(): Promise<void> {
  const { oauth2 } = browser.runtime.getManifest();
  if (!oauth2) {
    throw new Error(
      'This build has no Google client ID. Add it to .env.local and rebuild.',
    );
  }
  const { token, grantedScopes = [] } = await browser.identity.getAuthToken({
    interactive: true,
  });
  // Google lets people continue without ticking every box for Gmail. Some
  // requests would then fail, and look as if the session had expired.
  const isGmailAllowed = (oauth2.scopes ?? [])
    .filter((scope) => scope.includes('/gmail.'))
    .every((scope) => grantedScopes.includes(scope));
  if (token && grantedScopes.length > 0 && !isGmailAllowed) {
    await discardToken(token);
    throw new Error(
      "Google didn't give Quick Mail all the access it needs. Sign in again and tick every box for Gmail.",
    );
  }
}

export async function signOut(): Promise<void> {
  await accountItem.setValue(null);
  await signInErrorItem.setValue(null);
  await browser.identity.clearAllCachedAuthTokens();
}

export function describeSignInError(error: unknown): string {
  const message = messageOf(error);
  if (/did not approve|cancel/i.test(message)) return 'Sign-in was cancelled.';
  if (!navigator.onLine || /connection failed|offline/i.test(message)) {
    return "You're offline. Connect to the internet and try again.";
  }
  return message;
}
