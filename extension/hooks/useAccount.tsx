import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { browser } from 'wxt/browser';

import {
  accountItem,
  signInErrorItem,
  SIGN_IN_MESSAGE,
  signOut as clearSignIn,
} from '@/lib/auth';
import { persister, queryClient } from '@/lib/query-client';
import type { Account } from '@/lib/types';

interface AccountState {
  /** Undefined until storage has been read, null when signed out. */
  account: Account | null | undefined;
  signInError: string | null;
  isSigningIn: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AccountContext = createContext<AccountState | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>();
  const [signInError, setSignInError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    void signInErrorItem.getValue().then(setSignInError);
    void accountItem.getValue().then(setAccount);
    const unwatch = [
      accountItem.watch(setAccount),
      signInErrorItem.watch(setSignInError),
    ];
    return () => unwatch.forEach((stop) => stop());
  }, []);

  const signIn = async () => {
    setIsSigningIn(true);
    try {
      await browser.runtime.sendMessage(SIGN_IN_MESSAGE);
      // Reload whatever failed while the session was expired.
      await queryClient.invalidateQueries();
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOut = async () => {
    await clearSignIn();
    // Leave no email from this account behind.
    queryClient.clear();
    await persister.removeClient();
  };

  return (
    <AccountContext
      value={{ account, signInError, isSigningIn, signIn, signOut }}
    >
      {children}
    </AccountContext>
  );
}

export function useAccount(): AccountState {
  const state = useContext(AccountContext);
  if (!state) throw new Error('useAccount needs an AccountProvider');
  return state;
}
