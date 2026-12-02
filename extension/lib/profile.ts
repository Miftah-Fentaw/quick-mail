import { getToken } from './auth';

const USER_INFO = 'https://www.googleapis.com/oauth2/v3/userinfo';

/** The address of the signed-in user's Google photo. */
export async function getAccountPhoto(
  signal?: AbortSignal,
): Promise<string | null> {
  const response = await fetch(USER_INFO, {
    headers: { Authorization: `Bearer ${await getToken()}` },
    credentials: 'omit',
    cache: 'no-store',
    signal,
  });
  if (!response.ok) throw new Error(`No photo: HTTP ${response.status}`);

  const { picture }: { picture?: string } = await response.json();
  // Google offers it at 96 pixels, too few for the large one in the profile.
  return picture?.replace(/=s\d+-c$/, '=s192-c') ?? null;
}
