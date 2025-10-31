
# Home & Profile — Product Spec for Cursor (Frontend Mock, No Backend)

> **Goal:** Ship a clean, teen‑friendly MVP UI for **Home** (owner dashboard) and **Profile** (owner & visitor views) using **mock data only**. Keep flows fast and safe. **Improve UI/UX polish** and **add icons to the bottom tab bar** as part of this task.

---

## 0) Global Principles
- **Audience:** Teens 16+ coming from Instagram/TikTok bio links.
- **Anonymity:** Votes and comments are anonymous; owner never sees identity.
- **Monetization:** Owner views votes free; **comments are locked** and can be **unlocked with coins** (e.g., 5 coins) — UI only (no IAP yet).
- **Performance:** Snappy; skeletons for loading; optimistic updates for mock.
- **Accessibility:** Tap targets ≥44px; dynamic type; VoiceOver labels.

**Bottom Tab Bar (improve UI/UX + add icons):**
- Tabs: **Home**, **Create**, **Wallet**, **Profile**.
- Add recognizable icons (filled when active): `home`, `plus-square`, `wallet/coins`, `user` (or platform equivalents). Labels stay below icons.
- Active tab color uses the brand accent; inactive icons muted.
- Haptics on tab change (light).

---

## 1) Home (Owner Dashboard)

### Purpose
Quick snapshot of activity and instant access to your polls.

### Layout (top → bottom)
1) **Header**  
   - Left: `@{handle}` (tap → copies handle; toast “Handle copied”).  
   - Right: **Share** pill → copies `https://yourapp.com/u/{handle}`; toast “Link copied”.

2) **Activity Banner** (show only if counts > 0)  
   - Text: `⭐ {X} new votes • {Y} new comments`  
   - Tap → optional Activity screen (stub) or scroll to newest.

3) **Section Title**: **Polls**

4) **Poll List** (cards; active first)  
   - **Poll Card** content:  
     - **Question** (1–2 lines, truncate).  
     - **Metadata line** (muted):  
       - Active: `⏳ {h}h remaining  •  {optionsCount} options  •  {commentsCount} comments`  
       - Expired: `Expired  •  final results`  
     - **Lock badge** (tiny `🔒` on the right) if `lockedCount > 0`.  
   - **States**: Active (normal), Expired (60–70% opacity & non‑tappable vote UI), Loading skeleton, Empty state.

5) **Empty State** (when no polls)  
   - Title: “No active polls yet.”  
   - Subtitle: “Create your first poll 👇”

6) **Create Access**  
   - Exposed via **Create** tab (primary), plus optional floating button (if you choose).

### Sorting
- Active: soonest expiry first.  
- Expired: most recent first.

### Gestures
- Tap card → **Poll Detail**.  
- Long‑press card (optional) → quick actions: Share / Duplicate / Delete (stubs).  
- Pull‑to‑refresh → reload mock data.

### Copy (exact)
- Activity: `⭐ {votes} new votes • {comments} new comments`  
- Share toast: `Link copied`  
- Meta active: `⏳ {h}h remaining  •  {n} options  •  {m} comments`  
- Meta expired: `Expired  •  final results`  
- Empty: `No active polls yet. Create your first poll 👇`

### Data Contract (mock)
```text
me: { handle: string }
activity: { newVotes: number, newComments: number }
polls: Array<{
  id: string
  question: string
  optionsCount: number
  commentsCount: number
  lockedCount: number
  expiresAt: ISOString
  status: "ACTIVE" | "EXPIRED"
}>
```

### Analytics (mock events)
- `home_opened`
- `share_clicked` { handle }
- `poll_card_tapped` { pollId, status }
- `pull_to_refresh`
- `activity_banner_tapped`

### Acceptance Criteria (Home)
- Header + Share present; toasts work.  
- Activity banner hides when 0/0; shows otherwise.  
- Cards render active above expired; expired are dimmed.  
- Lock badge visible only when `lockedCount > 0`.  
- Pull‑to‑refresh triggers skeleton (simulate via provider flag).  
- Bottom tab bar shows **icons** with active/inactive states.

---

## 2) Profile (Owner & Visitor)

### Purpose
Public profile reached from social bio; single place for visitors to vote & comment and for the owner to manage their polls.

### Modes
- **Visitor view**: Landing from a deep link; can **vote** and **leave anonymous comment** on the **active poll** (if any).  
- **Owner view**: Similar to Home; includes create/share and full polls list.

### Visitor View — Layout
1) **Header**: avatar (optional), `@{handle}`, small **Share Profile** (optional).  
2) **Active Poll** (single big card):  
   - Pre‑vote: options are tappable.  
   - Post‑vote: show result bars; highlight selection.  
   - Comment composer (200 chars) with helper text: “Anonymous — your name isn’t shared.”  
3) **No Active Poll** (empty):  
   - “No active poll right now.” (Post‑MVP: “Request a poll” button).

### Owner View — Layout
- Same as **Home** list plus **Create New Poll** button at bottom (big, rounded).

### Locked Comments (Owner only)
- Show blurred comment preview with `🔒 Unlock — 5 coins`.  
- Unlock bottom sheet: price, current coin balance, CTA; “Get coins” routes to Wallet when balance < price.

### Acceptance Criteria (Profile)
- Deep link lands on Profile (visitor mode) with tappable options & comment box.  
- Owner mode shows full list and **Create New Poll** button.  
- Locked comments behave as specified (UI only).

---

## 3) Visual & UX Improvements to Apply
- **Iconized bottom tabs**: replace placeholder icons with platform‑consistent pictograms; ensure label + icon alignment and active state color.  
- **Card polish**: 16–20 radius, soft shadow, 16 padding; metadata in neutral‑500; consistent iconography (`⏳`, `🔒`, `⭐`).  
- **Spacing rhythm**: 8/12/16 system; avoid cramped stacks.  
- **Toast & haptic**: subtle confirmation on copy/share/unlock.  
- **Typography**: 16 base; 17–18 semibold question; 14–15 metadata.  
- **Color**: calm white/neutral base with a single accent (blue/purple). Provide dark mode friendly neutrals.

---

## 4) Accessibility
- All tappables ≥44px.  
- VoiceOver: full card label (question + meta + locked state).  
- High contrast for buttons; metadata ≥ 4.5:1.  
- Dynamic Type up to +2 steps; truncate gracefully.

---

## 5) QA Checklist (manual, mock)
- Long handles truncate without clipping.  
- Banner hides at 0/0; reappears with counts.  
- Sorting and expired styling correct.  
- Lock badge only when `lockedCount > 0`.  
- Vote once per poll (local flag); persists for session.  
- Comment input enforces 200 chars and shows helper line.  
- Unlock flow decreases balance and reveals content in place (mock).  
- Tab icons switch states and labels remain visible.

---

## 6) Out of Scope (for now)
- Follow/follower graph.  
- Notifications center UI (use banner counts).  
- Multi‑poll on visitor profile (show only the current active poll).  
- Real IAP, real backend.

---

## 7) Definition of Done
- Home and Profile screens match this spec using mock data only.  
- Bottom tab bar includes **icons** and visual polish.  
- All acceptance criteria and QA checks pass.  
- Copy strings centralized for later i18n.

---

*Use this spec verbatim in Cursor. Adjust only visual tokens to match your brand palette.*
