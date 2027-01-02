import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../../app.js';
import { pg } from '../../../lib/pg.js';
import { seedUser } from '../../auth/tests/utils/seeds.js';
import { clearRefreshTokens, clearThrottling, loginAs } from '../../auth/tests/utils/utils.js';

vi.mock('../../../lib/transporter.ts', () => ({
  transporter: { sendMail: () => {} },
}));

function getMe(accessToken?: string) {
  const req = request(app).get('/api/me');
  if (accessToken) req.set('Cookie', `accessToken=${accessToken}`);
  return req;
}

async function cleanup() {
  await clearThrottling();
  await clearRefreshTokens();
  await pg.query('TRUNCATE TABLE users CASCADE;');
}

beforeEach(cleanup);
afterAll(async () => {
  await cleanup();
  await pg.end();
});

describe('GET /api/me', () => {
  describe('happy path', () => {
    it.each(['student', 'teacher'])('returns only public profile fields for a %s', async (role) => {
      const user = await seedUser({ role });
      const { accessToken } = await loginAs(user);

      const res = await getMe(accessToken).expect(200).expect('Cache-Control', 'no-store');

      expect(res.body).toEqual({
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role,
          isVerified: false,
        },
      });
    });

    it('allows a user without a role', async () => {
      const user = await seedUser();
      await pg.query('UPDATE users SET role = NULL WHERE id = $1', [user.id]);
      const { accessToken } = await loginAs(user);

      const res = await getMe(accessToken).expect(200);

      expect(res.body.user).toMatchObject({ id: user.id, role: null });
    });

    it('returns the current profile when the account changed after login', async () => {
      const user = await seedUser();
      const { accessToken } = await loginAs(user);
      const email = 'new@example.com';
      await pg.query(
        "UPDATE users SET email = $1, role = 'teacher', is_verified = TRUE WHERE id = $2",
        [email, user.id],
      );

      const res = await getMe(accessToken).expect(200);

      expect(res.body.user).toMatchObject({
        id: user.id,
        email,
        role: 'teacher',
        isVerified: true,
      });
    });
  });

  describe('rate limits', () => {
    it('isolates verified users from each other and the shared IP quota', async () => {
      const first = await loginAs(await seedUser());
      const second = await loginAs(await seedUser({ email: 'second@example.com' }));

      for (let i = 0; i < 100; i++) await getMe(first.accessToken).expect(200);
      const limited = await getMe(first.accessToken).expect(429);
      expect(limited.body.errorCode).toBe('REQUEST_LIMIT');
      await getMe(second.accessToken).expect(200);
      await getMe().expect(401);
    });

    it('counts invalid and missing tokens against the same IP limit', async () => {
      const { accessToken } = await loginAs(await seedUser());
      await clearThrottling();
      for (let i = 0; i < 100; i++) await getMe(`invalid-${i}`).expect(401);
      await getMe().expect(429);
      await getMe(accessToken).expect(200);
    });
  });

  describe('authentication', () => {
    it('rejects a missing access token', async () => {
      const res = await getMe().expect(401);
      expect(res.body.errorCode).toBe('UNAUTHORIZED');
    });

    it('rejects an invalid access token', async () => {
      const res = await getMe('invalid').expect(401);
      expect(res.body.errorCode).toBe('INVALID_TOKEN');
    });

    it('rejects an expired access token', async () => {
      const { id, email, role } = await seedUser();
      const token = jwt.sign({ id, email, role }, process.env.SECRET_KEY!, { expiresIn: -1 });

      const res = await getMe(token).expect(401);
      expect(res.body.errorCode).toBe('INVALID_TOKEN');
    });
  });

  it('returns 404 when the account was deleted after login', async () => {
    const user = await seedUser();
    const { accessToken } = await loginAs(user);
    await pg.query('DELETE FROM users WHERE id = $1', [user.id]);

    const res = await getMe(accessToken).expect(404);
    expect(res.body.errorCode).toBe('USER_NOT_FOUND');
  });
});
