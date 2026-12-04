import {
  accountItem,
  authorize,
  describeSignInError,
  SIGN_IN_MESSAGE,
  signInErrorItem,
} from '@/lib/auth';
import { checkMail, forgetMail } from '@/lib/new-mail';
import { actFromNotification, openFromNotification } from '@/lib/notifications';
import { applyOpenMode } from '@/lib/open-mode';
import { getPreferences, watchPreferences } from '@/lib/preferences';
import { getAccount } from '@/lib/profile';
import { GmailError, type Account } from '@/lib/types';

const CHECK_ALARM = 'check-mail';

export default defineBackground(() => {
  // Chrome forgets what the icon opens, so set it again whenever it starts.
  browser.runtime.onInstalled.addListener(setUp);
  browser.runtime.onStartup.addListener(setUp);
  watchPreferences(({ sidePanel }) => {
    void applyOpenMode(sidePanel);
    void checkMail();
  });

  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message !== SIGN_IN_MESSAGE) return;
    void signIn().finally(() => sendResponse());
    return true; // Keeps the channel open until sendResponse is called.
  });

  browser.alarms.onAlarm.addListener(({ name }) => {
    if (name === CHECK_ALARM) void checkMail();
  });
  accountItem.watch((account, previous) => {
    if (account?.email !== previous?.email) void startOver();
  });

  browser.notifications.onClicked.addListener(openFromNotification);
  browser.notifications.onButtonClicked.addListener((id, buttonIndex) => {
    void actFromNotification(id, buttonIndex).then(checkMail);
  });
});

async function setUp(): Promise<void> {
  const { sidePanel } = await getPreferences();
  await applyOpenMode(sidePanel);
  await watchForMail();
}

/** Checks now, and then every minute for as long as someone is signed in. */
async function watchForMail(): Promise<void> {
  if (await accountItem.getValue()) {
    await browser.alarms.create(CHECK_ALARM, { periodInMinutes: 1 });
    await checkMail();
  } else {
    await browser.alarms.clear(CHECK_ALARM);
  }
}

async function startOver(): Promise<void> {
  await forgetMail();
  await watchForMail();
}

let signingIn: Promise<void> | null = null;

/** A second click joins the first, instead of opening another Google window. */
function signIn(): Promise<void> {
  signingIn ??= askToSignIn().finally(() => {
    signingIn = null;
  });
  return signingIn;
}

async function getSignedInAccount(): Promise<Account> {
  await authorize();
  try {
    return await getAccount();
  } catch (error) {
    if (!(error instanceof GmailError && error.kind === 'auth')) throw error;
    // Chrome still had a token from before the user took away access. It is
    // gone now, so this time Google asks.
    await authorize();
    return getAccount();
  }
}

/** Runs here because the popup closes as soon as the Google window opens. */
async function askToSignIn(): Promise<void> {
  await signInErrorItem.setValue(null);
  try {
    await accountItem.setValue(await getSignedInAccount());
    void checkMail();
  } catch (error) {
    await signInErrorItem.setValue(describeSignInError(error));
  }
  await reopenPopup();
}

async function reopenPopup(): Promise<void> {
  const open = await browser.runtime.getContexts({
    contextTypes: ['POPUP', 'SIDE_PANEL'],
  });
  if (open.length > 0) return;
  // Chrome only allows this while one of its windows has focus.
  await browser.action.openPopup().catch(() => {});
}
