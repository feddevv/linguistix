export interface RoomRow {
  id: string;
  room_name: string;
  meeting_url: string | null;
  owner_id: string;
  invite_code: string;
  created_at: string;
}

export interface RoomDomain {
  id: string;
  roomName: string;
  meetingUrl: string | null;
  ownerId: string;
  inviteCode: string;
  createdAt: string;
}

export interface RoomListRow extends RoomRow {
  owner_first_name: string;
  owner_last_name: string;
  members_count: number;
}

export interface RoomListItemDomain extends RoomDomain {
  owner: {
    id: string;
    firstName: string;
    lastName: string;
  };
  membersCount: number;
}

export interface RoomDetailedRow extends RoomRow {
  owner_first_name: string;
  owner_last_name: string;
  members_count: number;
  lessons_count: number;
  assignments_count: number;
  lesson_id: number;
  scheduled_at: string;
  ends_at: string;
}

export interface RoomDetailedDomain extends RoomDomain {
  owner: {
    id: string;
    firstName: string;
    lastName: string;
  };
  membersCount: number;
  lessonsCount: number;
  assignmentsCount: number;
  nextLesson: {
    lessonId: number;
    scheduledAt: string;
    endsAt: string;
  };
}
