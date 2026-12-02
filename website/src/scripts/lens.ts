/**
 * The same glass as in the extension: the rim bends what is behind it. Only
 * Chromium can do this, so other browsers keep the plain blur from the CSS.
 */
const BEZEL = 16;
const STRENGTH = 11;

/** Red holds the horizontal shift and green the vertical one. Grey is none. */
function createLensMap(width: number, height: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  const image = context.createImageData(width, height);

  const radius = Math.min(width, height) / 2;
  const coreX = width / 2 - radius;
  const coreY = height / 2 - radius;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Offset from the centre line of the capsule.
      const fromX = x + 0.5 - width / 2;
      const fromY = y + 0.5 - height / 2;
      const dx = Math.sign(fromX) * Math.max(0, Math.abs(fromX) - coreX);
      const dy = Math.sign(fromY) * Math.max(0, Math.abs(fromY) - coreY);
      const distance = Math.hypot(dx, dy);

      const depth = Math.max(0, radius - distance);
      const bend = depth < BEZEL ? (1 - depth / BEZEL) ** 2 : 0;
      const scale = distance > 0 ? (bend / distance) * 127 : 0;

      const index = (y * width + x) * 4;
      image.data[index] = 128 - dx * scale;
      image.data[index + 1] = 128 - dy * scale;
      image.data[index + 2] = 128;
      image.data[index + 3] = 255;
    }
  }

  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

function addLens(glass: HTMLElement, id: string) {
  const lens = document.createElement('span');
  lens.className = 'lens';
  lens.ariaHidden = 'true';
  glass.prepend(lens);
  glass.dataset.lens = 'on';

  new ResizeObserver(() => {
    const { offsetWidth: w, offsetHeight: h } = lens;
    if (!w || !h) return;
    lens.innerHTML = `
      <svg width="0" height="0">
        <filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0"
          width="${w}" height="${h}" color-interpolation-filters="sRGB">
          <feImage href="${createLensMap(w, h)}" x="0" y="0" width="${w}"
            height="${h}" preserveAspectRatio="none" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="${STRENGTH * 2}"
            xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>`;
    lens.style.backdropFilter = `blur(7px) url(#${id}) saturate(1.5)`;
  }).observe(lens);
}

if ('userAgentData' in navigator) {
  document
    .querySelectorAll<HTMLElement>('[data-lens]')
    .forEach((glass, index) => addLens(glass, `lens-${index}`));
}
