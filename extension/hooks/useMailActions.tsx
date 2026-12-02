import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { changeLabels } from '@/lib/gmail';
import {
  describeDone,
  LABEL_CHANGES,
  undoRequests,
  type MailAction,
} from '@/lib/mail-actions';
import { changeCachedMail } from '@/lib/mail-cache';
import { GmailError, type EmailSummary, type GmailErrorKind } from '@/lib/types';

/** Gmail's search needs a moment to notice a change. */
const REFRESH_DELAY = 3000;
const NOTICE_DURATION = 6000;

const FAILED: Record<GmailErrorKind, string> = {
  offline: "You're offline, so nothing was changed.",
  auth: 'Sign in again to change email.',
  busy: 'Gmail is busy. Try again in a minute.',
  unknown: "That didn't work. Try again.",
};

export interface MailNotice {
  text: string;
  undo?: () => void;
  needsSignIn?: boolean;
}

interface MailActionsState {
  act: (action: MailAction, emails: EmailSummary[]) => void;
  /** For opening an email. That is too ordinary to show a notice for. */
  markRead: (email: EmailSummary) => void;
  /** What just happened, shown for a few seconds. */
  notice: MailNotice | null;
  dismissNotice: () => void;
}

const MailActionsContext = createContext<MailActionsState | null>(null);

export function MailActionsProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<MailNotice | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTICE_DURATION);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => () => clearTimeout(refreshTimer.current), []);

  /** Stops a refresh that started earlier from bringing back the old state. */
  const stopRefreshing = async () => {
    await queryClient.cancelQueries({
      queryKey: ['mail', 'list'],
      // A list that is still loading for the first time has no old state.
      predicate: (query) => query.state.data !== undefined,
    });
    await queryClient.cancelQueries({ queryKey: ['mail', 'unread-count'] });
  };

  const refreshSoon = () => {
    // Other tabs load again when they are opened.
    void queryClient.invalidateQueries({
      queryKey: ['mail', 'list'],
      refetchType: 'none',
    });
    clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => {
      void queryClient.invalidateQueries({ queryKey: ['mail', 'list'] });
      void queryClient.invalidateQueries({ queryKey: ['mail', 'unread-count'] });
    }, REFRESH_DELAY);
  };

  const showFailure = (error: unknown) => {
    const kind = error instanceof GmailError ? error.kind : 'unknown';
    setNotice({ text: FAILED[kind], needsSignIn: kind === 'auth' });
  };

  const act = async (action: MailAction, emails: EmailSummary[]) => {
    if (emails.length === 0) return;
    const change = LABEL_CHANGES[action];
    await stopRefreshing();
    const restore = changeCachedMail(queryClient, emails, change);
    const sent = changeLabels([{ ids: emails.map(({ id }) => id), ...change }]);

    const undo = async () => {
      setNotice(null);
      await stopRefreshing();
      restore();
      try {
        await sent;
        await changeLabels(undoRequests(emails, change));
      } catch (error) {
        showFailure(error);
      } finally {
        refreshSoon();
      }
    };
    setNotice({
      text: describeDone(action, emails.length),
      undo: () => void undo(),
    });

    try {
      await sent;
    } catch (error) {
      restore();
      showFailure(error);
    } finally {
      refreshSoon();
    }
  };

  const markRead = async (email: EmailSummary) => {
    await stopRefreshing();
    const restore = changeCachedMail(queryClient, [email], LABEL_CHANGES.read);
    try {
      await changeLabels([{ ids: [email.id], ...LABEL_CHANGES.read }]);
    } catch {
      restore();
    } finally {
      refreshSoon();
    }
  };

  return (
    <MailActionsContext
      value={{
        act: (action, emails) => void act(action, emails),
        markRead: (email) => void markRead(email),
        notice,
        dismissNotice: () => setNotice(null),
      }}
    >
      {children}
    </MailActionsContext>
  );
}

export function useMailActions(): MailActionsState {
  const state = useContext(MailActionsContext);
  if (!state) throw new Error('useMailActions needs a MailActionsProvider');
  return state;
}
