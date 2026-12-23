# Video Storage & Cost Breakdown (Before Phase 6)

## 1. Where Videos Are Stored
- **Lesson camera footage (Section 6A):** Never uploaded or stored anywhere. Processed 100% on-device in the browser via MediaPipe.
- **Shared signed messages (Section 6B):**
  - **Local / Development:** Stored on disk inside `server/uploads/recordings/` with metadata (`shareToken`, `confirmedText`, `expiresAt`) in MongoDB (`Recording` model).
  - **Production Recommendation — Cloudflare R2 (or AWS S3 / Supabase Storage):** Store `.webm`/`.mp4` blobs in an object bucket and serve via signed/token URLs.

## 2. Estimated Monthly Cost (100–500 Active Users)
Assuming an average 10-second WebM message is **~1.5 MB**:

| Provider | Free Tier | Storage Cost (beyond free) | Bandwidth / Egress Cost | Est. Monthly Cost (500 msgs/mo) |
|---|---|---|---|---|
| **Cloudflare R2** *(Recommended)* | 10 GB storage, 1M writes, 10M reads | \$0.015 / GB-month | **\$0 (Zero egress fee)** | **\$0 / month** (fits free tier) |
| **Supabase Storage** | 1 GB storage, 2 GB egress | \$0.021 / GB-month | \$0.09 / GB | **\$0 – \$25 / month** (Pro if >2 GB egress) |
| **AWS S3** | 5 GB (12-mo free tier) | \$0.023 / GB-month | \$0.09 / GB | **~\$1 – \$3 / month** |

## 3. Cost-Control Rules Built Into Phase 6
- **Auto-expiry:** Shared links default to 7-day expiry (`expiresInHours`), and owners can delete any recording immediately (`DELETE /api/recordings/:id`).
- **25 MB upload cap:** Enforced by Multer on the server.
