import { ArrowUpRight, ImageOff } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';

import { useInlineImages } from '@/hooks/useEmails';
import { useGmailLinks } from '@/hooks/useGmailLinks';
import { useIsDark, usePreferences } from '@/hooks/usePreferences';
import { prepareEmailHtml } from '@/lib/email-html';
import { findOneTimeCode } from '@/lib/one-time-code';
import type { EmailDetail } from '@/lib/types';
import { EmailFrame } from './EmailFrame';
import { ErrorBoundary } from './ErrorBoundary';
import { OneTimeCodeCard } from './OneTimeCodeCard';

/** Leaves out a full stop or bracket after the link, but not one inside it. */
const WEB_LINK =
  /(https?:\/\/(?:\([^\s<>"()]*\)|[^\s<>"()])*(?:\([^\s<>"()]*\)|[^\s<>"'().,:;!?\]]))/;

const NO_IMAGES = {};

/** The text of an email. Give it a key, so each one starts without pictures. */
export function EmailBody({ email }: { email: EmailDetail }) {
  const code = useMemo(() => findOneTimeCode(email), [email]);
  const codeCard = code ? <OneTimeCodeCard code={code} /> : null;

  if (email.bodyHtml) {
    return (
      <ErrorBoundary
        fallback={
          <InGmail email={email}>This email can&apos;t be shown here.</InGmail>
        }
      >
        <>
          {codeCard}
          <HtmlBody email={email} html={email.bodyHtml} />
        </>
      </ErrorBoundary>
    );
  }

  if (email.bodyText) {
    return (
      <>
        {codeCard}
        <p className="p-4 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap">
          {email.bodyText.split(WEB_LINK).map((part, index) =>
            index % 2 === 1 ? (
              <a
                key={index}
                href={part}
                target="_blank"
                rel="noreferrer"
                className="text-accent hover:underline"
              >
                {part}
              </a>
            ) : (
              part
            ),
          )}
        </p>
      </>
    );
  }

  return (
    <>
      {codeCard}
      <InGmail email={email}>
        {email.snippet || 'This email has no text.'}
      </InGmail>
    </>
  );
}

function InGmail({
  email,
  children,
}: {
  email: EmailDetail;
  children: ReactNode;
}) {
  return (
    <div className="p-4 text-sm leading-relaxed wrap-anywhere">
      <p>{children}</p>
      <a
        href={useGmailLinks().thread(email)}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex items-center gap-1 font-semibold text-accent hover:underline"
      >
        Open in Gmail
        <ArrowUpRight size={14} aria-hidden />
      </a>
    </div>
  );
}

function HtmlBody({ email, html }: { email: EmailDetail; html: string }) {
  const { pictures } = usePreferences().preferences;
  const [isAsked, setIsAsked] = useState(false);
  const isSpam = email.labelIds.includes('SPAM');
  const showPictures = isAsked || (pictures && !isSpam);

  const isDark = useIsDark();
  const { composeTo } = useGmailLinks();
  const { data: inlineImages = NO_IMAGES } = useInlineImages(email);
  const safe = useMemo(
    () =>
      prepareEmailHtml(html, { showPictures, isDark, inlineImages, composeTo }),
    [html, showPictures, isDark, inlineImages, composeTo],
  );

  return (
    <>
      {safe.hasHiddenPictures && (
        <div className="flex items-center gap-2 border-b-[0.5px] border-line px-4 py-2 text-xs text-muted">
          <ImageOff size={14} aria-hidden className="shrink-0" />
          Pictures are hidden, so the sender can&apos;t see that you opened this.
          <button
            type="button"
            onClick={() => setIsAsked(true)}
            className="ml-auto shrink-0 py-1 font-semibold text-accent hover:underline"
          >
            Show pictures
          </button>
        </div>
      )}
      {/* A document keeps its first policy, so different HTML needs a new one. */}
      <EmailFrame
        key={safe.html}
        html={safe.html}
        isPaper={safe.needsPaper}
      />
    </>
  );
}
