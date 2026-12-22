import { redisClient } from '../../../lib/redis.js';
import { verificationCooldownKey } from '../utils/cooldown.js';
import { describe, it, beforeEach, afterAll, expect, vi } from 'vitest';
import request from 'supertest';
import { compare } from 'bcrypt';
import type { RegisterInput } from '@repo/shared';
import { app } from '../../../app.js';
import { pg } from '../../../lib/pg.js';
import { UserRepo } from '../../user/user.repository.js';
import { clearThrottling, UUID_REGEX } from './utils/utils.js';
import { hashString } from '../utils/hashing.js';
import { expectErrorBody } from './utils/expects.js';
import { emailQueue } from '../../../jobs/queues/email.queue.js';

const ENDPOINT = '/api/auth/register';

vi.mock('../../../jobs/queues/email.queue.ts', () => ({
  emailQueue: { add: vi.fn() },
}));
const addToQueueMock = vi.mocked(emailQueue.add);

function buildUser(overrides: Partial<Record<keyof RegisterInput, unknown>> = {}) {
  return {
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada.lovelace@example.com',
    password: 'correct-horse-battery',
    confirmPassword: 'correct-horse-battery',
    role: 'student',
    ...overrides,
  };
}

function register(body: unknown) {
  return request(app)
    .post(ENDPOINT)
    .send(body as object);
}

// Builds a syntactically valid email of exactly `length` characters.
function emailOfLength(length: number) {
  const suffix = '@example.com';
  return 'a'.repeat(length - suffix.length) + suffix;
}

beforeEach(async () => {
  addToQueueMock.mockReset();
  await clearThrottling();
  await pg.query('TRUNCATE TABLE users CASCADE;');
});

afterAll(async () => {
  await pg.query('TRUNCATE TABLE users CASCADE;');
  await pg.end();
});

describe('POST /api/auth/register', () => {
  describe('happy path', () => {
    it('returns 201 with the public user contract', async () => {
      const user = buildUser();

      const res = await register(user).expect(201).expect('Content-Type', /json/);

      expect(res.body).toEqual({
        user: {
          id: expect.stringMatching(UUID_REGEX),
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
        },
      });
    });

    it('never exposes the password or its hash in the response', async () => {
      const user = buildUser();

      const res = await register(user).expect(201);

      expect(res.body.user).not.toHaveProperty('password');
      expect(res.body.user).not.toHaveProperty('passwordHash');
    });

    it('persists the user with a bcrypt hash instead of the plain-text password', async () => {
      const user = buildUser();

      const res = await register(user).expect(201);
      const row = await UserRepo.findUserByEmail(user.email as string);

      expect(row).toBeDefined();
      expect(row!.id).toBe(res.body.user.id);
      expect(row!.firstName).toBe(user.firstName);
      expect(row!.lastName).toBe(user.lastName);
      expect(row!.role).toBe(user.role);
      expect(row!.password).not.toBe(user.password);

      const sha256hash = hashString(user.password as string);
      expect(await compare(sha256hash, row!.password!)).toBe(true);
    });
  });

  describe('duplicate email', () => {
    it('returns 409 when the email is already registered', async () => {
      const user = buildUser();
      await register(user).expect(201);

      const res = await register(user).expect(409);

      expectErrorBody(res.body, 'User with this email already exists');
      expect(await UserRepo.countUsers()).toBe(1);
    });

    it('returns 409 even when all other fields differ', async () => {
      await register(buildUser()).expect(201);

      const res = await register(
        buildUser({
          firstName: 'Grace',
          lastName: 'Hopper',
          password: 'another-password',
          confirmPassword: 'another-password',
          role: 'teacher',
        }),
      ).expect(409);

      expectErrorBody(res.body, 'User with this email already exists');
      expect(await UserRepo.countUsers()).toBe(1);
    });

    it('treats emails as case-insensitive when checking uniqueness', async () => {
      await register(buildUser({ email: 'ada.lovelace@example.com' })).expect(201);

      const res = await register(buildUser({ email: 'Ada.Lovelace@Example.COM' })).expect(409);

      expectErrorBody(res.body, 'User with this email already exists');
      expect(await UserRepo.countUsers()).toBe(1);
    });
  });

  describe('invalid payloads', () => {
    it.each<[string, keyof RegisterInput, string]>([
      ['firstName', 'firstName', 'First name is required'],
      ['lastName', 'lastName', 'Last name is required'],
      ['email', 'email', 'Email is required'],
      ['password', 'password', 'Password is required'],
      ['confirmPassword', 'confirmPassword', 'Password confirmation is required'],
      ['role', 'role', 'Role is required'],
    ])('returns 400 when %s is missing', async (_, field, message) => {
      const user = buildUser();
      delete (user as Record<string, unknown>)[field];

      const res = await register(user).expect(400).expect('Content-Type', /json/);

      expectErrorBody(res.body, message);
      expect(await UserRepo.countUsers()).toBe(0);
    });

    it.each<[string, Record<string, unknown>, string]>([
      ['firstName is a number', { firstName: 12345 }, 'First name should be a string'],
      ['lastName is an object', { lastName: { name: 'x' } }, 'Last name should be a string'],
      ['password is a number', { password: 12345678 }, 'Password should be a string'],
      [
        'confirmPassword is a number',
        { confirmPassword: 12345678 },
        'Password confirmation should be a string',
      ],
      [
        "password and confirm password don't match",
        { password: '123123123', confirmPassword: '123123123123' },
        "Passwords don't match",
      ],
      ['email is a number', { email: 12345 }, 'Invalid email format'],
      ['email has no @', { email: 'not-an-email' }, 'Invalid email format'],
      ['email has no domain', { email: 'ada@' }, 'Invalid email format'],
      ['email has no TLD', { email: 'ada@example' }, 'Invalid email format'],
      ['email contains spaces', { email: 'ada lovelace@example.com' }, 'Invalid email format'],
      ['role is unknown', { role: 'admin' }, "Role 'admin' doesn't exist"],
      ['role has wrong casing', { role: 'Teacher' }, "Role 'Teacher' doesn't exist"],
      ['firstName is blank', { firstName: '' }, 'First name should be at least 2 characters long'],
      [
        'firstName is whitespace only',
        { firstName: '     ' },
        'First name should be at least 2 characters long',
      ],
      ['lastName is blank', { lastName: '' }, 'Last name should be at least 2 characters long'],
    ])('returns 400 when %s', async (_, overrides, message) => {
      const res = await register(buildUser(overrides)).expect(400);

      expectErrorBody(res.body, message);
      expect(await UserRepo.countUsers()).toBe(0);
    });

    it('returns 400 for null field values', async () => {
      const res = await register(buildUser({ email: null })).expect(400);

      expectErrorBody(res.body);
      expect(await UserRepo.countUsers()).toBe(0);
    });

    it('returns 400 for an empty JSON object', async () => {
      const res = await register({}).expect(400);

      expectErrorBody(res.body);
      expect(await UserRepo.countUsers()).toBe(0);
    });

    it('returns 400 when no body is sent', async () => {
      const res = await request(app).post(ENDPOINT).expect(400);

      expectErrorBody(res.body);
      expect(await UserRepo.countUsers()).toBe(0);
    });
  });

  describe('edge cases', () => {
    describe('password length boundaries', () => {
      it('accepts a password of exactly 6 characters (minimum)', async () => {
        const password = 'a'.repeat(6);

        await register(buildUser({ password, confirmPassword: password })).expect(201);

        const row = await UserRepo.findUserByEmail('ada.lovelace@example.com');
        const sha256hash = hashString(password);
        expect(await compare(sha256hash, row!.password!)).toBe(true);
      });

      it('rejects a password of 5 characters', async () => {
        const res = await register(
          buildUser({ password: 'a'.repeat(5), confirmPassword: 'a'.repeat(5) }),
        ).expect(400);

        expectErrorBody(res.body, 'Password should be at least 6 characters long');
        expect(await UserRepo.countUsers()).toBe(0);
      });

      it('rejects a password that only reaches 6 characters through surrounding whitespace', async () => {
        const res = await register(
          buildUser({ password: '  abc  ', confirmPassword: '  abc  ' }),
        ).expect(400);

        expectErrorBody(res.body, 'Password should be at least 6 characters long');
        expect(await UserRepo.countUsers()).toBe(0);
      });

      it('accepts a password of exactly 255 characters (maximum)', async () => {
        await register(
          buildUser({ password: 'a'.repeat(255), confirmPassword: 'a'.repeat(255) }),
        ).expect(201);

        expect(await UserRepo.countUsers()).toBe(1);
      });

      it('rejects a password of 256 characters', async () => {
        const res = await register(
          buildUser({ password: 'a'.repeat(256), confirmPassword: 'a'.repeat(256) }),
        ).expect(400);

        expectErrorBody(res.body, 'Password should not exceed 255 characters');
        expect(await UserRepo.countUsers()).toBe(0);
      });
    });

    describe('name length boundaries', () => {
      it('accepts names of exactly 2 characters (minimum)', async () => {
        const res = await register(buildUser({ firstName: 'Al', lastName: 'Li' })).expect(201);

        expect(res.body.user.firstName).toBe('Al');
        expect(res.body.user.lastName).toBe('Li');
      });

      it('rejects a 1-character first name', async () => {
        const res = await register(buildUser({ firstName: 'A' })).expect(400);

        expectErrorBody(res.body, 'First name should be at least 2 characters long');
      });

      it('accepts names of exactly 100 characters (maximum)', async () => {
        const name = 'a'.repeat(100);

        const res = await register(buildUser({ firstName: name, lastName: name })).expect(201);

        expect(res.body.user.firstName).toBe(name);
        expect(res.body.user.lastName).toBe(name);
      });

      it('rejects a 101-character last name with 400 instead of a database error', async () => {
        const res = await register(buildUser({ lastName: 'a'.repeat(101) })).expect(400);

        expectErrorBody(res.body, 'Last name should not exceed 100 characters');
        expect(await UserRepo.countUsers()).toBe(0);
      });

      it('rejects name with the length of 1 but with whitespaces', async () => {
        await register(buildUser({ firstName: '  A  ', lastName: '\tLovelace\n' })).expect(400);
        expect(await UserRepo.countUsers()).toBe(0);
      });
    });

    describe('email length boundaries', () => {
      it('accepts an email of exactly 255 characters (maximum)', async () => {
        const email = emailOfLength(255);

        const res = await register(buildUser({ email })).expect(201);

        expect(res.body.user.email).toBe(email);
      });

      it('rejects an email of 256 characters with 400 instead of a database error', async () => {
        const res = await register(buildUser({ email: emailOfLength(256) })).expect(400);

        expectErrorBody(res.body, 'Email should not exceed 255 characters');
        expect(await UserRepo.countUsers()).toBe(0);
      });
    });

    describe('extra unexpected fields', () => {
      it('does not allow the client to choose the user id', async () => {
        const forcedId = '00000000-0000-7000-8000-000000000000';

        const res = await register({ ...buildUser(), id: forcedId }).expect(201);

        expect(res.body.user.id).not.toBe(forcedId);
        const user = await UserRepo.findUserById(forcedId);
        expect(user).toBeNull();
      });
    });

    describe('email verification list', () => {
      it('adds an email job to the task queue', async () => {
        const res = await register(buildUser()).expect(201);

        expect(addToQueueMock).toHaveBeenCalledWith(
          'email-verification',
          expect.objectContaining({
            email: res.body.user.email,
            verificationToken: expect.any(String),
          }),
        );
      });

      it('blocks resends until the registration cooldown expires', async () => {
        const email = 'ada.lovelace@example.com';
        const key = verificationCooldownKey(email);
        await redisClient.SET(key, '1', { expiration: { type: 'EX', value: 10 } });
        await register(buildUser({ email })).expect(201);

        const ttl = await redisClient.TTL(key);
        expect(ttl).toBeGreaterThan(50);
        expect(ttl).toBeLessThanOrEqual(60);
        const lookup = await request(app)
          .post('/api/auth/verification-cooldown')
          .send({ email })
          .expect(200);
        expect(lookup.body.retryAfter).toBeGreaterThan(0);
        expect(lookup.body.retryAfter).toBeLessThanOrEqual(ttl);

        const resend = () => request(app).post('/api/auth/resend-verification').send({ email });
        const blocked = await resend().expect(429);
        expect(blocked.body.errorCode).toBe('COOLDOWN');
        expect(addToQueueMock).toHaveBeenCalledTimes(1);

        await redisClient.DEL(key);
        await resend().expect(200);
        expect(addToQueueMock).toHaveBeenCalledTimes(2);
      });

      it('creates a user even though the error occurs when sending the list', async () => {
        addToQueueMock.mockRejectedValueOnce(new Error('Unknown'));
        const email = 'ada.lovelace@example.com';
        await register(buildUser({ email })).expect(500);
        expect(await redisClient.EXISTS(verificationCooldownKey(email))).toBe(0);

        expect(await UserRepo.countUsers()).toBe(1);
      });
    });
  });
});
