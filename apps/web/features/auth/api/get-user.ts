import type { MeResponseDTO } from '@repo/shared';
import { isAxiosError } from 'axios';
import { api } from '@/lib/axios';
import { isErrorResponse } from '@/lib/errors';

export async function getUser(accessToken?: string): Promise<MeResponseDTO | null> {
  try {
    const response = await api.get<MeResponseDTO>('/api/me', {
      headers: accessToken ? { Cookie: `accessToken=${encodeURIComponent(accessToken)}` } : {},
    });
    return response.data;
  } catch (error) {
    const response = isAxiosError(error) ? error.response : undefined;
    if (response?.status === 401) return null;
    if (
      response?.status === 404 &&
      isErrorResponse(response.data) &&
      response.data.errorCode === 'USER_NOT_FOUND'
    ) {
      return null;
    }

    throw new Error('Unable to load the current user');
  }
}
