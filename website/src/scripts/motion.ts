/**
 * Plays the little stories on the homepage. Each one sits in an element with
 * `data-scene` and starts when that comes into view. Without this script, or
 * with reduced motion, everything just shows its last frame.
 */
const hasMotion = 'motion' in document.documentElement.dataset;

/** Only the stories. Movement tied to scrolling looks after itself. */
const storyOf = (scene: Element) =>
  scene
    .getAnimations({ subtree: true })
    .filter(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.timeline === document.timeline,
    );

function rewind(scene: Element) {
  for (const animation of storyOf(scene)) {
    animation.pause();
    animation.currentTime = 0;
  }
}

if (hasMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        const isPlaying = target.hasAttribute('data-playing');
        if (intersectionRatio >= 0.5 && !isPlaying) {
          target.setAttribute('data-playing', '');
          storyOf(target).forEach((animation) => animation.play());
          target.dispatchEvent(new Event('scene:start'));
        } else if (!isIntersecting && isPlaying) {
          target.removeAttribute('data-playing');
          rewind(target);
          target.dispatchEvent(new Event('scene:stop'));
        }
      }
    },
    { threshold: [0, 0.5] },
  );
  document
    .querySelectorAll('[data-scene]')
    .forEach((scene) => observer.observe(scene));
}

/** The searches take turns until someone picks one. */
const searches = document.querySelector<HTMLElement>('[data-searches]');
if (searches) {
  const buttons = [...searches.querySelectorAll<HTMLElement>('button')];
  const results = [...searches.querySelectorAll<HTMLElement>('[data-result]')];
  let timer = 0;

  const show = (index: number) => {
    buttons.forEach((button, i) => (button.ariaPressed = String(i === index)));
    results.forEach((result, i) =>
      result.toggleAttribute('data-shown', i === index),
    );
  };
  const stop = () => clearInterval(timer);

  buttons.forEach((button, index) =>
    button.addEventListener('click', () => {
      stop();
      show(index);
    }),
  );
  searches.addEventListener('pointerenter', stop);
  searches.addEventListener('focusin', stop);
  searches.addEventListener('scene:stop', stop);
  searches.addEventListener('scene:start', () => {
    let turn = 0;
    stop();
    timer = window.setInterval(() => {
      turn += 1;
      show(turn % buttons.length);
      if (turn === buttons.length) stop();
    }, 2200);
  });
}

/** Light turns to dark once, then it is up to whoever is looking. */
const themes = document.querySelector<HTMLElement>('[data-themes]');
if (themes) {
  const buttons = [...themes.querySelectorAll<HTMLElement>('button')];
  let timer = 0;

  const show = (theme: string) => {
    themes.dataset.themes = theme;
    buttons.forEach(
      (button) => (button.ariaPressed = String(button.value === theme)),
    );
  };

  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      clearTimeout(timer);
      show(button.value);
    }),
  );
  if (hasMotion) show('light');
  themes.addEventListener('scene:start', () => {
    show('light');
    timer = window.setTimeout(() => show('dark'), 1100);
  });
  themes.addEventListener('scene:stop', () => clearTimeout(timer));
}

/** The clip of the real extension. */
const clip = document.querySelector<HTMLElement>('[data-clip]');
if (clip && hasMotion) {
  const video = clip.querySelector('video')!;
  const button = clip.querySelector('button')!;
  let isPausedByHand = false;

  const refresh = () => {
    button.ariaLabel = video.paused ? 'Play the clip' : 'Pause the clip';
    clip.toggleAttribute('data-paused', video.paused);
  };
  const play = () => void video.play().catch(() => {});

  video.addEventListener('play', refresh);
  video.addEventListener('pause', refresh);
  video.addEventListener('playing', () => clip.setAttribute('data-ready', ''));
  button.addEventListener('click', () => {
    isPausedByHand = !video.paused;
    if (video.paused) play();
    else video.pause();
  });
  clip.addEventListener('scene:start', () => {
    if (!isPausedByHand) play();
  });
  clip.addEventListener('scene:stop', () => video.pause());
}

/** The panels lean towards the mouse. */
const stage = document.querySelector<HTMLElement>('[data-lean]');
if (stage && hasMotion && matchMedia('(hover: hover)').matches) {
  const area = stage.parentElement!;
  const lean = (x: number, y: number) => {
    stage.style.setProperty('--lean-x', x.toFixed(3));
    stage.style.setProperty('--lean-y', y.toFixed(3));
  };
  area.addEventListener('pointermove', ({ clientX, clientY }) =>
    lean(
      (clientX / innerWidth) * 2 - 1,
      (clientY / innerHeight) * 2 - 1,
    ),
  );
  area.addEventListener('pointerleave', () => lean(0, 0));
}

// A module, so its names stay its own.
export {};
