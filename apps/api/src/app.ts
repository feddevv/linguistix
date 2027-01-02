import express, { json, type Express } from 'express';
import { router as authRouter } from './features/auth/auth.route.js';
import { router as roomsRouter } from './features/rooms/rooms.route.js';
import { router as userRouter } from './features/user/user.route.js';
import { globalErrorHandler } from './middlewares/errors.js';
import swaggerUi from 'swagger-ui-express';
import fs from 'node:fs';
import YAML from 'yaml';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import { readAuthUser } from './middlewares/auth.js';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redisClient } from './lib/redis.js';
import cors from 'cors';

export const app: Express = express();

// Middlewares
app.use(json());
app.use(cookieParser());

app.set('trust proxy', 1);

// CORS
if (!process.env.FRONTEND_URL) throw new Error('FRONTEND_URL is not set');
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));

// Rate Limiting
// Server-rendered profile requests share an IP. Only verified users get their own quota.
app.get('/api/me', (req, _res, next) => {
  const user = readAuthUser(req);
  if (user) req.user = user;
  next();
});

const limiter = rateLimit({
  keyGenerator: (req) => (req.user ? `me:${req.user.id}` : ipKeyGenerator(req.ip!)),
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { errorCode: 'REQUEST_LIMIT', message: 'Too many requests' },
  store: new RedisStore({
    prefix: 'rl:global:',
    sendCommand: (...args: string[]) => redisClient.sendCommand(args),
  }),
});
app.use(limiter);

// Swagger UI
if (process.env.NODE_ENV === 'dev') {
  const filePath = path.resolve(process.cwd(), 'docs/api/openapi.yaml');
  const spec = fs.readFileSync(filePath, 'utf-8');
  const parsedSpec = YAML.parse(spec);
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(parsedSpec));
}

// Routers
app.use('/api', authRouter);
app.use('/api', roomsRouter);
app.use('/api', userRouter);

// Global Error Handler
app.use(globalErrorHandler);
