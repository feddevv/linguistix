import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { currentUserQueryOptions } from '../config/queries';
import { getUserOnServer } from '../api/get-user-on-server';

export default async function AuthHydrate({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient();
  await queryClient.query({
    ...currentUserQueryOptions,
    queryFn: getUserOnServer,
  });

  return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
}
