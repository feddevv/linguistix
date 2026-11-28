import type { UserDomain, UserRow } from '../features/user/user.types.js';
import type {
  RoomDetailedDomain,
  RoomDetailedRow,
  RoomDomain,
  RoomListItemDomain,
  RoomListRow,
  RoomRow,
} from '../features/rooms/rooms.types.js';

export function toUserDomain(data: UserRow): UserDomain {
  return {
    id: data.id,
    googleId: data.google_id,
    firstName: data.first_name,
    lastName: data.last_name,
    email: data.email,
    password: data.password,
    createdAt: data.created_at,
    role: data.role,
    isVerified: data.is_verified,
  };
}

export function toUserDomainList(data: UserRow[]): UserDomain[] {
  return data.map((row) => toUserDomain(row));
}

export function toRoomDomain(data: RoomRow): RoomDomain {
  return {
    id: data.id,
    roomName: data.room_name,
    meetingUrl: data.meeting_url,
    ownerId: data.owner_id,
    inviteCode: data.invite_code,
    createdAt: data.created_at,
  };
}

export function toRoomListItemDomain(data: RoomListRow): RoomListItemDomain {
  return {
    ...toRoomDomain(data),
    owner: {
      id: data.owner_id,
      firstName: data.owner_first_name,
      lastName: data.owner_last_name,
    },
    membersCount: data.members_count,
  };
}

export function toRoomDetailedDomain(data: RoomDetailedRow): RoomDetailedDomain {
  return {
    ...toRoomListItemDomain(data),
    lessonsCount: data.lessons_count,
    assignmentsCount: data.assignments_count,
    nextLesson: data.lesson_id
      ? {
          lessonId: data.lesson_id!,
          scheduledAt: data.scheduled_at!,
          endsAt: data.ends_at!,
        }
      : null,
  };
}
