import { useMemo } from 'react';

import { createGmailLinks } from '@/lib/gmail-links';
import { useAccount } from './useAccount';

/** Links into Gmail for the signed-in account. */
export function useGmailLinks() {
  const email = useAccount().account?.email ?? '';
  return useMemo(() => createGmailLinks(email), [email]);
}
