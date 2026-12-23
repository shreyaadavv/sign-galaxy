import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signAuthToken,
  type AuthRequest,
} from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/rateLimit.js';
import { Progress } from '../models/Progress.js';
import { User } from '../models/User.js';

export const authRouter = Router();

const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(128),
  dailyGoalMinutes: z.number().int().min(5).max(60).optional(),
  onboarding: z.record(z.string()).optional(),
  guestXp: z.number().int().min(0).max(500).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

function sanitizeUser(u: InstanceType<typeof User>) {
  return {
    id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role,
    dailyGoalMinutes: u.dailyGoalMinutes,
    onboarding: u.onboarding,
    xp: u.xp,
    streak: u.streak,
    lastActiveDate: u.lastActiveDate,
  };
}

authRouter.post('/signup', authRateLimiter, async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid signup fields', details: parsed.error.flatten() });
    return;
  }

  const { name, email, password, dailyGoalMinutes, onboarding, guestXp } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const today = new Date().toISOString().slice(0, 10);

  const user = await User.create({
    name,
    email: normalizedEmail,
    passwordHash,
    role: 'user',
    dailyGoalMinutes: dailyGoalMinutes ?? 10,
    onboarding: onboarding ?? {},
    xp: guestXp ?? 0,
    streak: guestXp && guestXp > 0 ? 1 : 0,
    lastActiveDate: guestXp && guestXp > 0 ? today : null,
  });

  await Progress.create({
    userId: user._id,
    completedLessons: [],
    signReviews: [],
    dailyQuestProgress: { date: today, lessonsToday: 0, signsPractisedToday: 0 },
  });

  const token = signAuthToken({ userId: String(user._id), role: user.role });
  setAuthCookie(res, token);
  res.status(201).json({ user: sanitizeUser(user) });
});

authRouter.post('/login', authRateLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const user = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const match = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!match) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = signAuthToken({ userId: String(user._id), role: user.role });
  setAuthCookie(res, token);
  res.json({ user: sanitizeUser(user) });
});

authRouter.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (req: AuthRequest, res) => {
  const user = await User.findById(req.user!.userId);
  if (!user) {
    clearAuthCookie(res);
    res.status(401).json({ error: 'Session user not found' });
    return;
  }
  res.json({ user: sanitizeUser(user) });
});
