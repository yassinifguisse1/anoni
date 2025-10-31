
# Anon Feedback Polls — MVP Brief for Cursor (React Native + IAP)

> **Purpose:** Build a cross‑platform app for teens (16+) to collect **anonymous poll votes (2–4 options)** and **anonymous short comments** from friends via a shareable profile link (Instagram bio/Stories). Recipients can **unlock** certain feedback items and **hints** using **coins** (Apple/Google IAP). **Identity reveal is NOT in MVP** for safety & store policy reasons; consider only as a **post‑MVP** feature with explicit author consent and legal review.

---

## 1) Non‑negotiables (MVP)
- Age gate **16+** at onboarding.
- Anonymous by default: store only **hashed** fingerprints (no raw device ID/IP).
- Polls: **2–4 options**, expiry **24/48/72h**.
- One vote **per device per poll**.
- Coins via **Apple/Google IAP** (RevenueCat or `react-native-iap`). Use **Stripe Checkout only** for **web fallback** (not inside native app for digital goods).
- **Moderation v1**: keyword filter + report/block + queue.
- **Deep links**: Universal Links (iOS) + App Links (Android); mobile‑web fallback `/u/[handle]`.
- Polish + English localization.

> ⚠️ **Identity reveal** behind pay is **excluded in MVP** (risk of store rejection & safety issues). Use **unlockable hints** (e.g., sentiment, top words) instead. Post‑MVP consider **author‑consented reveal** only.

---

## 2) Tech Stack
**Client:** React Native (Expo), TypeScript, React Navigation, React Query, Zustand/Redux Toolkit, NativeWind (Tailwind RN), vector‑icons, OneSignal/Expo Notifications.  
**Backend:** Node (Express/Nest) or Supabase (Postgres + storage + functions).  
**DB/ORM:** Postgres + Prisma.  
**Payments:** RevenueCat (recommended) or `react-native-iap`; Stripe Checkout for web fallback only.  
**Analytics:** PostHog or Amplitude.  
**Image Gen:** Satori/canvas function for story-card PNG (1080×1920).

---

## 3) App IA & Screens
- **Tabs:** Home, Create, Wallet, Profile.
- **Screens/Sheets:**
  - Onboarding/Auth (age gate, email OTP/magic link)
  - Profile (own/others) `/u/[handle]`
  - Poll Detail
  - **Create Poll** (bottom sheet)
  - **Unlock** (bottom sheet) — spend coins to unlock item/hints
  - **Wallet** (IAP bundles + balance)
  - Reports/Blocks
  - Settings (language, privacy mode)
- **Mobile‑web fallback** pages: `/u/[handle]`, `/p/[id]`, `/s/[id].png` (share card).

---

## 4) Data Model (Prisma)
```prisma
model User {
  id            String   @id @default(cuid())
  handle        String   @unique
  email         String   @unique
  displayName   String
  avatarUrl     String?
  isPrivate     Boolean  @default(false)
  ageVerifiedAt DateTime?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  polls         Poll[]
  wallet        Wallet?
  blocks        Block[]  @relation("blocks")
}

model Poll {
  id         String   @id @default(cuid())
  authorId   String
  author     User     @relation(fields: [authorId], references: [id])
  question   String   @db.VarChar(180)
  options    PollOption[]
  expiresAt  DateTime
  visibility PollVisibility @default(PUBLIC)
  feedback   Feedback[]
  status     PollStatus @default(ACTIVE)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}

enum PollVisibility { PUBLIC FOLLOWERS_ONLY }
enum PollStatus { ACTIVE EXPIRED REMOVED }

model PollOption {
  id      String @id @default(cuid())
  pollId  String
  poll    Poll   @relation(fields: [pollId], references: [id])
  label   String @db.VarChar(60)
  votes   Vote[]
}

model Vote {
  id         String   @id @default(cuid())
  pollId     String
  optionId   String
  deviceHash String
  ipHash     String
  createdAt  DateTime @default(now())
  @@unique([pollId, deviceHash])
}

model Feedback {
  id          String   @id @default(cuid())
  pollId      String
  authorHash  String
  text        String   @db.Text
  createdAt   DateTime @default(now())
  isRemoved   Boolean  @default(false)
  purchases   UnlockPurchase[]
  authorConsentedReveal Boolean @default(false) // post-MVP
}

model UnlockPurchase {
  id         String   @id @default(cuid())
  feedbackId String
  buyerId    String
  priceCoins Int
  createdAt  DateTime @default(now())
  @@unique([feedbackId, buyerId])
}

model Wallet {
  id        String   @id @default(cuid())
  userId    String   @unique
  balance   Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  txns      CoinTransaction[]
}

enum CoinTxnType { PURCHASE UNLOCK BONUS REFUND }

model CoinTransaction {
  id        String   @id @default(cuid())
  walletId  String
  type      CoinTxnType
  amount    Int
  ref       String?
  createdAt DateTime @default(now())
}

model Report {
  id         String   @id @default(cuid())
  targetType ReportTarget
  targetId   String
  reason     String
  createdAt  DateTime @default(now())
  status     ReportStatus @default(PENDING)
}

enum ReportTarget { POLL FEEDBACK USER }
enum ReportStatus { PENDING REVIEWED ACTIONED DISMISSED }

model Block {
  id        String   @id @default(cuid())
  blockerId String
  blockedId String
  createdAt DateTime @default(now())
  @@unique([blockerId, blockedId])
}
```

**Hashing note:** generate `deviceHash`/`ipHash` with rotating salt (store salt version).

---

## 5) API Contracts (backend)
- `POST /polls` — create `{ question, options[2..4], expiresIn: "24h"|"48h"|"72h" }`
- `GET /profiles/:handle` — public profile (active polls)
- `GET /polls/:id` — poll detail (options, counts, locked feedback previews)
- `POST /votes` — `{ pollId, optionId, deviceHash }` (idempotent)
- `POST /feedback` — `{ pollId, text, authorHash }` → moderation queue
- `POST /unlock` — `{ feedbackId }` (deduct coins → grant access)
- `GET /wallet` — `{ balance, txns }`
- `POST /iap/receipt` — verify IAP → credit coins (RevenueCat webhook or server verify)
- `POST /report` — report content
- `POST /block` — block user
- **Public web**: `GET /u/[handle]`, `GET /p/[id]`, `GET /s/[id].png`

---

## 6) Deep Linking & Fallback
- **iOS**: Associated Domains `applinks:yourapp.com`
- **Android**: Asset Links for `https://yourapp.com`
- **Link format**: `https://yourapp.com/u/{handle}` (opens app if installed, else mobile-web profile)
- **Share Card**: `GET /s/{pollId}.png` for IG Stories (1080×1920)

---

## 7) Monetization
- **Unlock price**: start at **5 coins** per feedback item.
- **Bundles**: 100 / 250 / 600 / 1400 coins (localized pricing).
- IAP via RevenueCat (recommended): products, entitlements → server webhook → credit wallet.
- **Refund rule**: if a purchased item is removed by moderation within 24h, auto-refund coins.

---

## 8) Moderation & Safety (MVP)
- Client pre-submit warnings; block slur list.
- Server auto-flag (caps spam, repeats, links), rate limits per device/IP/author hash.
- Report/Block everywhere; moderation queue with statuses.
- Privacy mode: followers-only profile (approved list).

---

## 9) Analytics (events)
`signup_completed`, `profile_shared`, `poll_created`, `vote_cast`, `comment_submitted`, `unlock_attempted`, `unlock_success`, `iap_started`, `iap_success`, `content_reported`, `content_removed`.

---

## 10) RN Folder Plan (Expo)
```
/app
  /src
    /components
    /screens
      Onboarding.tsx
      Profile.tsx
      PollDetail.tsx
      CreatePollSheet.tsx
      UnlockSheet.tsx
      Wallet.tsx
      Settings.tsx
    /navigation
      index.tsx (React Navigation + linking config)
    /state (Zustand/RTK)
    /api (React Query clients)
    /i18n (pl/en)
    /utils (hashing, validation, dl)
/server (optional if colocated)
  prisma/schema.prisma
  src/index.ts (Express/Nest)
  src/routes/*.ts
```

---

## 11) .env (examples)
```
EXPO_PUBLIC_API_URL=
EXPO_PUBLIC_SENTRY_DSN=
IAP_APPLE_API_KEY=        # if using RN-IAP directly
IAP_GOOGLE_SERVICE_JSON=  # secure store
REVENUECAT_API_KEY=
POSTHOG_API_KEY=
```

---

## 12) Acceptance Criteria (ship MVP)
- Users 16+ can sign up/in and set handle.
- Link `https://yourapp.com/u/handle` opens profile in app or web fallback.
- Visitors can vote once and leave an anonymous short comment.
- Recipient sees locked items; unlocking with coins works and persists.
- IAP credits coins; webhook or receipt verification reconciles wallet.
- Moderation v1 + report/block functional.
- Polish/English available; analytics live.
- Expiry job marks polls EXPIRED at 24/48/72h.

---

## 13) Build Plan (2 Sprints)
**Sprint 1**: Auth + Profile + Deep Links + Create/Vote + Web fallback + Share Card + i18n.  
**Sprint 2**: Comments + Locked items + Wallet + IAP + Moderation v1 + Push + Analytics.

---

## 14) Developer Prompts for Cursor (paste as needed)
- "Create an Expo RN screen `Profile.tsx` that loads a user's active polls from `/profiles/{handle}` and renders `PollCard` with vote state and time remaining."
- "Implement `UnlockSheet.tsx` with coin balance, per-item unlock CTA, and a React Query mutation to `/unlock`. Disable CTA if balance < price."
- "Wire RevenueCat purchases to a server webhook that credits coins in Postgres and logs a `CoinTransaction` of type `PURCHASE`."
- "Add a React Navigation linking config that opens `Profile` on URLs like `https://yourapp.com/u/{handle}`."

---

## 15) Post‑MVP (optional)
- Hints: sentiment score, top words, rough cohort tags (if author opts in).
- Weekly recap share card for creators.
- Follow/unfollow + private profiles with approved followers.
- **Identity reveal (if ever):** must be **author‑consented**, age‑checked, double-confirmed, and privacy‑law compliant.
