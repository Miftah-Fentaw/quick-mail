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

export const WEB_ACCOUNT_POC_MESSAGE = 'web-account-oauth-poc';

export type WebAccountPocPrompt = 'select_account' | 'none';

export interface WebAccountPocRequest {
  type: typeof WEB_ACCOUNT_POC_MESSAGE;
  clientId: string;
  prompt: WebAccountPocPrompt;
  loginHint?: string;
}

export type WebAccountPocResponse =
  | { ok: true; email: string; expiresIn: number; redirectUri: string }
  | { ok: false; error: string; redirectUri: string };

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
  if (!browser.runtime.getManifest().oauth2) {
    throw new Error(
      'This build has no Google client ID. Add it to .env.local and rebuild.',
    );
  }
  const { token, grantedScopes = [] } = await browser.identity.getAuthToken({
    interactive: true,
  });
  // Google lets people continue without ticking the box for Gmail. Every
  // request would then fail, and look as if the session had expired.
  const isGmailAllowed = grantedScopes.some((scope) => scope.includes('/gmail.'));
  if (token && grantedScopes.length > 0 && !isGmailAllowed) {
    await discardToken(token);
    throw new Error(
      "Google didn't give Quick Mail access to Gmail. Sign in again and tick the box for Gmail.",
    );
  }
}

/** Temporary account chooser experiment. The returned token is never stored. */
export async function authorizeWebAccountPoc(
  clientId: string,
  prompt: WebAccountPocPrompt,
  loginHint?: string,
): Promise<{ token: string; expiresIn: number }> {
  const scopes = browser.runtime.getManifest().oauth2?.scopes ?? [];
  if (scopes.length === 0) {
    throw new Error('This build has no Google OAuth scopes configured.');
  }

  const redirectUri = browser.identity.getRedirectURL('oauth-poc');
  const state = crypto.randomUUID();
  const authorizeUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authorizeUrl.search = new URLSearchParams({
    client_id: clientId.trim(),
    redirect_uri: redirectUri,
    response_type: 'token',
    scope: scopes.join(' '),
    prompt,
    state,
    ...(prompt === 'none' && loginHint ? { login_hint: loginHint } : {}),
  }).toString();

  const result = await browser.identity.launchWebAuthFlow({
    url: authorizeUrl.href,
    interactive: prompt !== 'none',
    ...(prompt === 'none' && {
      abortOnLoadForNonInteractive: false,
      timeoutMsForNonInteractive: 10_000,
    }),
  });
  if (!result) throw new Error('Google sign-in was cancelled.');

  const callback = new URL(result);
  const expected = new URL(redirectUri);
  if (
    callback.origin !== expected.origin ||
    callback.pathname !== expected.pathname
  ) {
    throw new Error('Google returned an unexpected sign-in address.');
  }

  const response = new URLSearchParams(callback.hash.slice(1));
  const error = response.get('error') ?? callback.searchParams.get('error');
  if (error) {
    throw new Error(
      response.get('error_description') ??
        callback.searchParams.get('error_description') ??
        error,
    );
  }
  if (response.get('state') !== state) {
    throw new Error('Google sign-in did not match this request.');
  }

  const token = response.get('access_token');
  const expiresIn = Number(response.get('expires_in'));
  if (!token || !Number.isFinite(expiresIn) || expiresIn <= 0) {
    throw new Error('Google did not return a usable access token.');
  }
  return { token, expiresIn };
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
