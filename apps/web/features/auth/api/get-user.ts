import { api } from '@/lib/axios';
import { MeResponseDTO } from '@repo/shared';

export async function getUser(): Promise<MeResponseDTO | null> {
  try {
    const response = await api.get<MeResponseDTO>('/api/me');

    return response.data;
  } catch {
    return null;
  }
}
