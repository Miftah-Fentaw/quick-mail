const timeOnly = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
});
const monthDay = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
});
const monthDayYear = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const full = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

/** Whole days between two moments by calendar date, not by 24-hour blocks. */
function daysAgo(timestamp: number): number {
  const midnight = (time: number) => new Date(time).setHours(0, 0, 0, 0);
  return Math.round((midnight(Date.now()) - midnight(timestamp)) / 86_400_000);
}

/** Short time for a list row. Under a date heading, the time is enough. */
export function formatListTime(timestamp: number, hasHeading: boolean): string {
  const days = daysAgo(timestamp);
  if (days <= 0 || (days === 1 && hasHeading)) return timeOnly.format(timestamp);
  if (days === 1) return 'Yesterday';
  const sameYear =
    new Date(timestamp).getFullYear() === new Date().getFullYear();
  return (sameYear ? monthDay : monthDayYear).format(timestamp);
}

export const formatFullDate = (timestamp: number) => full.format(timestamp);

/** Heading that a list row is grouped under. */
export function dateGroup(timestamp: number): string {
  const days = daysAgo(timestamp);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return 'Past week';
  if (days < 30) return 'Past month';
  return 'Older';
}

export function formatSize(bytes: number): string {
  if (bytes < 1_000_000) return `${Math.max(1, Math.round(bytes / 1000))} KB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
