export const home = {
  brand: 'Linguistix',
  login: 'Log in',
  register: 'Get Started',
  headline: 'Language lessons without the messenger chaos.',
  introduction:
    'One calm workspace for teachers and students to manage lessons, scheduled meets, and assignments—instead of digging through chat threads.',
  create: 'Create a Room',
  learn: 'See how it works',
  invitation: 'Start your first Room in under a minute.',
  offer: 'Free for independent language teachers and their students. No credit card required.',
  createFree: 'Create a Room Free',
  copyright: '© 2026 Linguistix. All rights reserved.',
  features: 'Features',
  footer: ['Privacy', 'Terms', 'Contact'],
};

export const room = {
  name: 'B2 Spanish Conversation',
  owner: 'Teacher · Owner',
  student: 'Student: Mateo Álvarez',
  upcoming: 'Next Upcoming Meet',
  duration: '50 min',
  topic: 'Subjunctive Mood Review',
  time: 'Thu, Nov 28 · 16:00 – 16:50',
  availability: 'Video room ready',
  join: 'Join Meet',
  heading: 'Recent Lessons & Assignments',
  count: '3 active',
  lessons: [
    {
      title: 'Lesson 14: Imperfect vs. Preterite',
      details: 'Nov 25 · Grammar notes & 3 audio drills',
      status: 'Due Tomorrow',
      tone: 'warning',
    },
    {
      title: 'Lesson 13: Idioms in Everyday Madrid',
      details: 'Nov 21 · 18-term vocabulary deck',
      status: 'Submitted',
      tone: 'success',
    },
    {
      title: 'Lesson 12: Conditional Requests',
      details: 'Nov 18 · Written dialogue review',
      status: 'Reviewed',
      tone: 'secondary',
    },
  ],
} as const;

export const features = {
  heading: 'Built for focused 1-on-1 and small-group teaching.',
  introduction:
    'Everything a teacher and student need to stay aligned between sessions, without scattered links or lost files.',
  rooms: {
    title: 'Dedicated Rooms with Clear Roles',
    description:
      'Give every student or cohort their own quiet Room. Teachers act as Owner to publish lessons and schedules, while students join as Member to submit work.',
    teacher: 'Elena Rostova',
    owner: 'Owner · Teacher',
    student: 'Mateo Álvarez',
    member: 'Member · Student',
  },
  scheduling: {
    title: 'Built-in Meet Scheduling',
    description:
      'Pin the next live session at the top of the Room with automatic reminders and one-click join links.',
    reminder: 'Reminder · In 2 hours',
    start: 'Thu, Nov 28 · 16:00',
  },
  feed: {
    title: 'Structured Lessons & Assignments in One Feed',
    description:
      'Every lesson note, audio drill, and homework task lives in chronological order—with clear status badges so nothing slips between classes.',
    assignments: [
      { title: 'Oral Recording: Past Tense Story', status: 'Submitted', tone: 'success' },
      { title: 'Workbook Exercise 4B: Prepositions', status: 'Due Tomorrow', tone: 'warning' },
    ],
  },
} as const;
