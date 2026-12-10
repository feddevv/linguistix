import type { ErrorResponse } from '@repo/shared';

export function isErrorResponse(data: unknown): data is ErrorResponse {
  return data !== null && typeof data === 'object' && 'errorCode' in data;
}
