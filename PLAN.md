# Sign Galaxy — Updated Master Plan

Approved with the following 6 updates:
1. **Phase 0 (Camera Prototype)** uses **MediaPipe Pose + Hands** so ghost hands align to the user's shoulders (`left_shoulder`, `right_shoulder`). Any built-in test sign is explicitly labelled **`[PLACEHOLDER TEST SIGN - NOT REAL ISL]`**.
2. **"Add a Sign" (`/admin/add-sign`)** is **admin-only** (role-gated on both server and client).
3. **Sign a Message (Phase 6)**: first version recognises **one sign at a time with pauses between signs** — does not claim continuous translation.
4. **Agent (Phase 8)**: replies **only from a fixed list of supported phrases**.
5. **Videos & Level Test**: until verified signer videos exist, use **clearly labelled placeholders**. **Level test comes later** (deferred from initial Phase 3).
6. **Before Phase 6**: present a **video storage & cost breakdown** (Cloudflare R2, S3, Supabase Storage, etc.) for approval before building recording uploads.

---

## Phase 0: One-Word Camera Prototype (Current)
- **Goal:** Prove the riskiest part (Section 6A) in an isolated Vite + TypeScript prototype.
- **What will be built:**
  - Mirrored webcam (`getUserMedia`, on-device only, zero video upload).
  - **MediaPipe Hands + Pose** (`@mediapipe/tasks-vision`: `HandLandmarker` + `PoseLandmarker`) running on-device.
  - **Ghost Hands Overlay** aligned and scaled to the user's live shoulder width (`Pose` landmarks 11 & 12) and shoulder midpoint, with **Replay**, **Slow Motion (0.5x)**, and **Show Guide** controls.
  - **Placeholder Test Sign** (`WAVE_TEST — [PLACEHOLDER TEST SIGN - NOT REAL ISL]`) + **Record 1 Sign Template** tool so a real signer can record and test their own 1-word template immediately.
  - **3-2-1 Countdown** -> faint ghost guide -> user signs -> **Dynamic Time Warping (DTW)** normalised to shoulder width & wrist origin -> Pass / Try Again with measured feedback.
- **Files:** `prototype/package.json`, `prototype/index.html`, `prototype/vite.config.ts`, `prototype/src/main.ts`, `prototype/src/vision.ts`, `prototype/src/ghostHands.ts`, `prototype/src/dtw.ts`, `prototype/src/placeholderSign.ts`, `prototype/src/style.css`
- **Done when:** Camera opens, Pose + Hands track smoothly, ghost hands scale to shoulders, and DTW passes when repeating the recorded/placeholder sign and fails on unrelated movement.

## Phase 1: Design System, 3D Robot Rig & Expression Lab
- **What will be built:** React + Vite + TypeScript + Tailwind + React Three Fiber + Drei app in `client/`. Sign Galaxy design tokens (`#0E1230`, `#1A2048`, `#F8F8FA`, `#FFDD76`, `#EABCA6`, `#4FD1B5`, `#FF7A66`), Bricolage Grotesque + Atkinson Hyperlegible fonts, 3-layer starfield, chunky buttons, WebGL fallback, loading screens, `robot.glb` rig + Canvas Face System + `setMood(name)` + `/lab` Expression Lab with all 20 expressions.
- **Files:** `client/src/styles/tokens.css`, `client/src/components/ui/*`, `client/src/components/robot/*`, `client/src/pages/ExpressionLab.tsx`
- **Done when:** All 20 moods on `/lab` look great and are approved.

## Phase 2: Home Page Scroll Journey
- **What will be built:** GSAP ScrollTrigger 7-section scroll journey (Launch, Orbit, Why learn, How it works, Zero gravity, Landing, Footer) with reverse on scroll-up and `prefers-reduced-motion` calm mode.
- **Files:** `client/src/pages/HomePage.tsx`, `client/src/components/home/*`
- **Done when:** Smooth 60fps on `375px`, `768px`, and `1440px`.

## Phase 3: Onboarding & First Lesson (No Account Required)
- **What will be built:** Loading -> 2 intro speech bubbles -> 4 onboarding questions (with progress bar, Back, Continue) -> Start from zero (Level test deferred to a later update) -> First lesson ("Which sign means ...?" using **clearly labelled placeholder videos** until verified signer videos are added, hearts, Skip, Check) -> Celebration -> Sign up prompt.
- **Files:** `client/src/pages/Onboarding.tsx`, `client/src/pages/FirstLesson.tsx`, `client/src/components/lesson/*`
- **Done when:** Complete flow works without login and without sound.

## Phase 4: Backend, Auth, Database & Galaxy Map
- **What will be built:** Node + Express + MongoDB (`server/`). Models: `User` (with `role: 'user' | 'admin'`), `Unit`, `Lesson`, `Sign`, `Progress`, `Recording`. JWT in `httpOnly` cookies, bcrypt, rate limiting, validation. Galaxy Map (`/galaxy`) with planets, stars, constellations, streak, XP, daily quests, and Profile (`/profile`) with Delete Account & Data.
- **Files:** `server/src/*`, `client/src/pages/AuthPage.tsx`, `GalaxyMap.tsx`, `ProfilePage.tsx`
- **Done when:** Progress survives refresh; API tests pass; delete account cleans all user data.

## Phase 5: Full Camera Lesson (Section 6A), Admin Sign Recorder & Spaced Review
- **What will be built:** Full-screen camera lesson integrated into the app (4 words + 1 ISL grammar sentence challenge), spaced review of weak signs, and **Admin-only "Add a Sign" (`/admin/add-sign`)** page protected by `role === 'admin'` on both server and client.
- **Files:** `client/src/pages/CameraLesson.tsx`, `client/src/pages/AddSignTemplate.tsx`, `client/src/pages/ReviewPage.tsx`, `client/src/lib/vision/*`, `server/src/routes/signs.ts`
- **Done when:** 1 word, then 4 words + 1 sentence pass end-to-end; non-admin users cannot access `/admin/add-sign`.

---
> **Storage & Cost Checkpoint (Before Phase 6):**
> Before starting Phase 6, we will present exact video storage options (e.g., Cloudflare R2 vs AWS S3 vs Supabase Storage) with free-tier limits and estimated monthly costs for approval.
---

## Phase 6: Sign a Message (Section 6B)
- **What will be built:** Desktop (robot left, camera right) / Mobile (camera top, robot bottom) layout. User **pauses between signs** and the app recognises **one sign at a time** (no continuous translation claimed). Live speech bubble + mouth movement + optional `speechSynthesis`. `[not understood]` for unknown signs, mandatory review/edit/confirm, private unguessable expiring share link (`/m/:token`) with video + captions + "Hear it" (no login needed for relative).
- **Files:** `client/src/pages/SignMessage.tsx`, `client/src/pages/SharedMessageView.tsx`, `server/src/routes/recordings.ts`
- **Done when:** Record -> pause-separated recognition -> edit/confirm -> private link works in incognito.

## Phase 7: Free Mirror Practice, Extras & Wider Recognition
- **What will be built:** 15–20 verified ISL signs + Supported Signs list, Mirror Practice (`/mirror`), Fingerspell Your Name, Emergency Phrases, and multi-person accuracy report (`docs/recognition-accuracy.md`).
- **Done when:** All 15–20 signs work and honest accuracy metrics are documented.

## Phase 8: Talk to Agent
- **What will be built:** Sign -> confirm word -> agent replies **only from a fixed list of supported phrases** (placeholder/verified signer video + captions). Text input always available; admits uncertainty when unsure.
- **Files:** `client/src/pages/TalkToAgent.tsx`, `server/src/routes/agent.ts`
- **Done when:** Fixed-phrase replies, confirmation step, and uncertain fallback work cleanly.

## Phase 9: Testing, Accessibility, PWA & Deployment
- **What will be built:** Full unit/API/E2E test suite, accessibility & no-sound audit, `375px`/`768px`/`1440px` verification, PWA manifest + service worker, `README.md`, and deployment.
- **Done when:** All tests pass, Lighthouse checks are green, and deployed app is verified.
