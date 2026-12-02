/**
 * Makes the HTML of an email safe to show. There are three layers: this cleans
 * it, the policy added below stops it from loading anything, and the frame in
 * components/EmailFrame.tsx can't run scripts.
 */
import DOMPurify from 'dompurify';

import { decodeUri } from './decode-uri';

/** Their text stays. An email has no business asking for a password. */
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

/** Too small to see. These only report that the email was opened. */
const TRACKERS =
  'img:is([width="0"], [width="1"]):is([height="0"], [height="1"])';

const WEB_BACKGROUND =
  /background(?:-image)?\s*:[^;}]*url\(\s*(?:['"]|&quot;)?\s*https?:/i;

const HAS_COLORS = /(?:bgcolor|background|color)\s*[:=]/i;

export interface EmailHtmlOptions {
  /** Whether to load pictures from the sender's website. */
  showPictures: boolean;
  isDark: boolean;
  /** The pictures that came with the email, as data URLs. */
  inlineImages: Record<string, string>;
  /** Turns a "mailto:" link into one that writes in Gmail. */
  composeTo: (mailto: string) => string;
}

export interface SafeEmailHtml {
  html: string;
  /** It has its own colours, which expect white paper behind them. */
  needsPaper: boolean;
  hasHiddenPictures: boolean;
}

function fixLink(link: Element, composeTo: (mailto: string) => string): void {
  const href = link.getAttribute('href')!.trim();
  if (!/^(?:https?|mailto|tel):/i.test(href) || !URL.canParse(href)) {
    // Anything else would lead to a page of this extension.
    link.removeAttribute('href');
    return;
  }
  // The text of a link can claim to lead anywhere, so show where it does.
  link.setAttribute('title', href);
  link.setAttribute('target', '_blank');
  link.setAttribute('rel', 'noopener noreferrer');
  if (/^mailto:/i.test(href)) link.setAttribute('href', composeTo(href));
}

/** Returns whether the picture was hidden. */
function fixImage(
  image: Element,
  { showPictures, inlineImages }: EmailHtmlOptions,
): boolean {
  const src = image.getAttribute('src')?.trim() ?? '';
  const isFromWeb = /^https?:/i.test(src);
  image.removeAttribute('srcset');
  if (isFromWeb ? showPictures : /^data:/i.test(src)) return false;

  const contentId = /^cid:(.+)/i.exec(src)?.[1];
  const attached = contentId && inlineImages[decodeUri(contentId)];
  if (attached) {
    image.setAttribute('src', attached);
    return false;
  }
  // Shows what the picture is of, instead of Chrome's broken picture.
  const label = image.ownerDocument.createElement('span');
  label.className = 'quick-mail-picture';
  label.textContent = image.getAttribute('alt')?.trim() ?? '';
  if (label.textContent) image.replaceWith(label);
  else image.remove();
  return isFromWeb;
}

const adaptCss = (css: string) =>
  css
    // Heights that follow the frame would make it grow forever.
    .replace(/[\d.]+[sld]?vh\b/gi, 'auto')
    // This follows the computer, which can differ from the theme chosen here.
    .replace(/\(\s*prefers-color-scheme\s*:\s*dark\s*\)/gi, '(width < 0px)');

/** The email's own styles come later, so those win. */
function baseStyle(isLight: boolean): string {
  return `
    :root {
      color-scheme: ${isLight ? 'light' : 'dark'};
      color: ${isLight ? '#1f1f1f' : '#e3e3e3'};
      overflow: auto hidden;
    }
    html, body {
      height: auto !important;
      min-height: 0 !important;
    }
    body {
      margin: 16px;
      font: 14px/1.5 system-ui, sans-serif;
      overflow-wrap: break-word;
    }
    a[href] { color: ${isLight ? '#0b57d0' : '#a8c7fa'}; }
    pre { white-space: pre-wrap; }
    img:not(table img) { max-width: 100%; height: auto; }
    .quick-mail-picture {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 6px;
      background: rgb(128 128 128 / 0.16);
      font: 12px/1.5 system-ui, sans-serif;
    }
  `;
}

export function prepareEmailHtml(
  source: string,
  options: EmailHtmlOptions,
): SafeEmailHtml {
  const { showPictures, isDark, composeTo } = options;
  // This document is not on screen, so nothing in it loads yet.
  const root = DOMPurify.sanitize(source, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: FORBIDDEN_TAGS,
    WHOLE_DOCUMENT: true,
    RETURN_DOM: true,
  }) as HTMLElement;
  const create = root.ownerDocument.createElement.bind(root.ownerDocument);
  const cleaned = root.outerHTML;
  const needsPaper = HAS_COLORS.test(cleaned);

  for (const tracker of root.querySelectorAll(TRACKERS)) tracker.remove();
  for (const link of root.querySelectorAll('[href]')) fixLink(link, composeTo);
  const hidden = [...root.querySelectorAll('img')].filter((image) =>
    fixImage(image, options),
  );
  for (const element of root.querySelectorAll('[style*="vh" i]')) {
    const style = element.getAttribute('style')!;
    element.setAttribute('style', adaptCss(style));
  }
  for (const style of root.querySelectorAll('style')) {
    style.textContent = adaptCss(style.textContent);
  }

  const policy = create('meta');
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content = [
    "default-src 'none'",
    "style-src 'unsafe-inline'",
    `img-src data:${showPictures ? ' https: http:' : ''}`,
    "form-action 'none'",
    "base-uri 'none'",
  ].join('; ');
  const referrer = create('meta');
  referrer.name = 'referrer';
  referrer.content = 'no-referrer';
  const style = create('style');
  style.textContent = baseStyle(needsPaper || !isDark);
  // The policy only counts for what comes after it.
  root.querySelector('head')!.prepend(policy, referrer, style);

  return {
    html: `<!doctype html>${root.outerHTML}`,
    needsPaper,
    hasHiddenPictures:
      hidden.length > 0 ||
      (!showPictures &&
        (WEB_BACKGROUND.test(cleaned) ||
          root.querySelector('[background^="http" i]') !== null)),
  };
}
