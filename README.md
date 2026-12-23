<div align="center">

# 🚀 Sign Galaxy

**A 100% visual, sound-independent platform to learn, practise, and communicate in Indian Sign Language (ISL), guided by an expressive 3D space-explorer robot.**

![React](https://img.shields.io/badge/React-18-1A2048?style=for-the-badge&logo=react&logoColor=FFDD76)
![TypeScript](https://img.shields.io/badge/TypeScript-5-1A2048?style=for-the-badge&logo=typescript&logoColor=4FD1B5)
![Three.js](https://img.shields.io/badge/Three.js-R3F-1A2048?style=for-the-badge&logo=threedotjs&logoColor=F8F8FA)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose%20%2B%20Hands-1A2048?style=for-the-badge&logo=google&logoColor=EABCA6)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-1A2048?style=for-the-badge&logo=mongodb&logoColor=4FD1B5)

<br />

<img src="docs/images/hero.png" alt="Sign Galaxy Hero — 3D Robot Guide and Floating Sign Tiles" width="820" />

</div>

---

## ✨ Visual Tour

<div align="center">
  <p><strong>Robot Expression Lab (20 Moods + Cursor Eye Tracking)</strong></p>
  <img src="docs/images/expression-lab.png" alt="Expression Lab with 3D Robot in Love Mood" width="560" />
</div>

---

## 🌌 Core Features

- **Expressive 3D Robot Guide (`/lab`):** Custom `robot.glb` rig with a live HTML5 Canvas face system supporting **20 moods**, cursor-following eyes, blinking, and a 2D SVG fallback if WebGL is unavailable.
- **7-Scene Scroll Journey (`/`):** Built with GSAP ScrollTrigger (`prefers-reduced-motion` friendly).
- **Zero-Account Onboarding & Starter Lesson (`/onboarding`, `/lesson/first`):** Try the first visual lesson immediately without creating an account.
- **Galaxy Map (`/galaxy`):** Units are planets, lessons are stars, and completing a unit draws a constellation. Tracks XP, streaks, and daily quests.
- **On-Device Camera Lessons (`/lesson/camera/:lessonSlug`):** Uses **MediaPipe Pose + Hands** to scale **Ghost Hands** to your shoulders, evaluates movement with **Dynamic Time Warping (DTW)**, and finishes with an **ISL grammar sentence challenge** — zero lesson video leaves your device.
- **Sign a Message (`/message`, `/m/:token`):** Pause between signs for single-sign recognition, review/edit/confirm captions, and generate an expiring private share link for relatives (no login needed to watch or tap *"Hear It"*).
- **Mirror Practice & Extras (`/mirror`, `/signs`, `/extras/fingerspell`, `/extras/emergency`):** Side-by-side practice, 18 seeded signs, fingerspelling, and emergency phrase cards.
- **Talk to Agent (`/agent`):** Fixed-phrase conversational practice with a mandatory sign confirmation step and honest uncertainty handling.
- **Admin-Only Sign Recorder (`/admin/add-sign`):** Role-gated tool to record verified ISL landmarks directly into MongoDB.

---

## 📁 Project Structure

```text
sign_galaxy/
├── client/      # React, Vite, Tailwind v4, React Three Fiber, GSAP, MediaPipe, PWA
├── server/      # Node.js, Express, MongoDB (Mongoose), JWT cookies, Zod, Multer
├── prototype/   # Phase 0 isolated one-word camera prototype
└── docs/        # Storage/cost breakdown, accuracy report, and README images
```

---

## 🛠️ Running Locally

1. **Backend (`server/`):**
   - Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and `JWT_SECRET`.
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

---

## 🧪 Tests & Builds

```powershell
cd prototype; npm.cmd test; npm.cmd run build
cd ..\server; npm.cmd test; npm.cmd run build
cd ..\client; npm.cmd test; npm.cmd run build
```

---

## 🔒 Privacy & Content Note

- Lesson camera footage is processed **100% on-device** in the browser.
- Seeded sign templates and lesson video slots are clearly labelled **Placeholder** until verified ISL signers record real templates via `/admin/add-sign`.
- See [docs/video-storage-cost.md](docs/video-storage-cost.md) and [docs/recognition-accuracy.md](docs/recognition-accuracy.md) for architecture details.
