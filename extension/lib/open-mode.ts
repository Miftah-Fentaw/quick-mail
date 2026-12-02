import { browser } from 'wxt/browser';

/** Decides what clicking the toolbar icon opens. */
export async function applyOpenMode(sidePanel: boolean): Promise<void> {
  await Promise.all([
    // While a popup is set, Chrome opens it instead of the side panel.
    browser.action.setPopup({ popup: sidePanel ? '' : 'popup.html' }),
    browser.sidePanel.setPanelBehavior({ openPanelOnActionClick: sidePanel }),
  ]);
}

/**
 * Opens the app from the background. Call it straight from a click, because
 * Chrome refuses to open the side panel once anything has been waited for.
 */
export async function openApp(
  sidePanel: boolean,
  windowId: number | undefined,
): Promise<void> {
  try {
    if (windowId === undefined) throw new Error('No window to open it in');
    if (sidePanel) await browser.sidePanel.open({ windowId });
    await browser.windows.update(windowId, { focused: true });
    if (!sidePanel) await browser.action.openPopup({ windowId });
  } catch {
    // That window is gone, or Chrome did not allow it. This always works.
    await browser.windows.create({
      url: browser.runtime.getURL('/sidepanel.html'),
      type: 'popup',
      width: 420,
      height: 760,
    });
  }
}

/**
 * Moves the open app to the other place right away. Call it from a click,
 * because Chrome only opens the side panel in response to one.
 */
export async function switchOpenMode(sidePanel: boolean): Promise<void> {
  const { id: windowId } = await browser.windows.getCurrent();
  if (sidePanel) {
    await browser.sidePanel.open({ windowId: windowId! });
    await applyOpenMode(true);
  } else {
    await applyOpenMode(false);
    await browser.action.openPopup({ windowId });
  }
  window.close();
}
