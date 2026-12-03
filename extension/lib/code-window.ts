/** The small window that shows a one-time code as soon as it comes in. */
import { browser } from 'wxt/browser';
import { storage } from 'wxt/utils/storage';

const WIDTH = 360;
const HEIGHT = 200;
const MARGIN = 16;

export interface ArrivedCode {
  code: string;
  sender: string;
}

/** On its way to the window, which takes it out right away. Only in memory. */
export const arrivedCodeItem = storage.defineItem<ArrivedCode | null>(
  'session:arrivedCode',
  { fallback: null },
);

const getUrl = () => browser.runtime.getURL('/code.html');

/** The bottom right of the Chrome window that was used last. */
async function findCorner(): Promise<{ left?: number; top?: number }> {
  const last = await browser.windows
    .getLastFocused({ windowTypes: ['normal'] })
    .catch(() => null);
  if (!last || last.state === 'minimized') return {};
  const { left = 0, top = 0, width = 0, height = 0 } = last;
  return {
    left: left + width - WIDTH - MARGIN,
    top: top + height - HEIGHT - MARGIN,
  };
}

export async function closeCodeWindow(): Promise<void> {
  await arrivedCodeItem.setValue(null);
  const open = await browser.runtime.getContexts({ documentUrls: [getUrl()] });
  await Promise.all(
    // It may have just closed itself.
    open.map(({ windowId }) => browser.windows.remove(windowId).catch(() => {})),
  );
}

/** Replaces the one that is still open. Returns whether Chrome allowed it. */
export async function openCodeWindow(arrived: ArrivedCode): Promise<boolean> {
  await closeCodeWindow();
  await arrivedCodeItem.setValue(arrived);
  const open = (place: { left?: number; top?: number }) =>
    browser.windows.create({
      url: getUrl(),
      type: 'popup',
      width: WIDTH,
      height: HEIGHT,
      // Chrome puts windows without focus behind the one in use.
      focused: true,
      ...place,
    });
  try {
    // Chrome refuses places that are mostly off the screen.
    await open(await findCorner()).catch(() => open({}));
    return true;
  } catch {
    await arrivedCodeItem.setValue(null);
    return false;
  }
}
