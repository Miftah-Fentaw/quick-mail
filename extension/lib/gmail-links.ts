import { decodeUri } from './decode-uri';
import { isDraft } from './email';
import type { EmailSummary } from './types';

/** Gmail's "All mail" leaves out spam and trash, so links into it miss them. */
function folderOf(email: EmailSummary): string {
  if (email.labelIds.includes('SPAM')) return 'spam';
  if (email.labelIds.includes('TRASH')) return 'trash';
  return isDraft(email) ? 'drafts' : 'all';
}

/**
 * Writing and replying happens in Gmail, and these are the links that take the
 * user there. Gmail has no URL for "reply to this", so that opens the
 * conversation itself.
 */
export function createGmailLinks(email: string) {
  // Picks the right account when several are signed in to Gmail.
  const base = `https://mail.google.com/mail/u/?authuser=${encodeURIComponent(email)}`;
  const compose = `${base}&view=cm&fs=1`;
  return {
    home: base,
    account: `https://myaccount.google.com/?authuser=${encodeURIComponent(email)}`,
    compose,
    /** For a "mailto:" link inside an email. */
    composeTo: (mailto: string) => {
      const { pathname, searchParams } = new URL(mailto);
      const fields = new URLSearchParams({
        to: decodeUri(pathname),
        su: searchParams.get('subject') ?? '',
        cc: searchParams.get('cc') ?? '',
        body: searchParams.get('body') ?? '',
      });
      return `${compose}&${fields}`;
    },
    thread: (email: EmailSummary) =>
      `${base}#${folderOf(email)}/${email.threadId}`,
    search: (query: string) =>
      query ? `${base}#search/${encodeURIComponent(query)}` : `${base}#all`,
  };
}
