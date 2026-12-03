import DOMPurify from 'dompurify';

import type { EmailDetail } from './types';

const OTP_CUE =
  /\b(?:verification|one[\s-]?time|security|login|sign[\s-]?in|authentication|auth|confirmation)\s+(?:pass)?code\b|\botp\b|\bpasscode\b|\b(?:enter|use|type)\s+(?:the|this|your\s+)?(?:verification\s+|one[\s-]?time\s+|security\s+|login\s+|sign[\s-]?in\s+)?code\b|\bcode\s+(?:is|:)\b/i;

const CODE = /(?<![\p{L}\p{N}])(?:\d{4,8}|(?=[A-Z0-9]{6,10}(?![\p{L}\p{N}]))(?=[A-Z0-9]*[A-Z])(?=[A-Z0-9]*\d)[A-Z0-9]{6,10})(?![\p{L}\p{N}])/giu;

const FORBIDDEN_TAGS = [
  'form',
  'input',
  'textarea',
  'select',
  'button',
  'dialog',
  'audio',
  'video',
  'source',
];

/** Extracts readable text from sanitized email markup without displaying it. */
function textFromHtml(source: string): string {
  const root = DOMPurify.sanitize(source, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: FORBIDDEN_TAGS,
    WHOLE_DOCUMENT: true,
    RETURN_DOM: true,
  }) as HTMLElement;
  root.querySelectorAll('head, style, script, template').forEach((node) =>
    node.remove(),
  );
  return root.querySelector('body')?.textContent ?? root.textContent ?? '';
}

/** Returns a code only when OTP wording is close to one unambiguous candidate. */
export function findOneTimeCode(email: EmailDetail): string | null {
  const source = email.bodyText ??
    (email.bodyHtml ? textFromHtml(email.bodyHtml) : email.snippet);
  const text = source
    .replace(/\u00a0/g, ' ')
    .replace(/[\t ]+/g, ' ');

  const codes = new Set<string>();
  for (const match of text.matchAll(CODE)) {
    const code = match[0];
    const start = match.index ?? 0;
    const sentenceStart = Math.max(
      text.lastIndexOf('.', start),
      text.lastIndexOf('!', start),
      text.lastIndexOf('?', start),
    );
    const stops = [
      text.indexOf('.', start + code.length),
      text.indexOf('!', start + code.length),
      text.indexOf('?', start + code.length),
    ].filter((index) => index !== -1);
    const sentenceEnd = Math.min(text.length, ...stops);
    const context = text.slice(sentenceStart + 1, sentenceEnd);
    if (OTP_CUE.test(context)) codes.add(code);
  }

  return codes.size === 1 ? [...codes][0]! : null;
}
