# Sign Recognition & Accuracy Report (Phase 7)

## Current Dataset Status
- **18 supported signs** are seeded in the database (`hello`, `thank-you`, `please`, `sorry`, `i-me`, `you`, `water`, `food`, `home`, `help`, `yes`, `no`, `good`, `family`, `friend`, `doctor`, `hospital`, `stop`).
- All 18 seeded templates are **currently labelled `[Placeholder]`** (`isPlaceholder: true`) until verified ISL signers record real templates via `/admin/add-sign`.

## Algorithm & Thresholds
- **Landmarks:** MediaPipe `HandLandmarker` (21 points/hand) + `PoseLandmarker` (shoulders 11 & 12).
- **Normalisation:** Wrist-centered & palm-scaled for hand shape (60% weight) + shoulder-midpoint & shoulder-width normalised wrist trajectory (40% weight).
- **Matching:** Dynamic Time Warping (DTW) with `passThreshold = 0.58` (lessons) and `0.56` (paused message recognition).

## Honest Accuracy Status
- **Unit-tested synthetic precision:** `100%` pass on exact/scaled template replay; `0%` false-pass on missing or unrelated hand positions (`dtw.test.ts`).
- **Multi-person real ISL accuracy:** **Pending real-signer data collection.** Do not claim real-world ISL accuracy percentages until at least 3–5 signers record verified templates via `/admin/add-sign` and are evaluated across varied lighting.
