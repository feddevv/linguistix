import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { cache, type ReactNode, Suspense } from 'react';
import { currentUserQueryOptions } from '../config/queries';
import { getUserOnServer } from '../api/get-user-on-server';

const getAuthState = cache(async () => {
  const user = await getUserOnServer();
  const queryClient = new QueryClient();
  queryClient.setQueryData(currentUserQueryOptions.queryKey, user);
  return dehydrate(queryClient);
});

async function AuthState({ children }: { children: ReactNode }) {
  return <HydrationBoundary state={await getAuthState()}>{children}</HydrationBoundary>;
}

export default function AuthHydrate({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AuthState>{children}</AuthState>
    </Suspense>
  );
}
