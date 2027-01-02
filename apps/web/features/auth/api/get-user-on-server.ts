import { api } from '@/lib/axios';
import { MeResponseDTO } from '@repo/shared';
import { cookies } from 'next/headers';

export async function getUserOnServer(): Promise<MeResponseDTO | null> {
  try {
    const cookieStore = await cookies();
    const response = await api.get<MeResponseDTO>('/api/me', {
      headers: {
        Cookie: cookieStore.toString(),
      },
    });

    return response.data;
  } catch {
    return null;
  }
}
