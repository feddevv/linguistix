import { describe, it, beforeEach, afterAll, expect, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../app.js';
import { pg } from '../../../lib/pg.js';
import { clearRefreshTokens, clearThrottling, loginAs } from '../../auth/tests/utils/utils.js';
import { seedUser } from '../../auth/tests/utils/seeds.js';

vi.mock('../../../lib/transporter.ts', () => ({
  transporter: { sendMail: () => {} },
}));

const endpoint = '/api/rooms';

async function seedTeacher(n = 1) {
  const teacher = await seedUser({
    firstName: `Teacher${n}`,
    lastName: 'Test',
    email: `teacher${n}@example.com`,
    password: 'cobol-forever-1959',
    role: 'teacher',
  });
  const { accessToken } = await loginAs(teacher);
  return { teacher, accessToken };
}

async function seedStudent(n: number) {
  const student = await seedUser({
    firstName: `Student${n}`,
    lastName: 'Test',
    email: `student${n}@example.com`,
    role: 'student',
  });
  const { accessToken } = await loginAs(student);
  return { student, accessToken };
}

async function seedRoom(accessToken: string, body: { roomName: string; users?: string[] }) {
  const res = await request(app)
    .post('/api/rooms')
    .set('Cookie', `accessToken=${accessToken}`)
    .send(body)
    .expect(201);
  return res.body.room as { id: string; ownerId: string; inviteCode: string };
}

function listRooms(accessToken?: string) {
  const req = request(app).get(endpoint);
  if (accessToken) req.set('Cookie', `accessToken=${accessToken}`);
  return req;
}

beforeEach(async () => {
  await clearThrottling();
  await clearRefreshTokens();
  await pg.query('TRUNCATE TABLE users CASCADE;');
});

afterAll(async () => {
  await clearRefreshTokens();
  await pg.query('TRUNCATE TABLE users CASCADE;');
  await pg.end();
});

describe('GET /api/rooms', () => {
  describe('happy path', () => {
    it('returns an empty array for a user with no rooms', async () => {
      const { accessToken } = await seedStudent(1);

      const res = await listRooms(accessToken).expect(200).expect('Content-Type', /json/);

      expect(res.body).toEqual({ rooms: [] });
    });

    it('returns an owned room with myRole owner and the invite code', async () => {
      const { teacher, accessToken } = await seedTeacher();
      const { student: s1 } = await seedStudent(1);
      const { student: s2 } = await seedStudent(2);
      const room = await seedRoom(accessToken, { roomName: 'B2 English', users: [s1.id, s2.id] });

      const res = await listRooms(accessToken).expect(200);

      expect(res.body).toEqual({
        rooms: [
          {
            id: room.id,
            roomName: 'B2 English',
            meetingUrl: null,
            inviteCode: room.inviteCode,
            createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
            myRole: 'owner',
            membersCount: 3,
            owner: { id: teacher.id, firstName: 'Teacher1', lastName: 'Test' },
          },
        ],
      });
    });

    it('returns a joined room with myRole member and no invite code', async () => {
      const { teacher, accessToken: teacherToken } = await seedTeacher();
      const { student, accessToken } = await seedStudent(1);
      const room = await seedRoom(teacherToken, { roomName: 'B2 English', users: [student.id] });

      const res = await listRooms(accessToken).expect(200);

      expect(res.body.rooms).toEqual([
        expect.objectContaining({
          id: room.id,
          inviteCode: null,
          myRole: 'member',
          membersCount: 2,
          owner: { id: teacher.id, firstName: 'Teacher1', lastName: 'Test' },
        }),
      ]);
    });

    it('returns only rooms the user belongs to, newest first', async () => {
      const { accessToken: t1Token } = await seedTeacher(1);
      const { accessToken: t2Token } = await seedTeacher(2);
      const { student, accessToken } = await seedStudent(1);

      const older = await seedRoom(t1Token, { roomName: 'Older', users: [student.id] });
      await seedRoom(t1Token, { roomName: 'Not mine' });
      const newer = await seedRoom(t2Token, { roomName: 'Newer', users: [student.id] });

      const res = await listRooms(accessToken).expect(200);

      expect(res.body.rooms.map((r: { id: string }) => r.id)).toEqual([newer.id, older.id]);
    });

    it('lists rooms for both owned and joined rooms of a teacher', async () => {
      const { teacher: t1, accessToken: t1Token } = await seedTeacher(1);
      const { accessToken: t2Token } = await seedTeacher(2);

      const owned = await seedRoom(t1Token, { roomName: 'Owned' });
      const joined = await seedRoom(t2Token, { roomName: 'Joined', users: [t1.id] });

      const res = await listRooms(t1Token).expect(200);

      expect(res.body.rooms.map((r: { id: string; myRole: string }) => [r.id, r.myRole])).toEqual([
        [joined.id, 'member'],
        [owned.id, 'owner'],
      ]);
    });
  });

  describe('authentication', () => {
    it('returns 401 UNAUTHORIZED without an access token', async () => {
      const res = await listRooms().expect(401);

      expect(res.body).toEqual({ errorCode: 'UNAUTHORIZED', message: expect.any(String) });
    });

    it('returns 401 INVALID_TOKEN for a malformed token', async () => {
      const res = await listRooms('not-a-jwt').expect(401);

      expect(res.body.errorCode).toBe('INVALID_TOKEN');
    });
  });
});
