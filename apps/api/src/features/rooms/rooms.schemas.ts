import z from 'zod';

export const getRoomParamsSchema = z.object({
  id: z.uuid({ error: 'Invalid room id' }),
});
export type GetRoomParams = z.infer<typeof getRoomParamsSchema>;
