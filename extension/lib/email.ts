import type { EmailSummary } from './types';

export const isDraft = ({ labelIds }: EmailSummary) =>
  labelIds.includes('DRAFT');

/**
 * Written by the user, so what matters is who it is for. Email they sent to
 * themselves is in the inbox too, and counts as received.
 */
export const isOutgoing = (email: EmailSummary) =>
  isDraft(email) ||
  (email.labelIds.includes('SENT') && !email.labelIds.includes('INBOX'));

/** The emails around this one, which may have left the list by being read. */
export function neighboursOf(
  email: EmailSummary,
  emails: EmailSummary[],
): { newer?: EmailSummary; older?: EmailSummary } {
  const index = emails.findIndex(({ id }) => id === email.id);
  if (index !== -1) return { newer: emails[index - 1], older: emails[index + 1] };

  const olderIndex = emails.findIndex(({ date }) => date < email.date);
  return olderIndex === -1
    ? { newer: emails.at(-1) }
    : { newer: emails[olderIndex - 1], older: emails[olderIndex] };
}
