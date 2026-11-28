import { describe, it, beforeEach, afterAll, expect, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../../app.js';
import { pg } from '../../../lib/pg.js';
import { clearRefreshTokens, clearThrottling, loginAs } from '../../auth/tests/utils/utils.js';
import { seedUser } from '../../auth/tests/utils/seeds.js';

vi.mock('../../../lib/transporter.ts', () => ({
  transporter: { sendMail: () => {} },
}));

type LessonStatus = 'scheduled' | 'completed' | 'canceled' | 'in_progress';

const TIMESTAMP = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(\.\d+)?$/;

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

async function seedRoom(
  accessToken: string,
  body: { roomName: string; meetingUrl?: string; users?: string[] },
) {
  const res = await request(app)
    .post('/api/rooms')
    .set('Cookie', `accessToken=${accessToken}`)
    .send(body)
    .expect(201);
  return res.body.room as { id: string; ownerId: string; inviteCode: string };
}

/** `startsIn` / `duration` are Postgres intervals relative to now(), e.g. '2 days', '-1 hour'. */
async function seedLesson(
  room: { id: string; ownerId: string },
  startsIn: string,
  { duration = '1 hour', status = 'scheduled' }: { duration?: string; status?: LessonStatus } = {},
) {
  const { rows } = await pg.query<{ id: string }>(
    `
      INSERT INTO lessons (teacher_id, room_id, scheduled_at, ends_at, status)
      SELECT $1::uuid, $2::uuid, start, start + $4::interval, $5::lesson_status
      FROM (SELECT now() + $3::interval AS start) s
      RETURNING id;
    `,
    [room.ownerId, room.id, startsIn, duration, status],
  );
  return rows[0]!.id;
}

async function seedDraftAssignment(room: { id: string; ownerId: string }, title: string) {
  await pg.query('INSERT INTO assignments (title, teacher_id, room_id) VALUES ($1, $2, $3);', [
    title,
    room.ownerId,
    room.id,
  ]);
}

function getRoom(id: string, accessToken?: string) {
  const req = request(app).get(`/api/rooms/${id}`);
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

describe('GET /api/rooms/:id', () => {
  describe('happy path', () => {
    it('returns the full room to its owner', async () => {
      const { teacher, accessToken } = await seedTeacher();
      const { student } = await seedStudent(1);
      const room = await seedRoom(accessToken, {
        roomName: 'B2 English',
        meetingUrl: 'https://meet.example.com/abc-defg-hij',
        users: [student.id],
      });
      const lessonId = await seedLesson(room, '2 days', { duration: '90 minutes' });

      const res = await getRoom(room.id, accessToken).expect(200).expect('Content-Type', /json/);

      expect(res.body).toEqual({
        room: {
          id: room.id,
          roomName: 'B2 English',
          meetingUrl: 'https://meet.example.com/abc-defg-hij',
          ownerId: teacher.id,
          inviteCode: room.inviteCode,
          createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
          myRole: 'owner',
          owner: { id: teacher.id, firstName: 'Teacher1', lastName: 'Test' },
          membersCount: 2,
          lessonsCount: 1,
          assignmentsCount: 0,
          nextLesson: {
            lessonId,
            scheduledAt: expect.stringMatching(TIMESTAMP),
            endsAt: expect.stringMatching(TIMESTAMP),
          },
        },
      });
    });

    it('returns myRole member and hides the invite code from a member', async () => {
      const { teacher, accessToken: teacherToken } = await seedTeacher();
      const { student, accessToken } = await seedStudent(1);
      const room = await seedRoom(teacherToken, { roomName: 'B2 English', users: [student.id] });

      const res = await getRoom(room.id, accessToken).expect(200);

      expect(res.body.room).toEqual(
        expect.objectContaining({
          id: room.id,
          ownerId: teacher.id,
          inviteCode: null,
          myRole: 'member',
          membersCount: 2,
        }),
      );
    });

    it('returns integer counts for lessons, assignments and members', async () => {
      const { accessToken } = await seedTeacher();
      const { student: s1 } = await seedStudent(1);
      const { student: s2 } = await seedStudent(2);
      const room = await seedRoom(accessToken, { roomName: 'B2 English', users: [s1.id, s2.id] });
      await seedLesson(room, '-7 days', { status: 'completed' });
      await seedLesson(room, '-3 days', { status: 'canceled' });
      await seedLesson(room, '2 days');
      await seedDraftAssignment(room, 'Quiz 1');
      await seedDraftAssignment(room, 'Quiz 2');

      const res = await getRoom(room.id, accessToken).expect(200);

      expect(res.body.room).toEqual(
        expect.objectContaining({ membersCount: 3, lessonsCount: 3, assignmentsCount: 2 }),
      );
    });

    it('does not count lessons and assignments of other rooms', async () => {
      const { accessToken } = await seedTeacher();
      const room = await seedRoom(accessToken, { roomName: 'Mine' });
      const other = await seedRoom(accessToken, { roomName: 'Other' });
      await seedLesson(other, '1 day');
      await seedDraftAssignment(other, 'Quiz');

      const res = await getRoom(room.id, accessToken).expect(200);

      expect(res.body.room).toEqual(
        expect.objectContaining({ lessonsCount: 0, assignmentsCount: 0, nextLesson: null }),
      );
    });
  });

  describe('next lesson', () => {
    it('is null when the room has no lessons', async () => {
      const { accessToken } = await seedTeacher();
      const room = await seedRoom(accessToken, { roomName: 'B2 English' });

      const res = await getRoom(room.id, accessToken).expect(200);

      expect(res.body.room.nextLesson).toBeNull();
    });

    it('is null when every lesson is in the past', async () => {
      const { accessToken } = await seedTeacher();
      const room = await seedRoom(accessToken, { roomName: 'B2 English' });
      await seedLesson(room, '-2 days', { status: 'completed' });

      const res = await getRoom(room.id, accessToken).expect(200);

      expect(res.body.room.nextLesson).toBeNull();
    });

    it('is the soonest upcoming lesson, not the latest', async () => {
      const { accessToken } = await seedTeacher();
      const room = await seedRoom(accessToken, { roomName: 'B2 English' });
      await seedLesson(room, '9 days');
      const soonest = await seedLesson(room, '2 days');
      await seedLesson(room, '5 days');

      const res = await getRoom(room.id, accessToken).expect(200);

      expect(res.body.room.nextLesson.lessonId).toBe(soonest);
    });

    it('includes a lesson that has started but not ended', async () => {
      const { accessToken } = await seedTeacher();
      const room = await seedRoom(accessToken, { roomName: 'B2 English' });
      const ongoing = await seedLesson(room, '-30 minutes', {
        duration: '1 hour',
        status: 'in_progress',
      });
      await seedLesson(room, '1 day');

      const res = await getRoom(room.id, accessToken).expect(200);

      expect(res.body.room.nextLesson.lessonId).toBe(ongoing);
    });

    it.each<LessonStatus>(['canceled', 'completed'])(
      'skips an upcoming %s lesson',
      async (status) => {
        const { accessToken } = await seedTeacher();
        const room = await seedRoom(accessToken, { roomName: 'B2 English' });
        await seedLesson(room, '1 day', { status });
        const next = await seedLesson(room, '3 days');

        const res = await getRoom(room.id, accessToken).expect(200);

        expect(res.body.room.nextLesson.lessonId).toBe(next);
      },
    );

    it('never returns a lesson from another room', async () => {
      const { accessToken } = await seedTeacher();
      const room = await seedRoom(accessToken, { roomName: 'Mine' });
      const other = await seedRoom(accessToken, { roomName: 'Other' });
      // The other room has lessons both before and after ours, so a missing room filter
      // is caught whatever the sort order.
      await seedLesson(other, '1 day');
      const mine = await seedLesson(room, '3 days');
      await seedLesson(other, '5 days');

      const res = await getRoom(room.id, accessToken).expect(200);

      expect(res.body.room.nextLesson.lessonId).toBe(mine);
    });
  });

  describe('not found', () => {
    it('returns 404 ROOM_NOT_FOUND for an unknown room', async () => {
      const { accessToken } = await seedTeacher();

      const res = await getRoom(crypto.randomUUID(), accessToken).expect(404);

      expect(res.body).toEqual({
        errorCode: 'ROOM_NOT_FOUND',
        message: "This room doesn't exist",
      });
    });

    it('returns the same 404 to a user who is not a member', async () => {
      const { accessToken: ownerToken } = await seedTeacher(1);
      const { accessToken: outsiderToken } = await seedTeacher(2);
      const room = await seedRoom(ownerToken, { roomName: 'B2 English' });

      const res = await getRoom(room.id, outsiderToken).expect(404);

      expect(res.body).toEqual({
        errorCode: 'ROOM_NOT_FOUND',
        message: "This room doesn't exist",
      });
    });
  });

  describe('validation', () => {
    it('returns 400 VALIDATION_ERROR for a malformed room id', async () => {
      const { accessToken } = await seedTeacher();

      const res = await getRoom('not-a-uuid', accessToken).expect(400);

      expect(res.body).toEqual({ errorCode: 'VALIDATION_ERROR', message: 'Invalid room id' });
    });
  });

  describe('authentication', () => {
    it('returns 401 UNAUTHORIZED without an access token', async () => {
      const res = await getRoom(crypto.randomUUID()).expect(401);

      expect(res.body).toEqual({ errorCode: 'UNAUTHORIZED', message: expect.any(String) });
    });

    it('returns 401 INVALID_TOKEN for a malformed token', async () => {
      const res = await getRoom(crypto.randomUUID(), 'not-a-jwt').expect(401);

      expect(res.body.errorCode).toBe('INVALID_TOKEN');
    });
  });
});
