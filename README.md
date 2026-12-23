# Sign Galaxy

A 100% visual, sound-independent platform to learn, practise, and communicate in sign language (Indian Sign Language first), guided by an expressive 3D space-explorer robot.

## Folder Structure
- `client/` — React, Vite, TypeScript, Tailwind CSS v4, React Router, React Three Fiber, Drei, GSAP, MediaPipe (`@mediapipe/tasks-vision`), PWA manifest & service worker.
- `server/` — Node.js, Express, MongoDB (Mongoose), JWT in `httpOnly` cookies, bcrypt, Zod validation, rate limiting, Multer uploads.
- `prototype/` — Phase 0 isolated one-word camera prototype (MediaPipe Pose + Hands + DTW).
- `docs/` — [video-storage-cost.md](docs/video-storage-cost.md) and [recognition-accuracy.md](docs/recognition-accuracy.md).

## Key Routes
- `/` — 7-scene GSAP ScrollTrigger Home Page
- `/lab` — Robot Expression Lab (all 20 moods + `setMood(name)`)
- `/onboarding` — 4-step visual onboarding (no account needed)
- `/lesson/first` — First multiple-choice lesson (placeholder videos, no account needed)
- `/auth` — Sign Up / Log In
- `/galaxy` — Galaxy Map (Units = Planets, Lessons = Stars, Constellations, Streak, XP, Daily Quests)
- `/lesson/camera/:lessonSlug` — Camera Lesson with shoulder-aligned Ghost Hands + DTW + ISL Sentence Challenge
- `/review` — Spaced Review of weak signs
- `/message` — Sign a Message (pause-separated single-sign recognition, mandatory review/edit/confirm, private share link)
- `/m/:token` — Public relative view for shared signed messages (video + captions + Hear It, no login needed)
- `/mirror` — Free Mirror Practice
- `/signs` — Supported Signs List (18 seeded signs)
- `/extras/fingerspell` & `/extras/emergency` — Extras
- `/agent` — Talk to Agent (fixed supported phrases, confirmation step, honest uncertainty)
- `/profile` — Settings & Delete Account / Data
- `/admin/add-sign` — **Admin-only** verified sign template recorder

## Running Locally
1. **Backend (`server/`):**
   - Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` (e.g., MongoDB Atlas free tier or local MongoDB) and `JWT_SECRET`.
   - Install & start:
     ```powershell
     cd server
     npm.cmd install
     npm.cmd run dev
     ```
2. **Frontend (`client/`):**
   ```powershell
   cd client
   npm.cmd install
   npm.cmd run dev
   ```
   Open `http://localhost:5174/`.

## Running Tests & Builds
```powershell
cd prototype; npm.cmd test; npm.cmd run build
cd ..\server; npm.cmd test; npm.cmd run build
cd ..\client; npm.cmd test; npm.cmd run build
```

## Notes on Placeholders & Privacy
- Lesson camera video is processed **100% on-device** in the browser; nothing is uploaded during lessons.
- Seeded sign templates and lesson video slots are clearly labelled **Placeholder** until verified ISL signers record real templates via `/admin/add-sign`.
