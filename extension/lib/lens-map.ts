/**
 * Draws the displacement map for a piece of glass with rounded ends. Red holds
 * the horizontal shift and green the vertical one, with mid-grey meaning none.
 * The middle is flat, and the rim pulls in what lies further inside, the way a
 * thick curved edge bends light.
 */
export function createLensMap(
  width: number,
  height: number,
  bezel: number,
): string {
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
      const bend = depth < bezel ? (1 - depth / bezel) ** 2 : 0;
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
