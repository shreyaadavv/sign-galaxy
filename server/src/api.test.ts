import { describe, expect, it, vi, beforeEach } from 'vitest';
import request from 'supertest';

// In-memory stores for fast, deterministic Express + JWT + bcrypt + Multer API tests
const usersStore: any[] = [];
const progressStore: any[] = [];
const signsStore: any[] = [];
const recordingsStore: any[] = [];

function makeDoc(obj: any, store: any[]) {
  const doc = {
    ...obj,
    save: vi.fn(async () => doc),
    deleteOne: vi.fn(async () => {
      const idx = store.findIndex((x) => x._id === doc._id);
      if (idx >= 0) store.splice(idx, 1);
    }),
  };
  return doc;
}

vi.mock('./models/User.js', () => ({
  User: {
    findOne: vi.fn(async (q: any) => usersStore.find((u) => u.email === q.email) ?? null),
    findById: vi.fn((id: string) => {
      const u = usersStore.find((x) => String(x._id) === String(id)) ?? null;
      return Object.assign(Promise.resolve(u), { lean: async () => u });
    }),
    create: vi.fn(async (data: any) => {
      const doc = makeDoc({ _id: `u_${usersStore.length + 1}`, ...data }, usersStore);
      usersStore.push(doc);
      return doc;
    }),
    findByIdAndDelete: vi.fn(async (id: string) => {
      const idx = usersStore.findIndex((x) => String(x._id) === String(id));
      if (idx >= 0) usersStore.splice(idx, 1);
    }),
  },
}));

vi.mock('./models/Progress.js', () => ({
  Progress: {
    create: vi.fn(async (data: any) => {
      const doc = makeDoc({ _id: `p_${progressStore.length + 1}`, ...data }, progressStore);
      progressStore.push(doc);
      return doc;
    }),
    findOne: vi.fn((q: any) => {
      const p = progressStore.find((x) => String(x.userId) === String(q.userId)) ?? null;
      return Object.assign(Promise.resolve(p), { lean: async () => p });
    }),
    deleteMany: vi.fn(async (q: any) => {
      for (let i = progressStore.length - 1; i >= 0; i--) {
        if (String(progressStore[i].userId) === String(q.userId)) progressStore.splice(i, 1);
      }
    }),
  },
}));

vi.mock('./models/Unit.js', () => ({
  Unit: {
    find: vi.fn(() => ({
      sort: () => ({
        lean: async () => [
          { slug: 'unit-1-orbit', title: 'First Contact', planetName: 'Aurora Orbit', description: 'Greetings', accentColor: '#FFDD76', order: 1 },
        ],
      }),
    })),
  },
}));

vi.mock('./models/Lesson.js', () => ({
  Lesson: {
    find: vi.fn(() => ({
      sort: () => ({
        lean: async () => [
          { slug: 'lesson-1-greetings', unitSlug: 'unit-1-orbit', title: 'Greetings', order: 1, signSlugs: ['hello'] },
        ],
      }),
    })),
  },
}));

vi.mock('./models/Sign.js', () => ({
  Sign: {
    find: vi.fn(() => ({ sort: () => ({ lean: async () => signsStore }) })),
    findOne: vi.fn((q: any) => ({ lean: async () => signsStore.find((s) => s.slug === q.slug) ?? null })),
    findOneAndUpdate: vi.fn(async (q: any, update: any) => {
      const existing = signsStore.find((s) => s.slug === q.slug);
      if (existing) {
        Object.assign(existing, update);
        return existing;
      }
      const doc = { _id: `s_${signsStore.length + 1}`, ...update };
      signsStore.push(doc);
      return doc;
    }),
  },
}));

vi.mock('./models/Recording.js', () => ({
  Recording: {
    create: vi.fn(async (data: any) => {
      const doc = makeDoc({ _id: `r_${recordingsStore.length + 1}`, createdAt: new Date(), ...data }, recordingsStore);
      recordingsStore.push(doc);
      return doc;
    }),
    find: vi.fn((q: any) => ({
      sort: () => ({
        lean: async () => recordingsStore.filter((r) => String(r.ownerId) === String(q.ownerId)),
      }),
    })),
    findOne: vi.fn((q: any) => {
      const match =
        recordingsStore.find(
          (r) =>
            (q.shareToken && r.shareToken === q.shareToken) ||
            (q._id && String(r._id) === String(q._id) && String(r.ownerId) === String(q.ownerId))
        ) ?? null;
      return Object.assign(Promise.resolve(match), { lean: async () => match });
    }),
    deleteMany: vi.fn(async () => {}),
  },
}));

import { createApp } from './app.js';

const app = createApp();

beforeEach(() => {
  usersStore.length = 0;
  progressStore.length = 0;
  signsStore.length = 0;
  recordingsStore.length = 0;
});

describe('Sign Galaxy API Integration Tests', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('signup, cookie auth, galaxy progress persistence, and delete account work end-to-end', async () => {
    const agent = request.agent(app);

    const signup = await agent.post('/api/auth/signup').send({
      name: 'Shrey',
      email: 'shrey@example.com',
      password: 'Password123!',
      dailyGoalMinutes: 10,
      guestXp: 45,
    });
    expect(signup.status).toBe(201);
    expect(signup.body.user.xp).toBe(45);
    expect(signup.body.user.role).toBe('user');

    const complete = await agent.post('/api/galaxy/complete-lesson').send({
      lessonSlug: 'lesson-1-greetings',
      xpEarned: 30,
      practisedSigns: ['hello'],
    });
    expect(complete.status).toBe(200);
    expect(complete.body.xp).toBe(75);
    expect(complete.body.completedLessons).toContain('lesson-1-greetings');

    const galaxy = await agent.get('/api/galaxy');
    expect(galaxy.status).toBe(200);
    expect(galaxy.body.xp).toBe(75);
    expect(galaxy.body.planets[0].constellationComplete).toBe(true);

    // Non-admin user cannot POST /api/signs
    const forbidden = await agent.post('/api/signs').send({
      slug: 'test-sign',
      word: 'TEST',
      meaning: 'Test',
      template: Array.from({ length: 6 }, (_, i) => ({ t: i * 50, hands: [] })),
    });
    expect(forbidden.status).toBe(403);

    const del = await agent.delete('/api/profile');
    expect(del.status).toBe(200);
    expect(del.body.deleted).toBe(true);

    const meAfter = await agent.get('/api/auth/me');
    expect(meAfter.status).toBe(401);
  });

  it('allows admin to create a sign template on POST /api/signs', async () => {
    const adminAgent = request.agent(app);
    await adminAgent.post('/api/auth/signup').send({
      name: 'Admin User',
      email: 'admin2@example.com',
      password: 'Password123!',
    });
    usersStore[0].role = 'admin';
    await adminAgent.post('/api/auth/login').send({
      email: 'admin2@example.com',
      password: 'Password123!',
    });

    const created = await adminAgent.post('/api/signs').send({
      slug: 'namaste-verified',
      word: 'NAMASTE',
      meaning: 'Respectful greeting',
      category: 'greetings',
      handsCount: 2,
      durationMs: 1200,
      isPlaceholder: false,
      template: Array.from({ length: 6 }, (_, i) => ({
        t: i * 100,
        hands: [[{ x: 0.1, y: 0.1, z: 0 }]],
      })),
    });
    expect(created.status).toBe(201);
    expect(created.body.sign.slug).toBe('namaste-verified');
  });

  it('recordings share link works without login and owner can delete it', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/signup').send({
      name: 'Signer',
      email: 'signer@example.com',
      password: 'Password123!',
    });

    const createRec = await agent
      .post('/api/recordings')
      .field('title', 'For Mom')
      .field('confirmedText', 'HELLO FAMILY WATER')
      .field('expiresInHours', '24');
    expect(createRec.status).toBe(201);
    const token = createRec.body.recording.shareToken;
    const recId = createRec.body.recording.id;

    const pub = await request(app).get(`/api/recordings/share/${token}`);
    expect(pub.status).toBe(200);
    expect(pub.body.message.confirmedText).toBe('HELLO FAMILY WATER');

    const del = await agent.delete(`/api/recordings/${recId}`);
    expect(del.status).toBe(200);

    const pubAfter = await request(app).get(`/api/recordings/share/${token}`);
    expect(pubAfter.status).toBe(404);
  });

  it('agent replies only from fixed phrases and admits uncertainty otherwise', async () => {
    const okReply = await request(app)
      .post('/api/agent/reply')
      .send({ confirmedInput: 'water' });
    expect(okReply.status).toBe(200);
    expect(okReply.body.confident).toBe(true);
    expect(okReply.body.islSigns).toContain('WATER');

    const unsureReply = await request(app)
      .post('/api/agent/reply')
      .send({ confirmedInput: 'quantum physics' });
    expect(unsureReply.status).toBe(200);
    expect(unsureReply.body.confident).toBe(false);
    expect(unsureReply.body.replyText.toLowerCase()).toContain('not sure');
  });
});
