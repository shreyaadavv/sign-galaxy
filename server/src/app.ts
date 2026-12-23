import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { apiRateLimiter } from './middleware/rateLimit.js';
import { agentRouter } from './routes/agent.js';
import { authRouter } from './routes/auth.js';
import { galaxyRouter } from './routes/galaxy.js';
import { profileRouter } from './routes/profile.js';
import { recordingsRouter } from './routes/recordings.js';
import { signsRouter } from './routes/signs.js';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5174',
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use('/api', apiRateLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'sign-galaxy-api' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/galaxy', galaxyRouter);
  app.use('/api/profile', profileRouter);
  app.use('/api/signs', signsRouter);
  app.use('/api/recordings', recordingsRouter);
  app.use('/api/agent', agentRouter);

  return app;
}
