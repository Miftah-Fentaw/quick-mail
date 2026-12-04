import { discardToken, getToken } from './auth';
import { GmailError, type Account } from './types';

const USER_INFO = 'https://www.googleapis.com/oauth2/v3/userinfo';

interface UserInfo {
  email?: string;
  picture?: string;
}

async function getUserInfo(signal?: AbortSignal): Promise<UserInfo> {
  const token = await getToken();
  const response = await fetch(USER_INFO, {
    headers: { Authorization: `Bearer ${token}` },
    credentials: 'omit',
    cache: 'no-store',
    signal,
  });
  if (response.status === 401) {
    // Otherwise Chrome would keep giving us the same one.
    await discardToken(token);
    throw new GmailError('auth', 'HTTP 401');
  }
  if (!response.ok) throw new Error(`No profile: HTTP ${response.status}`);
  return response.json();
}

export async function getAccount(): Promise<Account> {
  const { email } = await getUserInfo();
  if (!email) throw new Error("Google didn't say which account this is.");
  return { email };
}

/** The address of the signed-in user's Google photo. */
export async function getAccountPhoto(
  signal?: AbortSignal,
): Promise<string | null> {
  const { picture } = await getUserInfo(signal);
  // Google offers it at 96 pixels, too few for the large one in the profile.
  return picture?.replace(/=s\d+-c$/, '=s192-c') ?? null;
}
