/**
 * Turns the current tab, search text and filters into a Gmail search query.
 * Gmail does the actual filtering, so anything it supports works here.
 */

export type Tab =
  | 'all'
  | 'unread'
  | 'inbox'
  | 'starred'
  | 'sent'
  | 'drafts'
  | 'spam';
export type ReadState = 'any' | 'unread' | 'read';
export type DateRange = 'any' | 'today' | 'week' | 'month' | 'year' | 'custom';
export type AttachmentKind =
  | 'any'
  | 'has'
  | 'pdf'
  | 'image'
  | 'document'
  | 'spreadsheet'
  | 'presentation';
export type MinSize = 'any' | '1M' | '5M' | '10M';
export type Category =
  | 'any'
  | 'primary'
  | 'social'
  | 'promotions'
  | 'updates'
  | 'forums';

export interface Filters {
  /** Comma-separated people, matched as "any of". */
  from: string;
  to: string;
  subject: string;
  words: string;
  exclude: string;
  read: ReadState;
  starred: boolean;
  important: boolean;
  attachment: AttachmentKind;
  date: DateRange;
  /** Local dates as YYYY-MM-DD, both inclusive. Used when date is "custom". */
  after: string;
  before: string;
  minSize: MinSize;
  category: Category;
  label: string;
}

export interface MailView {
  tab: Tab;
  search: string;
  filters: Filters;
}

export const EMPTY_FILTERS: Filters = {
  from: '',
  to: '',
  subject: '',
  words: '',
  exclude: '',
  read: 'any',
  starred: false,
  important: false,
  attachment: 'any',
  date: 'any',
  after: '',
  before: '',
  minSize: 'any',
  category: 'any',
  label: '',
};

export const TABS: { id: Tab; label: string }[] = [
  { id: 'all', label: 'All mail' },
  { id: 'unread', label: 'Unread' },
  { id: 'inbox', label: 'Inbox' },
  { id: 'starred', label: 'Starred' },
  { id: 'sent', label: 'Sent' },
  { id: 'drafts', label: 'Drafts' },
  { id: 'spam', label: 'Spam' },
];

/** Always first, in this order. The user can rearrange the others. */
export const PINNED_TABS: Tab[] = ['all', 'unread'];

type Options<T extends string> = { value: T; label: string }[];

export const READ_OPTIONS: Options<ReadState> = [
  { value: 'any', label: 'Any' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
];

export const DATE_OPTIONS: Options<DateRange> = [
  { value: 'any', label: 'Any time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'Past week' },
  { value: 'month', label: 'Past month' },
  { value: 'year', label: 'Past year' },
  { value: 'custom', label: 'Custom range' },
];

export const ATTACHMENT_OPTIONS: Options<AttachmentKind> = [
  { value: 'any', label: 'With or without' },
  { value: 'has', label: 'Any attachment' },
  { value: 'pdf', label: 'PDF' },
  { value: 'image', label: 'Image' },
  { value: 'document', label: 'Document' },
  { value: 'spreadsheet', label: 'Spreadsheet' },
  { value: 'presentation', label: 'Presentation' },
];

export const SIZE_OPTIONS: Options<MinSize> = [
  { value: 'any', label: 'Any size' },
  { value: '1M', label: 'Over 1 MB' },
  { value: '5M', label: 'Over 5 MB' },
  { value: '10M', label: 'Over 10 MB' },
];

export const CATEGORY_OPTIONS: Options<Category> = [
  { value: 'any', label: 'Any category' },
  { value: 'primary', label: 'Primary' },
  { value: 'social', label: 'Social' },
  { value: 'promotions', label: 'Promotions' },
  { value: 'updates', label: 'Updates' },
  { value: 'forums', label: 'Forums' },
];

const ATTACHMENT_QUERY: Record<AttachmentKind, string> = {
  any: '',
  has: 'has:attachment',
  pdf: 'filename:pdf',
  image: 'filename:(jpg OR jpeg OR png OR gif OR webp OR heic)',
  document: 'filename:(doc OR docx OR odt OR txt)',
  spreadsheet: 'filename:(xls OR xlsx OR csv OR ods)',
  presentation: 'filename:(ppt OR pptx OR key OR odp)',
};

const DATE_QUERY: Record<'week' | 'month' | 'year', string> = {
  week: 'newer_than:7d',
  month: 'newer_than:1m',
  year: 'newer_than:1y',
};

/** Characters that would break out of a generated group. */
const stripSyntax = (text: string) =>
  text.replace(/["(){}]/g, ' ').replace(/\s+/g, ' ').trim();

const quoteIfNeeded = (text: string) =>
  /\s/.test(text) ? `"${text}"` : text;

/** Keeps a user-written OR from swallowing the terms next to it. */
const groupIfNeeded = (text: string) =>
  /\sOR\s/.test(text) ? `(${text})` : text;

function anyOf(operator: string, commaSeparated: string): string {
  const terms = commaSeparated
    .split(',')
    .map(stripSyntax)
    .filter(Boolean)
    .map(quoteIfNeeded);
  if (terms.length === 0) return '';
  return terms.length === 1
    ? `${operator}:${terms[0]}`
    : `${operator}:(${terms.join(' OR ')})`;
}

function noneOf(text: string): string {
  const terms = text.match(/"[^"]+"|[^\s,"]+/g) ?? [];
  return terms
    .map((term) => stripSyntax(term).replace(/^-+/, ''))
    .filter(Boolean)
    .map((term) => `-${quoteIfNeeded(term)}`)
    .join(' ');
}

/**
 * Gmail reads plain dates as midnight Pacific time, so dates are sent as epoch
 * seconds to mean midnight where the user is.
 */
function localMidnight(isoDate: string, addDays = 0): number | null {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day + addDays).getTime() / 1000;
}

function dateQuery({ date, after, before }: Filters): string {
  if (date === 'any') return '';
  if (date === 'today') {
    return `after:${new Date().setHours(0, 0, 0, 0) / 1000}`;
  }
  if (date !== 'custom') return DATE_QUERY[date];

  const start = localMidnight(after);
  // "before" is exclusive in Gmail, so move it to the end of the chosen day.
  const end = localMidnight(before, 1);
  return [start && `after:${start}`, end && `before:${end}`]
    .filter(Boolean)
    .join(' ');
}

/** Gmail writes "Work/Client A" as "work-client-a" in searches. */
const labelQuery = (label: string) =>
  label ? `label:${label.toLowerCase().replace(/[\s/&()"{}]/g, '-')}` : '';

/** Drops filters the tab already decides, such as read state on Unread. */
export function effectiveFilters({ tab, filters }: MailView): Filters {
  return {
    ...filters,
    read: tab === 'unread' ? 'any' : filters.read,
    starred: tab === 'starred' ? false : filters.starred,
  };
}

function tabQuery({ tab, search }: MailView): string {
  // Typing "in:sent" should search Sent, not "Inbox and Sent".
  const isPlaceTyped = /(^|[\s({-])in:/i.test(search);
  const place = (name: string) => (isPlaceTyped ? '' : `in:${name}`);
  switch (tab) {
    case 'all':
      return '';
    case 'unread':
      return `${place('inbox')} is:unread`;
    case 'starred':
      return 'is:starred';
    case 'inbox':
    case 'sent':
    case 'drafts':
    case 'spam':
      return place(tab);
  }
}

export function buildQuery(view: MailView): string {
  const f = effectiveFilters(view);
  const subject = stripSyntax(f.subject);

  return [
    tabQuery(view),
    groupIfNeeded(view.search.trim()),
    anyOf('from', f.from),
    anyOf('to', f.to),
    subject && `subject:(${subject})`,
    groupIfNeeded(f.words.trim()),
    noneOf(f.exclude),
    f.read !== 'any' && `is:${f.read}`,
    f.starred && 'is:starred',
    f.important && 'is:important',
    ATTACHMENT_QUERY[f.attachment],
    dateQuery(f),
    f.minSize !== 'any' && `larger:${f.minSize}`,
    f.category !== 'any' && `category:${f.category}`,
    labelQuery(f.label),
  ]
    .filter(Boolean)
    .join(' ')
    .trim();
}

export interface ActiveFilter {
  id: string;
  label: string;
  /** Merge into the filters to remove this one. */
  reset: Partial<Filters>;
}

const labelOf = <T extends string>(options: Options<T>, value: T) =>
  options.find((option) => option.value === value)?.label ?? value;

function customRangeLabel({ after, before }: Filters): string {
  if (after && before) return `${after} to ${before}`;
  return after ? `From ${after}` : `Until ${before}`;
}

/** The filters in effect, described for the removable chips. */
export function activeFilters(view: MailView): ActiveFilter[] {
  const f = effectiveFilters(view);
  const active: ActiveFilter[] = [];
  const add = (
    isActive: unknown,
    id: string,
    label: string,
    reset: Partial<Filters>,
  ) => {
    if (isActive) active.push({ id, label, reset });
  };

  add(f.from.trim(), 'from', `From: ${f.from.trim()}`, { from: '' });
  add(f.to.trim(), 'to', `To: ${f.to.trim()}`, { to: '' });
  add(f.subject.trim(), 'subject', `Subject: ${f.subject.trim()}`, {
    subject: '',
  });
  add(f.words.trim(), 'words', `Has: ${f.words.trim()}`, { words: '' });
  add(f.exclude.trim(), 'exclude', `Without: ${f.exclude.trim()}`, {
    exclude: '',
  });
  add(f.read !== 'any', 'read', labelOf(READ_OPTIONS, f.read), { read: 'any' });
  add(f.starred, 'starred', 'Starred', { starred: false });
  add(f.important, 'important', 'Important', { important: false });
  add(
    f.attachment !== 'any',
    'attachment',
    labelOf(ATTACHMENT_OPTIONS, f.attachment),
    { attachment: 'any' },
  );
  add(
    f.date === 'custom' ? f.after || f.before : f.date !== 'any',
    'date',
    f.date === 'custom' ? customRangeLabel(f) : labelOf(DATE_OPTIONS, f.date),
    { date: 'any', after: '', before: '' },
  );
  add(f.minSize !== 'any', 'size', labelOf(SIZE_OPTIONS, f.minSize), {
    minSize: 'any',
  });
  add(f.category !== 'any', 'category', labelOf(CATEGORY_OPTIONS, f.category), {
    category: 'any',
  });
  add(f.label, 'label', `Label: ${f.label}`, { label: '' });

  return active;
}
