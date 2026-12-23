import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { optionalAuth, requireAuth, type AuthRequest } from '../middleware/auth.js';
import { Recording } from '../models/Recording.js';

export const recordingsRouter = Router();

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'recordings');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const safeExt = path.extname(file.originalname || '.webm').replace(/[^a-z0-9.]/gi, '') || '.webm';
    cb(null, `${crypto.randomBytes(16).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max
});

recordingsRouter.post(
  '/',
  optionalAuth,
  upload.single('video'),
  async (req: AuthRequest, res) => {
    const confirmedText = String(req.body?.confirmedText ?? '').trim();
    const title = String(req.body?.title ?? 'Signed Message').trim().slice(0, 120);
    const expiresInHours = Number(req.body?.expiresInHours ?? 168); // default 7 days

    if (!confirmedText) {
      if (req.file) fs.unlink(req.file.path, () => {});
      res.status(400).json({ error: 'Confirmed text is required before saving or sharing.' });
      return;
    }

    const shareToken = crypto.randomBytes(24).toString('base64url');
    const expiresAt =
      Number.isFinite(expiresInHours) && expiresInHours > 0
        ? new Date(Date.now() + expiresInHours * 60 * 60 * 1000)
        : null;

    const recording = await Recording.create({
      ownerId: req.user?.userId ?? null,
      shareToken,
      title: title || 'Signed Message',
      confirmedText,
      videoFilename: req.file?.filename ?? '',
      mimeType: req.file?.mimetype ?? 'video/webm',
      expiresAt,
      isPublicShare: true,
    });

    res.status(201).json({
      recording: {
        id: String(recording._id),
        shareToken: recording.shareToken,
        title: recording.title,
        confirmedText: recording.confirmedText,
        hasVideo: Boolean(recording.videoFilename),
        expiresAt: recording.expiresAt,
        createdAt: recording.createdAt,
      },
    });
  }
);

recordingsRouter.get('/mine', requireAuth, async (req: AuthRequest, res) => {
  const list = await Recording.find({ ownerId: req.user!.userId })
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    recordings: list.map((r) => ({
      id: String(r._id),
      shareToken: r.shareToken,
      title: r.title,
      confirmedText: r.confirmedText,
      hasVideo: Boolean(r.videoFilename),
      expiresAt: r.expiresAt,
      createdAt: r.createdAt,
    })),
  });
});

recordingsRouter.get('/share/:token', async (req, res) => {
  const rec = await Recording.findOne({ shareToken: req.params.token }).lean();
  if (!rec) {
    res.status(404).json({ error: 'Shared message not found or was deleted.' });
    return;
  }
  if (rec.expiresAt && rec.expiresAt.getTime() < Date.now()) {
    res.status(410).json({ error: 'This shared message link has expired.' });
    return;
  }

  res.json({
    message: {
      title: rec.title,
      confirmedText: rec.confirmedText,
      hasVideo: Boolean(rec.videoFilename),
      videoUrl: rec.videoFilename ? `/api/recordings/video/${rec.shareToken}` : null,
      expiresAt: rec.expiresAt,
      createdAt: rec.createdAt,
    },
  });
});

recordingsRouter.get('/video/:token', async (req, res) => {
  const rec = await Recording.findOne({ shareToken: req.params.token }).lean();
  if (!rec || !rec.videoFilename) {
    res.status(404).json({ error: 'Video not found' });
    return;
  }
  if (rec.expiresAt && rec.expiresAt.getTime() < Date.now()) {
    res.status(410).json({ error: 'Link expired' });
    return;
  }

  const filePath = path.join(UPLOAD_DIR, path.basename(rec.videoFilename));
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Video file missing on disk' });
    return;
  }

  res.setHeader('Content-Type', rec.mimeType || 'video/webm');
  fs.createReadStream(filePath).pipe(res);
});

recordingsRouter.delete('/:id', requireAuth, async (req: AuthRequest, res) => {
  const rec = await Recording.findOne({
    _id: req.params.id,
    ownerId: req.user!.userId,
  });
  if (!rec) {
    res.status(404).json({ error: 'Recording not found' });
    return;
  }

  if (rec.videoFilename) {
    const filePath = path.join(UPLOAD_DIR, path.basename(rec.videoFilename));
    fs.unlink(filePath, () => {});
  }

  await rec.deleteOne();
  res.json({ deleted: true });
});
