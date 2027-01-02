import { useQuery } from '@tanstack/react-query';
import { currentUserQueryOptions } from '../config/queries';

export function useCurrentUser() {
  return useQuery(currentUserQueryOptions);
}
