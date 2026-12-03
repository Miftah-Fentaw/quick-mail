import {
  accountItem,
  authorize,
  authorizeWebAccountPoc,
  describeSignInError,
  SIGN_IN_MESSAGE,
  signInErrorItem,
  WEB_ACCOUNT_POC_MESSAGE,
  type WebAccountPocRequest,
  type WebAccountPocResponse,
} from '@/lib/auth';
import { getAccount, getAccountWithToken } from '@/lib/gmail';
import { checkMail, forgetMail } from '@/lib/new-mail';
import { actFromNotification, openFromNotification } from '@/lib/notifications';
import { applyOpenMode } from '@/lib/open-mode';
import { getPreferences, watchPreferences } from '@/lib/preferences';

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
    if (message === SIGN_IN_MESSAGE) {
      void signIn().finally(() => sendResponse());
      return true; // Keeps the channel open until sendResponse is called.
    }
    if (isWebAccountPocRequest(message)) {
      void runWebAccountPoc(message).then(sendResponse);
      return true;
    }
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

function isWebAccountPocRequest(
  message: unknown,
): message is WebAccountPocRequest {
  if (!message || typeof message !== 'object') return false;
  const request = message as Partial<WebAccountPocRequest>;
  return (
    request.type === WEB_ACCOUNT_POC_MESSAGE &&
    typeof request.clientId === 'string' &&
    (request.prompt === 'select_account' || request.prompt === 'none') &&
    (request.loginHint === undefined || typeof request.loginHint === 'string')
  );
}

async function runWebAccountPoc(
  request: WebAccountPocRequest,
): Promise<WebAccountPocResponse> {
  let redirectUri = '';
  try {
    redirectUri = browser.identity.getRedirectURL('oauth-poc');
    const { token, expiresIn } = await authorizeWebAccountPoc(
      request.clientId,
      request.prompt,
      request.loginHint,
    );
    const { email } = await getAccountWithToken(token);
    return { ok: true, email, expiresIn, redirectUri };
  } catch (error) {
    return { ok: false, error: describeSignInError(error), redirectUri };
  }
}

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

/** Runs here because the popup closes as soon as the Google window opens. */
async function askToSignIn(): Promise<void> {
  await signInErrorItem.setValue(null);
  try {
    await authorize();
    await accountItem.setValue(await getAccount());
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
