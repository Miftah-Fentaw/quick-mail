/** Gmail search operators offered while typing in the search box. */
export const SEARCH_OPERATORS: { token: string; hint: string }[] = [
  { token: 'from:', hint: 'Sender' },
  { token: 'to:', hint: 'Recipient' },
  { token: 'subject:', hint: 'Words in the subject' },
  { token: 'has:attachment', hint: 'With an attachment' },
  { token: 'filename:', hint: 'Attachment name or type' },
  { token: 'is:unread', hint: 'Not read yet' },
  { token: 'is:read', hint: 'Already read' },
  { token: 'is:starred', hint: 'Starred' },
  { token: 'is:important', hint: 'Marked important' },
  { token: 'in:inbox', hint: 'In the inbox' },
  { token: 'in:sent', hint: 'Sent by you' },
  { token: 'in:anywhere', hint: 'Including spam and trash' },
  { token: 'label:', hint: 'One of your labels' },
  { token: 'category:primary', hint: 'Primary' },
  { token: 'category:social', hint: 'Social' },
  { token: 'category:promotions', hint: 'Promotions' },
  { token: 'category:updates', hint: 'Updates' },
  { token: 'category:forums', hint: 'Forums' },
  { token: 'newer_than:7d', hint: 'Past 7 days' },
  { token: 'older_than:1y', hint: 'Over a year old' },
  { token: 'after:', hint: 'After a date, 2026/01/31' },
  { token: 'before:', hint: 'Before a date, 2026/01/31' },
  { token: 'larger:5M', hint: 'Over 5 MB' },
];

const MAX_SUGGESTIONS = 6;

/** Splits off the word being typed, keeping a leading minus with the rest. */
function splitLastWord(text: string): [before: string, word: string] {
  const start = text.search(/[^\s({-]*$/);
  return [text.slice(0, start), text.slice(start)];
}

export function suggestOperators(text: string) {
  const [, word] = splitLastWord(text);
  if (!word) return [];
  return SEARCH_OPERATORS.filter(
    ({ token }) => token.startsWith(word.toLowerCase()) && token !== word,
  ).slice(0, MAX_SUGGESTIONS);
}

export function completeOperator(text: string, token: string): string {
  const [before] = splitLastWord(text);
  // Operators ending in ":" still need a value typed straight after them.
  return before + token + (token.endsWith(':') ? '' : ' ');
}
