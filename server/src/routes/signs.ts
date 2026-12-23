import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, requireAuth, type AuthRequest } from '../middleware/auth.js';
import { Sign } from '../models/Sign.js';

export const signsRouter = Router();

signsRouter.get('/', async (_req, res) => {
  const signs = await Sign.find().sort({ category: 1, word: 1 }).lean();
  res.json({ signs });
});

signsRouter.get('/:slug', async (req, res) => {
  const sign = await Sign.findOne({ slug: req.params.slug }).lean();
  if (!sign) {
    res.status(404).json({ error: 'Sign not found' });
    return;
  }
  res.json({ sign });
});

const createSignSchema = z.object({
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  word: z.string().trim().min(1).max(60),
  meaning: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(40).default('custom'),
  handsCount: z.union([z.literal(1), z.literal(2)]).default(1),
  durationMs: z.number().int().min(300).max(8000).default(1500),
  isPlaceholder: z.boolean().default(false),
  template: z
    .array(
      z.object({
        t: z.number(),
        hands: z.array(
          z.array(
            z.object({
              x: z.number(),
              y: z.number(),
              z: z.number(),
            })
          )
        ),
      })
    )
    .min(5),
});

/**
 * Admin-only endpoint to add or update a verified Sign.template.
 */
signsRouter.post('/', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const parsed = createSignSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid sign template', details: parsed.error.flatten() });
    return;
  }

  const data = parsed.data;
  const sign = await Sign.findOneAndUpdate(
    { slug: data.slug },
    {
      ...data,
      createdBy: req.user!.userId,
    },
    { upsert: true, new: true }
  );

  res.status(201).json({ sign });
});
