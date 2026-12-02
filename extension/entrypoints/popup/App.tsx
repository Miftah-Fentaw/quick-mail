import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';

import { MailScreen } from '@/components/MailScreen';
import { SignInView } from '@/components/SignInView';
import { useAccount } from '@/hooks/useAccount';
import { MailActionsProvider } from '@/hooks/useMailActions';
import { persister, queryClient, shouldPersist } from '@/lib/query-client';

export default function App() {
  const { account } = useAccount();

  // Reading storage takes a few milliseconds, too short for a loading state.
  if (account === undefined) return null;
  if (account === null) return <SignInView />;

  return (
    <PersistQueryClientProvider
      key={account.email}
      client={queryClient}
      persistOptions={{
        persister,
        // Never shows one account's email to another.
        buster: account.email,
        dehydrateOptions: { shouldDehydrateQuery: shouldPersist },
      }}
      // Show the saved lists, then refresh them however recent they are. The
      // user may have just archived or starred something in Gmail.
      onSuccess={() => queryClient.invalidateQueries({ queryKey: ['mail'] })}
    >
      <MailActionsProvider>
        <MailScreen />
      </MailActionsProvider>
    </PersistQueryClientProvider>
  );
}
