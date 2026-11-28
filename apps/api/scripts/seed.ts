/**
 * Dev seed: users, rooms, room_members, lessons, assignments.
 * Idempotent — safe to re-run (conflicts on email / invite_code / membership are skipped;
 * lessons are only inserted into a room that has none, assignments are deduped by room + title).
 * Lesson / assignment dates are relative to the day the seed runs, so there are always
 * past and upcoming items.
 * Every seeded user's password is SEED_PASSWORD.
 */
import { hash } from 'bcrypt';
import { pg } from '../src/lib/pg.js';
import { hashString } from '../src/features/auth/utils/hashing.js';

const SEED_PASSWORD = 'password123';

const users = [
  { firstName: 'Anna', lastName: 'Ivanova', email: 'anna.teacher@example.com', role: 'teacher' },
  { firstName: 'Mark', lastName: 'Novak', email: 'mark.teacher@example.com', role: 'teacher' },
  { firstName: 'Liam', lastName: 'Smith', email: 'liam@example.com', role: 'student' },
  { firstName: 'Olivia', lastName: 'Brown', email: 'olivia@example.com', role: 'student' },
  { firstName: 'Noah', lastName: 'Garcia', email: 'noah@example.com', role: 'student' },
  { firstName: 'Emma', lastName: 'Müller', email: 'emma@example.com', role: 'student' },
  { firstName: 'Lucas', lastName: 'Rossi', email: 'lucas@example.com', role: 'student' },
  { firstName: 'Sofia', lastName: 'Petrova', email: 'sofia@example.com', role: 'student' },
] as const;

const rooms = [
  {
    roomName: 'English B1 — Evening group',
    meetingUrl: 'https://meet.example.com/eng-b1',
    owner: 'anna.teacher@example.com',
    inviteCode: 'a1b2c3d4',
    members: ['liam@example.com', 'olivia@example.com', 'noah@example.com'],
  },
  {
    roomName: 'IELTS Speaking prep',
    meetingUrl: null,
    owner: 'anna.teacher@example.com',
    inviteCode: 'e5f6a7b8',
    members: ['olivia@example.com', 'emma@example.com'],
  },
  {
    roomName: 'German A2',
    meetingUrl: 'https://meet.example.com/de-a2',
    owner: 'mark.teacher@example.com',
    inviteCode: 'c9d0e1f2',
    members: ['lucas@example.com', 'sofia@example.com', 'noah@example.com', 'emma@example.com'],
  },
  {
    roomName: 'Private lessons — Sofia',
    meetingUrl: null,
    owner: 'mark.teacher@example.com',
    inviteCode: '3a4b5c6d',
    members: ['sofia@example.com'],
  },
];

// Offsets are Postgres intervals added to today's midnight (server time)
const lessons: {
  room: string;
  startsIn: string;
  duration: string;
  status: 'scheduled' | 'completed' | 'canceled' | 'in_progress';
}[] = [
  { room: 'a1b2c3d4', startsIn: '-14 days 18 hours', duration: '90 minutes', status: 'completed' },
  { room: 'a1b2c3d4', startsIn: '-7 days 18 hours', duration: '90 minutes', status: 'completed' },
  { room: 'a1b2c3d4', startsIn: '-3 days 18 hours', duration: '90 minutes', status: 'canceled' },
  { room: 'a1b2c3d4', startsIn: '2 days 18 hours', duration: '90 minutes', status: 'scheduled' },
  { room: 'a1b2c3d4', startsIn: '9 days 18 hours', duration: '90 minutes', status: 'scheduled' },
  { room: 'e5f6a7b8', startsIn: '-5 days 10 hours', duration: '60 minutes', status: 'completed' },
  { room: 'e5f6a7b8', startsIn: '1 day 10 hours', duration: '60 minutes', status: 'scheduled' },
  { room: 'c9d0e1f2', startsIn: '-10 days 17 hours', duration: '60 minutes', status: 'completed' },
  { room: 'c9d0e1f2', startsIn: '-4 days 17 hours', duration: '60 minutes', status: 'completed' },
  { room: 'c9d0e1f2', startsIn: '3 days 17 hours', duration: '60 minutes', status: 'scheduled' },
  { room: '3a4b5c6d', startsIn: '-2 days 12 hours', duration: '45 minutes', status: 'completed' },
  { room: '3a4b5c6d', startsIn: '5 days 12 hours', duration: '45 minutes', status: 'scheduled' },
];

// Non-draft rows must have title, content, assigned/due dates and max_grade (chk_published_field_not_null)
const assignments: {
  room: string;
  title: string;
  content: string | null;
  status: 'draft' | 'published' | 'closed';
  assignedAgo: string | null;
  dueIn: string | null;
  maxGrade: number | null;
}[] = [
  {
    room: 'a1b2c3d4',
    title: 'Present Perfect vs Past Simple',
    content: 'Complete exercises 1–4 on page 32 and write 5 sentences about your week.',
    status: 'closed',
    assignedAgo: '14 days',
    dueIn: '-7 days',
    maxGrade: 10,
  },
  {
    room: 'a1b2c3d4',
    title: 'Essay: My favourite city',
    content: 'Write 150–200 words describing a city you love. Use at least 5 new adjectives.',
    status: 'published',
    assignedAgo: '3 days',
    dueIn: '4 days',
    maxGrade: 20,
  },
  {
    room: 'a1b2c3d4',
    title: 'Phrasal verbs quiz',
    content: null,
    status: 'draft',
    assignedAgo: null,
    dueIn: null,
    maxGrade: null,
  },
  {
    room: 'e5f6a7b8',
    title: 'Speaking Part 2 — cue card recording',
    content:
      'Record a 2-minute answer to: "Describe a book that changed your mind." Upload the link.',
    status: 'published',
    assignedAgo: '5 days',
    dueIn: '1 day',
    maxGrade: 9,
  },
  {
    room: 'c9d0e1f2',
    title: 'Akkusativ und Dativ',
    content: 'Fill in the correct articles in worksheet 3 (20 sentences).',
    status: 'closed',
    assignedAgo: '10 days',
    dueIn: '-3 days',
    maxGrade: 20,
  },
  {
    room: 'c9d0e1f2',
    title: 'Mein Tagesablauf',
    content: 'Describe your daily routine in 8–10 sentences using separable verbs.',
    status: 'published',
    assignedAgo: '4 days',
    dueIn: '3 days',
    maxGrade: 10,
  },
  {
    room: '3a4b5c6d',
    title: 'Vocabulary review: travel',
    content:
      'Learn the 30 travel words from our last lesson and use 10 of them in a short dialogue.',
    status: 'published',
    assignedAgo: '2 days',
    dueIn: '5 days',
    maxGrade: 10,
  },
];

async function main() {
  const passwordHash = await hash(hashString(SEED_PASSWORD), 10);
  const client = await pg.connect();

  try {
    await client.query('BEGIN');

    for (const u of users) {
      await client.query(
        `
          INSERT INTO users (first_name, last_name, email, password, role, is_verified)
          VALUES ($1, $2, $3, $4, $5, TRUE)
          ON CONFLICT (email) DO NOTHING;
        `,
        [u.firstName, u.lastName, u.email, passwordHash, u.role],
      );
    }

    const { rows } = await client.query<{ id: string; email: string }>(
      `SELECT id, email FROM users WHERE email = ANY($1);`,
      [users.map((u) => u.email)],
    );
    const idByEmail = new Map(rows.map((r) => [r.email, r.id]));

    for (const r of rooms) {
      await client.query(
        `
          INSERT INTO rooms (room_name, meeting_url, owner_id, invite_code)
          SELECT $1, $2, $3::uuid, $4::varchar
          WHERE NOT EXISTS (SELECT 1 FROM rooms WHERE invite_code = $4::varchar);
        `,
        [r.roomName, r.meetingUrl, idByEmail.get(r.owner), r.inviteCode],
      );

      // Owner is a member too, matching createRoom() in rooms.service.ts
      const memberIds = [r.owner, ...r.members].map((e) => idByEmail.get(e));
      await client.query(
        `
          INSERT INTO room_members (user_id, room_id)
          SELECT unnest($1::uuid[]), (SELECT id FROM rooms WHERE invite_code = $2)
          ON CONFLICT (user_id, room_id) DO NOTHING;
        `,
        [memberIds, r.inviteCode],
      );
    }

    const roomRows = await client.query<{ id: string; invite_code: string; owner_id: string }>(
      `SELECT id, invite_code, owner_id FROM rooms WHERE invite_code = ANY($1);`,
      [rooms.map((r) => r.inviteCode)],
    );
    const roomByCode = new Map(roomRows.rows.map((r) => [r.invite_code, r]));

    // Lessons have no natural key, so only seed rooms that don't have any yet
    const { rows: roomsWithLessons } = await client.query<{ room_id: string }>(
      `SELECT DISTINCT room_id FROM lessons WHERE room_id = ANY($1::uuid[]);`,
      [roomRows.rows.map((r) => r.id)],
    );
    const skipLessons = new Set(roomsWithLessons.map((r) => r.room_id));

    for (const l of lessons) {
      const room = roomByCode.get(l.room)!;
      if (skipLessons.has(room.id)) continue;

      const meetingUrl = rooms.find((r) => r.inviteCode === l.room)?.meetingUrl ?? null;
      await client.query(
        `
          INSERT INTO lessons (meeting_url, teacher_id, room_id, scheduled_at, ends_at, status)
          SELECT $1, $2::uuid, $3::uuid, start, start + $5::interval, $6::lesson_status
          FROM (SELECT date_trunc('day', now()) + $4::interval AS start) s;
        `,
        [meetingUrl, room.owner_id, room.id, l.startsIn, l.duration, l.status],
      );
    }

    for (const a of assignments) {
      const room = roomByCode.get(a.room)!;
      await client.query(
        `
          INSERT INTO assignments (title, content, teacher_id, room_id, assigned_at, due_to, status, max_grade)
          SELECT $1::varchar, $2, $3::uuid, $4::uuid,
                 date_trunc('day', now()) - $5::interval,
                 date_trunc('day', now()) + $6::interval + interval '23 hours 59 minutes',
                 $7::assignment_status, $8
          WHERE NOT EXISTS (SELECT 1 FROM assignments WHERE room_id = $4::uuid AND title = $1::varchar);
        `,
        [a.title, a.content, room.owner_id, room.id, a.assignedAgo, a.dueIn, a.status, a.maxGrade],
      );
    }

    await client.query('COMMIT');
    console.log(
      `Seeded ${users.length} users, ${rooms.length} rooms, ${lessons.length} lessons, ` +
        `${assignments.length} assignments. Password for all: ${SEED_PASSWORD}`,
    );
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pg.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
