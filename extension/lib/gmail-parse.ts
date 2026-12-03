/** Turns Gmail API messages into what the popup shows. */
import { decodeUri } from './decode-uri';
import type {
  Attachment,
  EmailDetail,
  EmailSummary,
  InlineImage,
  Person,
} from './types';

interface Header {
  name: string;
  value: string;
}

export interface MessagePart {
  partId?: string;
  mimeType?: string;
  filename?: string;
  headers?: Header[];
  body?: { size?: number; data?: string; attachmentId?: string };
  parts?: MessagePart[];
}

export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds?: string[];
  snippet?: string;
  internalDate?: string;
  payload?: MessagePart;
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

// Not done with the DOM, because the background worker has none.
export function decodeEntities(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (!code.startsWith('#')) return ENTITIES[code.toLowerCase()] ?? match;
    const point = /^#x/i.test(code)
      ? parseInt(code.slice(2), 16)
      : parseInt(code.slice(1), 10);
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : match;
  });
}

/** Newsletters pad their preview text with runs of invisible characters. */
const cleanSnippet = (snippet: string) =>
  decodeEntities(snippet)
    .replace(/[\s\u00ad\u034f\u200b\u200c\u2007\ufeff]{2,}/g, ' ')
    .trim();

function header(part: MessagePart | undefined, name: string): string {
  const found = part?.headers?.find(
    (candidate) => candidate.name.toLowerCase() === name,
  );
  return found?.value ?? '';
}

/** Parses a From or To header, such as `"Okafor, Ada" <ada@x.com>, b@y.com`. */
export function parseAddresses(value: string): Person[] {
  // Split on commas that are outside quotes and angle brackets.
  const entries = value.match(/(?:"(?:\\.|[^"\\])*"|<[^>]*>|[^,"<]|["<])+/g);
  return (entries ?? []).flatMap((entry) => {
    const [, rawName = '', address] = /^(.*)<([^>]*)>\s*$/s.exec(entry) ?? [];
    const email = (address ?? entry).trim();
    if (!email) return [];
    const name = rawName
      .trim()
      .replace(/^"(.*)"$/s, '$1')
      .replace(/\\(.)/g, '$1')
      .trim();
    return [{ name: name || email, email }];
  });
}

export function toSummary(message: GmailMessage): EmailSummary {
  const { id, threadId, labelIds = [], snippet = '', payload } = message;
  const [from] = parseAddresses(header(payload, 'from'));
  return {
    id,
    threadId,
    from: from ?? { name: 'Unknown sender', email: '' },
    to: parseAddresses(header(payload, 'to')),
    subject: header(payload, 'subject').trim() || '(no subject)',
    snippet: cleanSnippet(snippet),
    date: Number(message.internalDate ?? 0),
    unread: labelIds.includes('UNREAD'),
    starred: labelIds.includes('STARRED'),
    important: labelIds.includes('IMPORTANT'),
    // The list only loads headers. "Mixed" is how email carries attachments.
    hasAttachment: /^multipart\/mixed/i.test(header(payload, 'content-type')),
    labelIds,
  };
}

function decodeBody(part: MessagePart): string {
  const base64 = (part.body?.data ?? '').replace(/-/g, '+').replace(/_/g, '/');
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    const charset = /charset="?([^\s";]+)/i.exec(header(part, 'content-type'));
    try {
      return new TextDecoder(charset?.[1]).decode(bytes);
    } catch {
      return new TextDecoder().decode(bytes);
    }
  }
}

const flatten = (part: MessagePart): MessagePart[] => [
  part,
  ...(part.parts ?? []).flatMap(flatten),
];

/** The parts that make up the text itself, in order. */
function textParts(part: MessagePart): MessagePart[] {
  const { mimeType = '', parts = [] } = part;
  // Another email inside this one is an attachment, such as a bounced message.
  if (part.filename || mimeType === 'message/rfc822') return [];
  if (parts.length === 0) {
    const isText = ['text/html', 'text/plain'].includes(mimeType);
    return isText && part.body?.data ? [part] : [];
  }
  const versions = parts.map(textParts);
  if (mimeType !== 'multipart/alternative') return versions.flat();
  // The same text several times over. HTML looks the most like what was sent.
  return versions.find(hasHtml) ?? versions.find(({ length }) => length) ?? [];
}

const hasHtml = (parts: MessagePart[]) =>
  parts.some(({ mimeType }) => mimeType === 'text/html');

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function readBody(parts: MessagePart[]): string | null {
  const isHtml = hasHtml(parts);
  const texts = parts.map((part) => {
    const text = decodeBody(part).replace(/\r\n?/g, '\n');
    return isHtml && part.mimeType === 'text/plain'
      ? `<div style="white-space: pre-wrap">${escapeHtml(text)}</div>`
      : text;
  });
  return texts.join('\n').trim() || null;
}

const contentIdOf = (part: MessagePart) =>
  header(part, 'content-id').trim().replace(/^<|>$/g, '');

export function toDetail(message: GmailMessage): EmailDetail {
  const parts = message.payload ? flatten(message.payload) : [];
  const body = message.payload ? textParts(message.payload) : [];
  const bodyHtml = hasHtml(body) ? readBody(body) : null;

  const usedIds = new Set(
    [...(bodyHtml ?? '').matchAll(/\bcid:([^"'\s>)]+)/gi)].map(([, id]) =>
      decodeUri(id!),
    ),
  );
  const isInline = (part: MessagePart) =>
    usedIds.has(contentIdOf(part)) &&
    /^image\//i.test(part.mimeType ?? '') &&
    !!part.body?.attachmentId;

  const attachments = parts
    .filter((part) => part.filename && !isInline(part))
    .map(
      (part): Attachment => ({
        id: part.partId ?? part.filename!,
        filename: part.filename!,
        size: part.body?.size ?? 0,
      }),
    );

  return {
    ...toSummary(message),
    hasAttachment: attachments.length > 0,
    bodyHtml,
    bodyText: bodyHtml ? null : readBody(body),
    inlineImages: parts.filter(isInline).map(
      (part): InlineImage => ({
        contentId: contentIdOf(part),
        attachmentId: part.body!.attachmentId!,
        mimeType: part.mimeType!,
      }),
    ),
    attachments,
  };
}
