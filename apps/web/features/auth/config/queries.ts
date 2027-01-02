import { queryOptions } from '@tanstack/react-query';
import { getUser } from '../api/get-user';

export const currentUserQueryOptions = queryOptions({
  queryKey: ['auth', 'me'],
  queryFn: () => getUser(),
  staleTime: 5 * 60 * 1000,
  retry: false,
});
