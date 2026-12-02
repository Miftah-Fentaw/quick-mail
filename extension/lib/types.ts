export interface Account {
  email: string;
}

export interface Person {
  name: string;
  email: string;
}

export interface Label {
  id: string;
  name: string;
}

export interface Attachment {
  id: string;
  filename: string;
  size: number;
}

/** A picture shown inside the text, like a logo in a signature. */
export interface InlineImage {
  /** What the HTML calls it, after "cid:". */
  contentId: string;
  attachmentId: string;
  mimeType: string;
}

/** What the list needs. */
export interface EmailSummary {
  id: string;
  threadId: string;
  from: Person;
  to: Person[];
  subject: string;
  snippet: string;
  /** Epoch milliseconds. */
  date: number;
  unread: boolean;
  starred: boolean;
  important: boolean;
  hasAttachment: boolean;
  labelIds: string[];
}

/** What the reading screen needs on top of the summary. */
export interface EmailDetail extends EmailSummary {
  /** Not safe to show before it went through lib/email-html.ts. */
  bodyHtml: string | null;
  bodyText: string | null;
  inlineImages: InlineImage[];
  attachments: Attachment[];
}

export interface EmailPage {
  emails: EmailSummary[];
  nextPageToken?: string;
}

export type GmailErrorKind = 'offline' | 'auth' | 'busy' | 'unknown';

export class GmailError extends Error {
  readonly kind: GmailErrorKind;
  /** Google's short reason code, such as "accessNotConfigured". */
  readonly detail?: string;

  constructor(kind: GmailErrorKind, detail?: string) {
    super(`Gmail request failed: ${detail ?? kind}`);
    this.name = 'GmailError';
    this.kind = kind;
    this.detail = detail;
  }
}
