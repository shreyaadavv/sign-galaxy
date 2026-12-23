import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { Lesson } from '../models/Lesson.js';
import { Progress } from '../models/Progress.js';
import { Unit } from '../models/Unit.js';
import { User } from '../models/User.js';

export const galaxyRouter = Router();

galaxyRouter.get('/', requireAuth, async (req: AuthRequest, res) => {
  const [units, lessons, progress, user] = await Promise.all([
    Unit.find().sort({ order: 1 }).lean(),
    Lesson.find().sort({ order: 1 }).lean(),
    Progress.findOne({ userId: req.user!.userId }).lean(),
    User.findById(req.user!.userId).lean(),
  ]);

  const completed = new Set(progress?.completedLessons ?? []);
  const today = new Date().toISOString().slice(0, 10);
  const dailyQuest =
    progress?.dailyQuestProgress?.date === today
      ? progress.dailyQuestProgress
      : { date: today, lessonsToday: 0, signsPractisedToday: 0 };

  const planets = units.map((u) => {
    const unitLessons = lessons
      .filter((l) => l.unitSlug === u.slug)
      .map((l) => ({
        slug: l.slug,
        title: l.title,
        order: l.order,
        signSlugs: l.signSlugs,
        sentenceChallenge: l.sentenceChallenge,
        completed: completed.has(l.slug),
      }));

    const constellationComplete =
      unitLessons.length > 0 && unitLessons.every((l) => l.completed);

    return {
      slug: u.slug,
      title: u.title,
      planetName: u.planetName,
      description: u.description,
      accentColor: u.accentColor,
      order: u.order,
      constellationComplete,
      lessons: unitLessons,
    };
  });

  res.json({
    xp: user?.xp ?? 0,
    streak: user?.streak ?? 0,
    dailyGoalMinutes: user?.dailyGoalMinutes ?? 10,
    dailyQuest,
    planets,
  });
});

const completeSchema = z.object({
  lessonSlug: z.string().min(1),
  xpEarned: z.number().int().min(5).max(150).default(25),
  practisedSigns: z.array(z.string()).default([]),
});

galaxyRouter.post('/complete-lesson', requireAuth, async (req: AuthRequest, res) => {
  const parsed = completeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid lesson completion payload' });
    return;
  }

  const { lessonSlug, xpEarned, practisedSigns } = parsed.data;
  const userId = req.user!.userId;
  const today = new Date().toISOString().slice(0, 10);

  const [user, progress] = await Promise.all([
    User.findById(userId),
    Progress.findOne({ userId }),
  ]);
  if (!user || !progress) {
    res.status(404).json({ error: 'User progress not found' });
    return;
  }

  if (!progress.completedLessons.includes(lessonSlug)) {
    progress.completedLessons.push(lessonSlug);
  }

  if (progress.dailyQuestProgress.date !== today) {
    progress.dailyQuestProgress = {
      date: today,
      lessonsToday: 1,
      signsPractisedToday: practisedSigns.length,
    };
  } else {
    progress.dailyQuestProgress.lessonsToday += 1;
    progress.dailyQuestProgress.signsPractisedToday += practisedSigns.length;
  }

  // Upsert spaced-review entries for practised signs
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  for (const signSlug of practisedSigns) {
    const existing = progress.signReviews.find((r) => r.signSlug === signSlug);
    if (existing) {
      existing.attempts += 1;
      existing.passes += 1;
      existing.strength = Math.min(5, existing.strength + 1);
      existing.nextReviewAt = tomorrow;
    } else {
      progress.signReviews.push({
        signSlug,
        strength: 2,
        nextReviewAt: tomorrow,
        attempts: 1,
        passes: 1,
      });
    }
  }

  // Update streak & XP
  user.xp += xpEarned;
  if (user.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    user.streak = user.lastActiveDate === yesterday ? user.streak + 1 : 1;
    user.lastActiveDate = today;
  }

  await Promise.all([progress.save(), user.save()]);
  res.json({
    xp: user.xp,
    streak: user.streak,
    completedLessons: progress.completedLessons,
    dailyQuest: progress.dailyQuestProgress,
  });
});

galaxyRouter.get('/reviews', requireAuth, async (req: AuthRequest, res) => {
  const progress = await Progress.findOne({ userId: req.user!.userId }).lean();
  const reviews = (progress?.signReviews ?? []).sort(
    (a, b) => a.strength - b.strength
  );
  res.json({ reviews });
});

const reviewResultSchema = z.object({
  signSlug: z.string().min(1),
  passed: z.boolean(),
});

galaxyRouter.post('/review-result', requireAuth, async (req: AuthRequest, res) => {
  const parsed = reviewResultSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid review result' });
    return;
  }

  const progress = await Progress.findOne({ userId: req.user!.userId });
  if (!progress) {
    res.status(404).json({ error: 'Progress not found' });
    return;
  }

  const { signSlug, passed } = parsed.data;
  const entry = progress.signReviews.find((r) => r.signSlug === signSlug);
  const hours = passed ? 24 : 4;
  const nextDate = new Date(Date.now() + hours * 60 * 60 * 1000);

  if (entry) {
    entry.attempts += 1;
    if (passed) {
      entry.passes += 1;
      entry.strength = Math.min(5, entry.strength + 1);
    } else {
      entry.strength = Math.max(0, entry.strength - 1);
    }
    entry.nextReviewAt = nextDate;
  } else {
    progress.signReviews.push({
      signSlug,
      strength: passed ? 2 : 0,
      nextReviewAt: nextDate,
      attempts: 1,
      passes: passed ? 1 : 0,
    });
  }

  await progress.save();
  res.json({ reviews: progress.signReviews });
});
