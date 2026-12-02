import { useQuery } from '@tanstack/react-query';

import { getAccountPhoto } from '@/lib/profile';

/** People rarely change their photo, so this is not refreshed with the mail. */
export function useAccountPhoto() {
  return useQuery({
    queryKey: ['account', 'photo'],
    queryFn: ({ signal }) => getAccountPhoto(signal),
    staleTime: 60 * 60_000,
    retry: 1,
  });
}
