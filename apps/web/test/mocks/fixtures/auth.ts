import type { LoginResponseDTO, RegisterResponseDTO } from '@repo/shared';

export const loginResponse = {
  user: {
    id: '0199c4a2-7e3b-7a51-9d2f-3b8e6c1a4f07',
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    role: 'student',
    isVerified: true,
  },
} satisfies LoginResponseDTO;

export const registerResponse = {
  user: {
    id: '0199c4a2-7e3b-7a51-9d2f-3b8e6c1a4f07',
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    role: 'teacher',
  },
} satisfies RegisterResponseDTO;
