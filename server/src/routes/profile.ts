import { Router } from 'express';
import { z } from 'zod';
import { clearAuthCookie, requireAuth, type AuthRequest } from '../middleware/auth.js';
import { Progress } from '../models/Progress.js';
import { Recording } from '../models/Recording.js';
import { User } from '../models/User.js';

export const profileRouter = Router();

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  dailyGoalMinutes: z.number().int().min(5).max(60).optional(),
});

profileRouter.patch('/', requireAuth, async (req: AuthRequest, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile update' });
    return;
  }

  const user = await User.findById(req.user!.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  if (parsed.data.name) user.name = parsed.data.name;
  if (parsed.data.dailyGoalMinutes) {
    user.dailyGoalMinutes = parsed.data.dailyGoalMinutes;
  }

  await user.save();
  res.json({
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      dailyGoalMinutes: user.dailyGoalMinutes,
      xp: user.xp,
      streak: user.streak,
    },
  });
});

profileRouter.delete('/', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  await Promise.all([
    Progress.deleteMany({ userId }),
    Recording.deleteMany({ ownerId: userId }),
    User.findByIdAndDelete(userId),
  ]);
  clearAuthCookie(res);
  res.json({ deleted: true });
});
