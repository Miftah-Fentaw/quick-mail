import { useLayoutEffect, useRef } from 'react';

/** Newsletters are often 600 pixels wide. Any smaller is too hard to read. */
const MIN_SCALE = 0.5;

/** Shrinks wide email to the width there is, and makes the frame as tall. */
function fit(frame: HTMLIFrameElement): void {
  const { documentElement: root, body } = frame.contentDocument!;
  body.style.zoom = '1';
  const scale = Math.min(1, root.clientWidth / root.scrollWidth);
  body.style.zoom = String(Math.max(MIN_SCALE, scale));

  const scrollbar = frame.contentWindow!.innerHeight - root.clientHeight;
  const height = root.getBoundingClientRect().height + scrollbar;
  frame.style.height = `${Math.ceil(height)}px`;
}

interface EmailFrameProps {
  html: string;
  /** White in both themes. Set out here, so the email can still change it. */
  isPaper: boolean;
}

/**
 * Keeps the email's styles away from the app, and everything in it from running.
 * The HTML has to come from lib/email-html.ts.
 */
export function EmailFrame({ html, isPaper }: EmailFrameProps) {
  const ref = useRef<HTMLIFrameElement>(null);

  useLayoutEffect(() => {
    const frame = ref.current!;
    const email = frame.contentDocument!;
    // Unlike srcdoc, this is ready right away, not once every picture loaded.
    email.open();
    email.write(html);
    email.close();

    // Also runs when pictures come in.
    const observer = new ResizeObserver(() => fit(frame));
    observer.observe(email.documentElement);
    fit(frame);

    // Escape and other shortcuts also work after clicking in the email.
    const passOn = (event: KeyboardEvent) => {
      const copy = new KeyboardEvent(event.type, event);
      if (!frame.dispatchEvent(copy)) event.preventDefault();
    };
    email.addEventListener('keydown', passOn);
    return () => {
      observer.disconnect();
      email.removeEventListener('keydown', passOn);
    };
  }, [html]);

  return (
    <iframe
      ref={ref}
      title="Email"
      // No "allow-scripts". Same origin is what lets us measure and fill it.
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      className={`block h-0 w-full ${isPaper ? 'bg-white scheme-light' : ''}`}
    />
  );
}
