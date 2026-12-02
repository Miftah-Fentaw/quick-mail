import { useEffect, useState } from 'react';
import { storage } from 'wxt/utils/storage';

/** The animation takes 1.7 seconds. The rest is a moment to read the name. */
const PLAY_TIME = 2000;
const FADE_TIME = 300;

const hasOpenedItem = storage.defineItem<boolean>('session:hasOpened', {
  fallback: false,
});

/** True once, until Chrome restarts. Mail should open fast after that. */
async function claimFirstOpening(): Promise<boolean> {
  const hasOpened = await hasOpenedItem.getValue();
  if (!hasOpened) await hasOpenedItem.setValue(true);
  return !hasOpened;
}

const isFirstOpening = claimFirstOpening();

type Stage = 'waiting' | 'playing' | 'leaving' | 'gone';

/** Covers the app while it loads its first email. Any click or key skips it. */
export function Splash() {
  const [stage, setStage] = useState<Stage>('waiting');

  useEffect(() => {
    const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    void isFirstOpening.then((isFirst) =>
      setStage(isFirst && !isReduced ? 'playing' : 'gone'),
    );
  }, []);

  useEffect(() => {
    if (stage === 'playing') {
      const skip = () => setStage('leaving');
      document.addEventListener('keydown', skip);
      return () => document.removeEventListener('keydown', skip);
    }
    if (stage === 'leaving') {
      const timer = setTimeout(() => setStage('gone'), FADE_TIME);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  if (stage === 'gone') return null;

  const leave = () =>
    setStage((current) => (current === 'playing' ? 'leaving' : current));

  return (
    <div
      onClick={leave}
      style={{ transitionDuration: `${FADE_TIME}ms` }}
      className={`wallpaper fixed inset-0 z-100 flex items-center justify-center transition-opacity ${
        stage === 'leaving' ? 'pointer-events-none opacity-0' : ''
      }`}
    >
      {stage !== 'waiting' && (
        <img
          src="/splash.png"
          alt="Quick Mail"
          width={240}
          height={198}
          draggable={false}
          onLoad={() => setTimeout(leave, PLAY_TIME)}
          onError={leave}
        />
      )}
    </div>
  );
}
