import { DatabaseError, type PoolClient } from 'pg';
import { pg } from '../../lib/pg.js';
import { AppError } from '../../errors/AppError.js';
import { toRoomDetailedDomain, toRoomDomain, toRoomListItemDomain } from '../../utils/mappers.js';
import type {
  RoomDetailedRow,
  RoomDomain,
  RoomListItemDomain,
  RoomListRow,
  RoomRow,
} from './rooms.types.js';

const ROOM_COLUMNS =
  'id, room_name, meeting_url, owner_id, invite_code, created_at::text AS created_at';

export interface CreateRoomParameters {
  roomName: string;
  meetingUrl?: string | undefined;
  ownerId: string;
  inviteCode: string;
}

class Room {
  /**
   * Returns `null` when `inviteCode` is already taken. Uses ON CONFLICT instead of
   * surfacing 23505 so the caller's transaction is not aborted and it can retry.
   */
  async create(
    { roomName, meetingUrl, ownerId, inviteCode }: CreateRoomParameters,
    client?: PoolClient,
  ): Promise<RoomDomain | null> {
    const executor = client ?? pg;
    try {
      const room = await executor.query<RoomRow>(
        `
          INSERT INTO rooms (room_name, meeting_url, owner_id, invite_code)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (invite_code) DO NOTHING
          RETURNING ${ROOM_COLUMNS};
        `,
        [roomName, meetingUrl ?? null, ownerId, inviteCode],
      );

      return room.rows[0] ? toRoomDomain(room.rows[0]) : null;
    } catch (err) {
      if (err instanceof DatabaseError) {
        if (err.code === '23503') throw new AppError('USER_NOT_FOUND', "This user doesn't exist");
      }

      throw err;
    }
  }

  async findById(roomId: string, client?: PoolClient): Promise<RoomDomain | null> {
    const executor = client ?? pg;
    const room = await executor.query<RoomRow>(`SELECT ${ROOM_COLUMNS} FROM rooms WHERE id = $1;`, [
      roomId,
    ]);

    return room.rows[0] ? toRoomDomain(room.rows[0]) : null;
  }

  async findWithDetails(roomId: string, client?: PoolClient) {
    const executor = client ?? pg;

    const room = await executor.query<RoomDetailedRow>(
      `
        SELECT 
          r.id, r.room_name, r.meeting_url, r.owner_id, r.invite_code,
              r.created_at::text AS created_at,
          l.id AS lesson_id, l.scheduled_at::text AS scheduled_at, l.ends_at::text AS ends_at,
          u.first_name AS owner_first_name, u.last_name AS owner_last_name,
          (SELECT COUNT(*)::int FROM lessons WHERE room_id = r.id) AS lessons_count,
          (SELECT COUNT(*)::int FROM assignments WHERE room_id = r.id) AS assignments_count,
          (SELECT COUNT(*)::int FROM room_members c WHERE c.room_id = r.id) AS members_count
        FROM rooms r
        LEFT JOIN LATERAL (
          SELECT * FROM lessons l
          WHERE l.room_id = r.id AND l.ends_at > NOW() AND (
              l.status = 'scheduled' OR l.status = 'in_progress'
            )
          ORDER BY l.scheduled_at ASC
          LIMIT 1
        ) l ON true
        JOIN users u ON r.owner_id = u.id
        WHERE r.id = $1
      `,
      [roomId],
    );

    return room.rows[0] ? toRoomDetailedDomain(room.rows[0]) : null;
  }

  /** Rooms the user is a member of (owners are members too), newest first. */
  async findAllForUser(userId: string, client?: PoolClient): Promise<RoomListItemDomain[]> {
    const executor = client ?? pg;
    const rooms = await executor.query<RoomListRow>(
      `
        SELECT r.id, r.room_name, r.meeting_url, r.owner_id, r.invite_code,
               r.created_at::text AS created_at,
               u.first_name AS owner_first_name, u.last_name AS owner_last_name,
               (SELECT COUNT(*)::int FROM room_members c WHERE c.room_id = r.id) AS members_count
        FROM room_members m
        JOIN rooms r ON r.id = m.room_id
        JOIN users u ON u.id = r.owner_id
        WHERE m.user_id = $1
        ORDER BY r.id DESC;
      `,
      [userId],
    );

    return rooms.rows.map(toRoomListItemDomain);
  }

  async addMember(roomId: string, userId: string, client?: PoolClient) {
    const executor = client ?? pg;
    try {
      await executor.query(
        `
          INSERT INTO room_members (user_id, room_id)
          VALUES ($1, $2);
        `,
        [userId, roomId],
      );
    } catch (err) {
      if (err instanceof DatabaseError && err.code === '23505') {
        throw new AppError('ALREADY_MEMBER', 'This user is already a member of the room');
      }
      if (err instanceof DatabaseError && err.code === '23503') {
        if (err.constraint?.includes('room_id')) {
          throw new AppError('ROOM_NOT_FOUND', "This room doesn't exist");
        }
        throw new AppError('USER_NOT_FOUND', "This user doesn't exist");
      }

      throw err;
    }
  }

  async getMemberIds(roomId: string, client?: PoolClient) {
    const executor = client ?? pg;
    const members = await executor.query<{ user_id: string }>(
      'SELECT user_id FROM room_members WHERE room_id = $1 ORDER BY id;',
      [roomId],
    );

    return members.rows.map((row) => row.user_id);
  }

  async addMembers(roomId: string, userIds: string[], client?: PoolClient) {
    const executor = client ?? pg;
    try {
      const members = await executor.query<{ user_id: string }>(
        `
          INSERT INTO room_members (user_id, room_id)
          SELECT user_id, $2 FROM unnest($1::uuid[]) AS user_id
          ON CONFLICT (user_id, room_id) DO NOTHING
          RETURNING user_id;
        `,
        [userIds, roomId],
      );

      return members.rows.map((row) => row.user_id);
    } catch (err) {
      if (err instanceof DatabaseError && err.code === '23503') {
        throw new AppError('USER_NOT_FOUND', 'One or more users do not exist');
      }

      throw err;
    }
  }

  async isMember(roomId: string, userId: string, client?: PoolClient) {
    const executor = client ?? pg;
    const roomMember = await executor.query(
      'SELECT 1 FROM room_members WHERE room_id = $1 AND user_id = $2 LIMIT 1;',
      [roomId, userId],
    );

    return (roomMember.rowCount ?? 0) > 0;
  }
}

export const RoomRepo = new Room();
