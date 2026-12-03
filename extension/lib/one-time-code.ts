/** Finds the code in an email that asks you to type one in to sign in. */
import { decodeEntities } from './gmail-parse';
import type { EmailDetail } from './types';

/** Only used for codes like these, so the code can be anywhere in the sentence. */
const CLEAR_CUE =
  /\b(?:verif\w+|one[\s-]?time|single[\s-]?use|security|log[\s-]?in|sign[\s-]?(?:in|up)|auth\w*|confirm\w*|access|activation|temporary|two[\s-]?(?:factor|step)|[2m]fa)\s+(?:\w+\s+)?(?:(?:pass)?code|pin)\b|\bone[\s-]?time\s+password\b|\botp\b|\bpasscode\b/i;

/** Could also be about something else, so the code has to be right beside it. */
const VAGUE_CUE =
  /\byour\s+(?:[^\s.!?]+\s+){0,4}code\b|\b(?:enter(?:ing)?|us(?:e|ing)|type|copy|paste)\s+(?:[^\s.!?]+\s+){0,3}code\b|\b(?:code|pin)\s*(?:is\b|:|below\b)|\bcode\s+(?:\w+\s+){0,2}(?:expires?|valid)\b/i;

/** Other things that are called a code. */
const OTHER_CODE =
  /\b(?:promo\w*|discount|coupon|voucher|gift|referral|invite|zip|postal|area|country|tracking|booking|source|error|exit|status|qr|sort|product)\s+(?:\w+\s+)?codes?\b|\d\s?% off\b|\bat checkout\b/i;

/**
 * 123456, 123 456, 123-456, XK4-9TR or F7K2N. Not a part of something longer,
 * such as a phone number, a date, a price or an address.
 */
const CANDIDATE =
  /(?<![\p{L}\p{N}#$€£=/_@]|\d[ .,:-])(?:\d{3}[ -]\d{3}|(?=[A-Z-]*\d)(?=[\d-]*[A-Z])[A-Z\d]{3,4}-[A-Z\d]{3,4}|\d{4,8}|(?=[A-Za-z]*\d)(?=\d*[A-Za-z])[A-Za-z\d]{5,10})(?![\p{L}\p{N}_@]|[ .,:/-]\d|-\p{L})/gu;

/** A year, or a word with a number behind it, such as SAVE20. */
const NOT_RANDOM = /^(?:(?:19|20)\d\d|[A-Za-z]{4,}\d{1,4})$/;

/** "Your code is 123456" and "123456 is your code". */
const LEADS_TO_CODE = /(?:\b(?:code|pin|otp|password|is)|[:–—-])[\s"'“(*]*$/i;
const FOLLOWS_CODE = /^[\s"'”)*]*(?:is|[:–—-])?\s*(?:your|the)\b/i;

/** Nothing else on the line, apart from a prefix such as Google's "G-". */
const ONLY_PREFIX = /^[^\p{L}\p{N}]*(?:[A-Z]{1,3}-)?$/u;
const NO_WORDS = /^[^\p{L}\p{N}]*$/u;

/** How far a code on its own line can be from the words about it. */
const LINES_BEFORE = 3;
const LINES_AFTER = 2;

/** The tags that start a new line. */
const BLOCKS =
  /<\/?(?:address|article|aside|blockquote|br|center|dd|div|dl|dt|footer|h[1-6]|header|hr|li|main|ol|p|pre|section|table|tr|ul)\b[^>]*>/gi;

/**
 * Only to look through, never to show. Not done with the DOM, because the
 * background worker has none.
 */
function textFromHtml(html: string): string {
  const text = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(style|script|noscript|template|title)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/\s+/g, ' ')
    // Otherwise "Your code is" and the code in the next row become one word.
    .replace(BLOCKS, '\n')
    .replace(/<\/t[dh]\s*>/gi, ' ')
    .replace(/<[^>]*>/g, '');
  // What is left are signs such as "&copy;", which are never in a code.
  return decodeEntities(text).replace(/&[a-z]\w*;/gi, ' ');
}

/** One sentence each, because plain text can have several on a line. */
function toLines(text: string): string[] {
  return (
    text
      // Invisible, but they would separate a code from the space around it.
      .replace(/[\u00ad\u034f\u200b-\u200f\u2060\ufeff]/g, '')
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/[^\S\n]+/g, ' ')
      // Some emails give every digit its own box.
      .replace(/(?<!\S)\d(?:\s+\d){3,7}(?!\S)/g, (digits) =>
        digits.replace(/\s/g, ''),
      )
      .split(/\n|(?<=[.!?]) /)
      .map((line) => line.trim())
      .filter(Boolean)
  );
}

const isCue = (line: string) =>
  (CLEAR_CUE.test(line) || VAGUE_CUE.test(line)) && !OTHER_CODE.test(line);

/** How sure it is that this is the code. Zero when it is not one. */
function rate(
  lines: string[],
  index: number,
  before: string,
  after: string,
  subject: string,
): number {
  const line = lines[index]!;
  if (OTHER_CODE.test(line)) return 0;

  if (isCue(line)) {
    if (LEADS_TO_CODE.test(before) || FOLLOWS_CODE.test(after)) return 3;
    return CLEAR_CUE.test(line) ? 2 : 0;
  }

  if (!ONLY_PREFIX.test(before) || !NO_WORDS.test(after)) return 0;
  const nearby = lines.slice(
    Math.max(0, index - LINES_BEFORE),
    index + LINES_AFTER + 1,
  );
  if (nearby.some(isCue)) return 3;
  return isCue(subject) ? 1 : 0;
}

/** Null when there is none, or when several are just as likely. */
export function findOneTimeCode(email: EmailDetail): string | null {
  const { subject, bodyHtml, bodyText, snippet } = email;
  const body = bodyHtml ? textFromHtml(bodyHtml) : (bodyText ?? snippet);
  const lines = toLines(`${subject}\n${body}`);

  let best = 0;
  let codes = new Set<string>();
  lines.forEach((line, index) => {
    for (const match of line.matchAll(CANDIDATE)) {
      const [found] = match;
      if (NOT_RANDOM.test(found)) continue;
      const before = line.slice(0, match.index);
      const after = line.slice(match.index + found.length);
      const rating = rate(lines, index, before, after, subject);
      if (rating === 0 || rating < best) continue;
      if (rating > best) codes = new Set();
      best = rating;
      // The gap in "123 456" is only there to make it easier to read.
      codes.add(/[A-Z]/i.test(found) ? found : found.replace(/\D/g, ''));
    }
  });
  return codes.size === 1 ? [...codes][0]! : null;
}
