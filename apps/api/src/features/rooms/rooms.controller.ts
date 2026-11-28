import type { Request, Response } from 'express';
import type {
  AddRoomMemberInput,
  CreateRoomInput,
  RoomDetailedResponseDTO,
  RoomIdParams,
  RoomListItemDTO,
  RoomResponseDTO,
  RoomRole,
  RoomsListResponseDTO,
} from '@repo/shared';
import type { RoomDetailedDomain, RoomDomain, RoomListItemDomain } from './rooms.types.js';
import * as roomsService from './rooms.service.js';

function toRoomResponse(room: RoomDomain & { memberIds: string[] }): RoomResponseDTO {
  return {
    room: {
      id: room.id,
      roomName: room.roomName,
      meetingUrl: room.meetingUrl,
      ownerId: room.ownerId,
      inviteCode: room.inviteCode,
      createdAt: room.createdAt,
      memberIds: room.memberIds,
    },
  };
}

function toRoomDetailedResponse(
  room: RoomDetailedDomain & { myRole: RoomRole },
): RoomDetailedResponseDTO {
  return {
    room: {
      id: room.id,
      roomName: room.roomName,
      meetingUrl: room.meetingUrl,
      ownerId: room.ownerId,
      inviteCode: room.myRole === 'owner' ? room.inviteCode : null,
      createdAt: room.createdAt,
      myRole: room.myRole,
      owner: {
        id: room.owner.id,
        firstName: room.owner.firstName,
        lastName: room.owner.lastName,
      },
      membersCount: room.membersCount,
      lessonsCount: room.lessonsCount,
      assignmentsCount: room.assignmentsCount,
      nextLesson: room.nextLesson && {
        lessonId: room.nextLesson.lessonId,
        scheduledAt: room.nextLesson.scheduledAt,
        endsAt: room.nextLesson.endsAt,
      },
    },
  };
}

function toRoomListItem(room: RoomListItemDomain, userId: string): RoomListItemDTO {
  const isOwner = room.ownerId === userId;

  return {
    id: room.id,
    roomName: room.roomName,
    meetingUrl: room.meetingUrl,
    inviteCode: isOwner ? room.inviteCode : null,
    createdAt: room.createdAt,
    myRole: isOwner ? 'owner' : 'member',
    membersCount: room.membersCount,
    owner: room.owner,
  };
}

export async function listRooms(req: Request, res: Response<RoomsListResponseDTO>) {
  const userId = req.user!.id;
  const rooms = await roomsService.listRooms(userId);

  res.status(200).json({ rooms: rooms.map((room) => toRoomListItem(room, userId)) });
}

export async function getRoom(req: Request<RoomIdParams>, res: Response<RoomDetailedResponseDTO>) {
  const room = await roomsService.getRoom(req.params.id, req.user!.id);

  res.status(200).json(toRoomDetailedResponse(room));
}

export async function createRoom(
  req: Request<unknown, unknown, CreateRoomInput>,
  res: Response<RoomResponseDTO>,
) {
  const room = await roomsService.createRoom(req.user!.id, req.body);

  res.status(201).json(toRoomResponse(room));
}

export async function addMember(
  req: Request<RoomIdParams, unknown, AddRoomMemberInput>,
  res: Response<RoomResponseDTO>,
) {
  const room = await roomsService.addMember(req.user!.id, req.params.id, req.body);

  res.status(201).json(toRoomResponse(room));
}
