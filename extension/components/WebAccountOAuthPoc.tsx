import { Copy, KeyRound, RotateCw } from 'lucide-react';
import { useState } from 'react';
import { browser } from 'wxt/browser';

import {
  WEB_ACCOUNT_POC_MESSAGE,
  type WebAccountPocPrompt,
  type WebAccountPocResponse,
} from '@/lib/auth';

const redirectUri = browser.identity.getRedirectURL('oauth-poc');

export function WebAccountOAuthPoc() {
  const [clientId, setClientId] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [result, setResult] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const run = async (prompt: WebAccountPocPrompt) => {
    setIsBusy(true);
    setResult('Opening Google…');
    try {
      const response = (await browser.runtime.sendMessage({
        type: WEB_ACCOUNT_POC_MESSAGE,
        clientId,
        prompt,
        ...(prompt === 'none' && { loginHint: accountEmail }),
      })) as WebAccountPocResponse;

      if (!response.ok) {
        setResult(response.error);
        return;
      }
      setAccountEmail(response.email);
      setResult(
        `Authorized ${response.email}. Token expires in about ${Math.round(response.expiresIn / 60)} minutes; it was used only to check this account and was not saved.`,
      );
    } catch (error) {
      setResult(error instanceof Error ? error.message : 'Sign-in failed.');
    } finally {
      setIsBusy(false);
    }
  };

  const copyRedirect = async () => {
    try {
      await navigator.clipboard.writeText(redirectUri);
      setResult('Redirect address copied.');
    } catch {
      setResult('Could not copy the redirect address.');
    }
  };

  return (
    <section className="card space-y-3 p-4">
      <div className="flex items-center gap-2">
        <KeyRound size={16} aria-hidden className="text-accent" />
        <h2 className="font-semibold">Account chooser proof of concept</h2>
      </div>
      <p className="text-xs leading-relaxed text-muted">
        Temporary experiment. It asks Google to choose an account, checks its
        Gmail address, and then discards the token. Quick Mail does not save the
        account or token; Google may remember the authorization.
      </p>
      <label className="block text-xs font-medium" htmlFor="web-oauth-client-id">
        Web application client ID
      </label>
      <input
        id="web-oauth-client-id"
        value={clientId}
        onChange={(event) => setClientId(event.target.value)}
        autoComplete="off"
        spellCheck={false}
        placeholder="…apps.googleusercontent.com"
        className="min-h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm outline-none focus-visible:border-accent"
      />
      <div className="flex items-start gap-2 text-xs text-muted">
        <code className="min-w-0 flex-1 break-all">{redirectUri}</code>
        <button
          type="button"
          onClick={() => void copyRedirect()}
          className="shrink-0 rounded-full p-1.5 hover:bg-card-hover"
          aria-label="Copy redirect address"
          title="Copy redirect address"
        >
          <Copy size={14} aria-hidden />
        </button>
      </div>
      <p className="text-xs text-muted">
        The redirect address must already be registered on that Google OAuth
        client. This experiment does not change the client or requested scopes.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => void run('select_account')}
          disabled={isBusy || !clientId.trim()}
          className="min-h-9 flex-1 rounded-full bg-tint px-3 text-xs font-semibold text-on-tint hover:brightness-108 disabled:opacity-50"
        >
          Choose account
        </button>
        <button
          type="button"
          onClick={() => void run('none')}
          disabled={isBusy || !clientId.trim() || !accountEmail}
          className="flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold hover:bg-card-hover disabled:opacity-50"
        >
          <RotateCw size={13} aria-hidden />
          Silent renew
        </button>
      </div>
      <p role="status" aria-live="polite" className="min-h-4 text-xs text-muted">
        {isBusy ? 'Waiting for Google…' : result}
      </p>
    </section>
  );
}
