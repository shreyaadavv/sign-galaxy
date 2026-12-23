# Sign Language Platform with a Robot Guide: Master Specification

## 0. Your role and working rules
Act as a senior team: product designer, motion designer, 3D developer, full stack engineer, accessibility specialist and QA. Treat this as a large production project, not a demo.
- The owner is a beginner CSE student. Explain decisions and new code simply.
- First study `robot.glb` and `reference.mp4`. Then deliver: questions, architecture, design system, phase plan. No code until approved.
- Work phase by phase. After each: test in the browser, fix errors, commit, show screenshots or a recording, explain, wait for approval.
- All branding, layouts, artwork and text must be original.
- Never fake a feature. Label placeholders.

## 1. Product
A platform to learn, practise and communicate in sign language (Indian Sign Language first), guided by an expressive robot. Website first, installable app (PWA) later. For Deaf and hard-of-hearing users and hearing learners. Nothing depends on sound.

## 2. Theme: the robot's galaxy
The robot is a little space explorer, so the whole product is its galaxy. Learning = travelling: units are planets, lessons are stars, finishing a unit draws a constellation.

| Token | Colour | Use |
|---|---|---|
| space | `#0E1230` | main background |
| panel | `#1A2048` | cards, sheets |
| shell | `#F8F8FA` | text (matches robot body) |
| visor | `#FFDD76` | primary buttons with dark text, highlights (matches robot glow) |
| copper | `#EABCA6` | secondary accent (matches robot metal) |
| aurora | `#4FD1B5` | correct answers |
| mars | `#FF7A66` | mistakes, hearts |

- Flat, solid colours and crisp hand-made illustration. No purple-blue gradient washes, blurry blobs, glass cards or emoji icons.
- Stars in 3 depth layers that move at different speeds.
- Fonts: Bricolage Grotesque (headings), Atkinson Hyperlegible (body).
- Chunky buttons with a solid bottom edge that press down.
- Short, warm, playful copy.

## 3. Home page: a scroll journey
Use GSAP ScrollTrigger. Each scene reacts to scroll position and reverses on scroll up.
1. **Launch:** robot floats in front of a small planet; heading, "Start your journey" and "I already have an account". On load, floating hand-sign tiles burst out around the robot.
2. **Orbit:** robot travels down the page; a button appears in the sticky header once the hero leaves.
3. **Why learn:** alternating text and illustration; illustrations assemble as they enter.
4. **How it works:** section pins; learn, record and talk screens rotate through as the user scrolls.
5. **Zero gravity:** phones, sign tiles, planets and stars drift at different depths; the robot dives behind one screen and pops out of another.
6. **Landing:** robot peeks up from the horizon of a planet, eyes following the cursor, with the final button.
7. Footer.

Keep it smooth (target 60 fps on a mid-range phone) and give a calm version for `prefers-reduced-motion`.

## 4. The robot
### 4.1 Rig
Pivots: `Robot_Root`, `Torso_Pivot`, `Head_Pivot`, `Shoulder_Pivot_L/R`, `Boot_Pivot_L/R`. No built-in animations or morph targets.

### 4.2 Face system
Hide `Face_Eye_L`, `Face_Eye_R`, `Face_Smile` and draw the face with code (canvas texture) on the face screen, keeping the warm glow. This allows **big glossy eyes with two or three white sparkle highlights**, eyebrows, many mouth shapes, blinking, pupils that follow the cursor, and smooth morphing between expressions.

### 4.3 Expressions
| Name | Trigger | Face | Body |
|---|---|---|---|
| idle | default | soft eyes, blinks | float |
| hello | greeting | big sparkly eyes, open smile | wave |
| excited | start of journey | huge star sparkles | bounce |
| curious | question shown | one brow up | head tilt |
| listening | user choosing | pupils follow pointer | lean in |
| noting | answer saved | happy closed eyes | writes on a small tablet |
| thinking | processing | eyes up, small mouth | slow sway |
| scanning | camera on | ring-shaped eyes | still |
| cheer | correct | arched eyes, wide grin | spin, arms up |
| superstar | streak | star eyes | loop in the air |
| proud | unit done | closed smile | chest out |
| encourage | wrong answer | soft eyes | arm forward |
| oops | error | swirl eyes | wobble |
| sad | leaving a lesson | teary sparkle eyes, frown | droop |
| confused | sign not recognised | uneven eyes, "?" | shrug |
| surprised | reward | round eyes, "o" mouth | jump back |
| cheeky | playful line | half-closed eyes | confident tilt |
| wink | tip | one eye closed | point |
| love | favourite or thanks | heart eyes | gentle hug motion |
| sleepy | inactivity | closed eyes, "z" | slow bob |

Provide `setMood(name)` and an **expression lab** page with a button for every mood, for approval.

The robot has mitten hands: it never performs signs.

### 4.4 Loading screens
The robot orbits a tiny planet, or tumbles slowly in zero gravity, or juggles stars. Show a verified sign language fact underneath. Never show a plain spinner.

## 5. User journey
1. Loading, then robot intro in two speech bubbles.
2. One question per screen with progress bar, Back, speech bubble and Continue: how did you find us (skippable), why are you learning, how much do you know, daily goal (show what it achieves in a week).
3. Start from zero or take a level test.
4. First lesson before sign up: "Which sign means ...?" with three signer videos, hearts, Skip and Check.
5. Celebration, then sign up to save progress.
6. Home: galaxy map of planets and stars, streak, XP, daily quests.

## 6. Core features
- **Learn:** signer video, slow motion, replay, meaning in text, spaced review of weak signs.
- **Mirror practice:** signer video beside own camera.
- **Record:** permission explainer, countdown, record, replay, retake, save, delete, private library.
- **Talk to agent:** sign, confirm the recognised word, reply as signer video plus captions. Text input always available. Admit uncertainty.
- **Extras:** fingerspell your name, emergency phrases.
- **Profile:** progress, goals, settings, delete account and data.

## 6A. Core feature: camera lesson (learn by doing)
Opens when the user taps "Learn sign language" and picks a lesson.

Flow per word:
1. Camera opens full screen (mirrored), after a plain-text permission explainer.
2. The word appears at the top.
3. **Ghost hands** (one or two, as the sign needs) move on top of the camera view, showing the sign in a loop. Controls: replay, slow motion, show signer video (face and body matter too).
4. "Your turn": a 3-2-1 countdown, ghost hands fade to a faint guide, the user signs.
5. The app compares the movement. Pass: robot cheers, next word unlocks. Not yet: say what to fix (hand shape, position or movement), only if it was really measured. After three tries offer "practise slowly" or "skip for now"; skipped words return later.

After 3 to 4 words comes a **sentence challenge**: those words are signed one after another in correct ISL order (ISL grammar differs from English). The current word is highlighted and each tick advances it. The robot celebrates the full sentence.

Implementation:
- Ghost hands are never hand-invented. Record a verified signer, extract landmarks with MediaPipe, store them as frames (`Sign.template`) and replay them on a canvas over the video.
- Scale and align the ghost hands to the user's shoulders and hand size.
- Match the user's landmark sequence to the template after normalising position and size, using dynamic time warping. Tune pass thresholds with several people.
- Build an internal "add a sign" page to record templates.
- Process video on the device; do not upload camera footage in lessons.
- First milestone: one word working end to end, then 4 words and 1 sentence.

## 6B. Core feature: sign a message (record, interpret, send)
For a signer who cannot speak and wants to send a message to a relative.

Layout: desktop has the robot on the left and the camera on the right; phone has the camera on top and the robot below.
1. Countdown, then the user signs. The camera shows hand tracking so they can see they are in frame.
2. As each supported sign is recognised, its word appears in the robot's speech bubble and the robot's mouth moves. Voice (browser `speechSynthesis`) has an on/off switch; text is always shown.
3. On stop, the robot shows the whole message. The user **must review, edit and confirm** it.
4. Send or share: the original video plus the confirmed text as captions. The relative opens a private link and can watch, read, or tap "hear it", with no account needed.

Rules:
- Unrecognised signs show as "[not understood]". Never guess or fill in meaning.
- State clearly that the interpretation covers only listed signs and may be wrong. Not for medical or emergency use.
- The user can always type the message instead. Sending the video never depends on recognition.
- Links are hard to guess, can expire, and the owner can delete them.

## 7. Engineering
- Client: React, Vite, TypeScript, Tailwind, React Router, React Three Fiber, drei, GSAP
- Server: Node, Express, MongoDB, validated REST API, JWT in httpOnly cookies, hashed passwords, rate limiting
- Camera and tracking: `getUserMedia`, `MediaRecorder`, MediaPipe (hands, face, pose)
- Models: User, Unit, Lesson, Sign, Progress, Recording
- Folders: `client/`, `server/`; secrets in `.env`, never committed
- Lazy-load 3D and videos; fallback image if WebGL fails
- Tests for API and lesson logic; browser checks at 375px, 768px, 1440px

## 8. Recognition and content
Start with 15 to 20 supported signs, listed in the UI. Plan data collection and accuracy testing first and report honest results. Never generate or invent signs. Use only verified videos the owner has permission to use.

## 9. Phases
Before Phase 1, build a throwaway prototype of section 6A for one word, because it is the riskiest part.

| Phase | Deliverable | Done when |
|---|---|---|
| 1 | Design system and expression lab | every mood approved |
| 2 | Home page scroll journey | smooth on phone and desktop |
| 3 | Onboarding and first lesson | full flow works without account |
| 4 | Auth and galaxy map | progress survives refresh |
| 5 | Camera lesson (section 6A) and review | one word, then 4 words and a sentence pass end to end |
| 6 | Sign a message (section 6B) | record, confirm text, share a private link |
| 7 | Free mirror practice and wider recognition | accuracy reported |
| 8 | Agent | unsure cases handled |
| 9 | Polish, PWA, deploy | accessibility check, README |
