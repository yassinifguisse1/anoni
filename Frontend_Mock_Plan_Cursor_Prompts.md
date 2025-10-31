
# Frontend Mock Plan — Cursor Prompts (React Native, Mock Data Only)

> **Goal:** Implement the **frontend only** of the teen-focused anonymous polls app using **mock data** (no backend yet after we setup the frontend then we will work on the backend, then we will replace the mockup data whith real data). This document gives **clear, professional prompts** you can paste into Cursor to scaffold screens, navigation, and mock state. **Do not use real APIs**. Everything should be stubbable and replaceable later.

---

## 0) Non‑negotiables (for all prompts)
- **No backend calls.** Use a centralized **Mock Data Provider** with in-memory objects and simple persistence via AsyncStorage (or an in-memory variable if you prefer for now).
- **No identity reveal** in MVP. Comments and votes are anonymous. Unlocks reveal **content**, not identity.
- **IAP not implemented** yet: use a Wallet with a **static balance** and a **stub purchase flow**.
- **Device-only voting**: treat "one vote per device" as a local rule (mark a vote locally for the given poll id).
- **Languages:** English first; include copy keys so we can internationalize later.
- **Design tone:** clean, rounded cards, comfortable spacing, teens-first. Minimum touch targets **44–48px**.
- **Tabs:** Home, Create, Wallet, Profile.
- **Empty states** for every list. **Error/Loading** states simulated by toggles in the mock provider.

---

## 1) Global information architecture (IA)
- **Home**: My handle, activity summary, list of my active polls (cards). Tap a card → Poll Detail.
- **Create**: Sheet-style flow to compose a poll (question + 2–4 options + duration). Confirm → adds to mock list.
- **Wallet**: Current balance, buy bundles (stub), transaction list (mock), and a banner explaining coins.
- **Profile**:
  - **My Profile**: Header with @handle + Share Profile. List of **Your Polls** (active then expired). Big **Create New Poll** button.
  - **Other Profile** (read-only): Header with @handle + Follow (stub). If they have an active poll, show one tappable card; otherwise friendly empty state.

---

## 2) Home Screen — what to display (mock data)
**Header**
- Left: **@handle**
- Right: **Share** (copies `https://yourapp.com/u/{handle}` to clipboard; shows toast).

**Activity strip**
- A small bar below the header: "⭐ 4 new votes • 2 new comments" — clicking opens a mock Activity screen (optional).

**Polls section**
- Title: **Polls**
- **Poll Card** fields:
  - **Question** (1 line; truncate after ~80–100 chars).
  - **Subline**: `⏳ {timeRemaining} • {optionsCount} options • {commentsCount} comments`.
  - **Lock badge** (tiny): if there are locked comments for the owner, show a `🔒` indicator.
- **States**:
  - **Active**: Standard card.
  - **Expired**: Dimmed card with "Expired • final results" text.
  - **Empty**: "No active polls yet. Create your first poll!" with a CTA to the **Create** tab.

**Interactions**
- Tap a card → **Poll Detail**.
- Pull to refresh → reload mock data (no real fetch).
- Optional: swipe card to **Share**, **Duplicate**, **Delete** (stubs).

**Acceptance Criteria (Home)**
- Shows header, activity strip, and a list of poll cards drawn from mock state.
- Time remaining shows in hours (e.g., "71h remaining").
- Empty state visible when there are no active polls.
- Tapping a poll opens **Poll Detail** for that poll.

---

## 3) Poll Detail — how a poll should work (mock logic)
**Hero section**
- Question text, expiry chip (e.g., "47h remaining").

**Options (pre‑vote)**
- 2–4 tappable options.
- Selecting one triggers a local "vote":
  - Mark that this device has voted **for this poll id**.
  - Disable buttons and switch UI to **results** view.

**Results (post‑vote)**
- Show **result bars** proportional to vote counts.
- Keep the selected option highlighted.

**Comments section**
- Header: "Anonymous comments" with a count.
- Input (multiline, ~200 chars) for writing a comment before expiry (always anonymous).
- Comment rows:
  - **Unlocked item**: show full text.
  - **Locked item**: blurred preview with a lock icon and a button **"Unlock for 5 coins"** (only visible to owner).

**Unlock flow (owner only)**
- Tapping **Unlock** opens a **bottom sheet**:
  - Shows price, current coin balance, and CTA.
  - If balance ≥ price → confirm decreases balance and marks item as **unlocked for this user**.
  - If balance < price → show **Get coins** which routes to Wallet.

**State transitions**
- **Before expiry**: votes accepted, comments accepted.
- **After expiry**: options disabled; show final results; comments remain viewable/unlockable (MVP keep them available).

**Acceptance Criteria (Poll Detail)**
- Device can vote **once** per poll (local memory implementation).
- Comment composer visible and respects length (200 chars).
- Locked vs unlocked states are visually distinct.
- Unlock bottom sheet reduces balance when confirmed; the item becomes readable.

---

## 4) Create Poll — sheet UX (mock)
**Fields**
- **Question** with live char counter (max 180).
- **Options** 2–4 with add/remove controls.
- **Duration** selector with three options: **24h**, **48h**, **72h**.

**Buttons**
- **Cancel** (closes sheet).
- **Create Poll** (valid when question ≥ 4 chars and options count is 2–4 and each option ≥ 1 char).

**On success**
- Adds a new poll to mock state with expiry `now + duration`, zero votes, zero comments.
- Route back to **Home** with toast: "Poll created".

**Acceptance Criteria (Create)**
- Form validates input and duration.
- New poll appears at the top of **Home**.

---

## 5) Wallet — coins model (mock)
**Recommendation for MVP: use COINS with per‑item unlock.**
- Start price: **5 coins** to unlock one feedback item.
- Bundles: **100**, **250**, **600**, **1400** coins (localized price labels are static strings in mock).
- Actions:
  - **Purchase** buttons increase balance and add a **Purchase** transaction (mock only).
  - **Unlock** adds a **−5** "Unlock" transaction.
  - **Starter Bonus** (+10) automatically present for new users in mock state.

**Wallet screen layout**
- **Balance card**: big number (e.g., "50 coins").
- **Buy Coins** grid: four tiles with coin amounts + display price.
- **Transaction History**: list with icon per type (Purchase/Unlock/Bonus), date, and signed amount.

**Acceptance Criteria (Wallet)**
- Pressing a bundle increases balance and appends a mock **Purchase** transaction.
- Unlocking from Poll Detail deducts coins and appends an **Unlock** transaction.
- Balance never goes below zero.

**Why coins over subscription or direct pay‑per‑view?**
- **Coins**: teen-friendly small purchases, tunable pricing, bonuses, streaks; compliant with store rules (IAP for digital goods).
- **Subscription**: good **post‑MVP** add-on (monthly coin allowance + discount); harder to convert new users.
- **Direct PPV**: less flexible than coins, weaker for gamification, and still IAP‑gated.

---

## 6) Profile — owner vs visitor
**My Profile (owner)**
- Header: avatar, **@handle**, **Share Profile** button (copies link).
- Section: **Your Polls** (active first, then expired).
- CTA: **Create New Poll** (big rounded button at bottom).
- Optional chips: total votes, comments, unlocks (mock numbers).

**Someone Else’s Profile (visitor)**
- Header: avatar, **@handle**, **Follow** button (stub).
- If active poll exists: show a prominent poll card; tapping opens Poll Detail (visitor flow).
- If no active poll: friendly empty state: "No active poll yet" + a tip to check later.

**Acceptance Criteria (Profile)**
- Owner profile displays Share and Create CTAs.
- Visitor profile hides wallet/unlock controls and shows only the voting/commenting actions.

---

## 7) Mock Data & State (described, not coded)
**Entities**
- **User**: id, handle, displayName, avatarUrl?, isPrivate, coins balance.
- **Poll**: id, authorHandle, question, [options], expiresAt, status (ACTIVE|EXPIRED|REMOVED), commentsCount, lockedCount.
- **Option**: id, label, votes (number).
- **Comment**: id, pollId, text, isLocked (boolean), isRemoved (boolean), createdAt.
- **Unlock**: feedbackId, buyerHandle, priceCoins, createdAt.
- **Wallet transaction**: id, type (PURCHASE|UNLOCK|BONUS), amount (+/-), ref?, createdAt.

**Local-only flags**
- `votedPollIds` (Set of poll ids) — device has voted.
- `unlockedCommentIds` (Set of comment ids) — unlocked for the owner.

**Mock behaviors to implement**
- Compute **time remaining** from `expiresAt`.
- Toggling **simulateLoading** and **simulateError** booleans in the mock provider to test spinners/alerts.
- Sorting polls: active first by time remaining ascending; then expired by newest.

---

## 8) Copy & microcopy (ready to paste)
- **Home**: "Polls" / "No active polls yet. Create your first poll!" / "⭐ {votes} new votes • {comments} new comments"
- **Create**: "Create a Poll" / "Question" / "Options (2–4)" / "+ Add Option" / "Poll Duration" / "Create Poll" / "Cancel"
- **Poll Detail**: "Anonymous comments" / "Leave a comment" / "Unlock for {price} coins" / "Get coins" / "{h}h remaining"
- **Wallet**: "Your Balance" / "Buy Coins" / "Purchase" / "Unlock" / "Bonus"
- **Profile**: "Share Profile" / "Your Polls" / "Create New Poll" / "No active poll yet"

---

## 9) Visual requirements (no code, just spec)
- **Poll Card**: rounded corners (large), subtle shadow, 16px padding, bold question text, grey metadata line, comfortable spacing.
- **Bottom sheets** for Create and Unlock with tall handlebar, large CTAs.
- **Buttons**: rounded (xl), high contrast, accessible taps ≥ 44px.
- **Icons**: use a consistent set (e.g., lock, star, coin, gift).

---

## 10) QA Scenarios (manual, mock)
1) **Create validation**: try to create with 1 option → blocked; with 5 options → blocked; with empty question → blocked.
2) **Voting**: vote once, navigate away and back; verify it remains in results view.
3) **Unlock**: with insufficient coins → redirected to Wallet stub; after purchase, unlock succeeds.
4) **Expiry**: set a poll to expire in the past → shows as Expired, voting disabled.
5) **Localization readiness**: switch copy strings to placeholders and confirm UI still fits common English strings.

---

## 11) Professional prompts for Cursor (copy/paste)
> Use these **exact prompts** in Cursor. They are intentionally detailed. Each prompt produces one file or feature. **Do not add APIs; use mock provider.**

### A) Scaffold: App shell + tabs
**Prompt:**  
"Create an Expo React Native app shell with four tabs: **Home**, **Create**, **Wallet**, **Profile**. Use a centralized **Mock Data Provider** (context) to store users, polls, comments, wallet balance and transactions, local flags (`votedPollIds`, `unlockedCommentIds`), and test toggles (`simulateLoading`, `simulateError`). Implement navigation between tabs and a stack route for **Poll Detail**. All data must be sourced from the mock provider. Add loading and error states controlled by provider toggles."

### B) Home screen (list + activity strip)
**Prompt:**  
"Implement the **Home** screen that shows: header with **@handle** and a **Share** button; an activity strip like '⭐ 4 new votes • 2 new comments'; and a vertical list of **Poll cards** (active first) sourced from mock state. Each card shows **Question**, and a grey subline with '⏳ {time} • {options} options • {comments} comments'. Expired cards appear dimmed with 'Expired • final results'. Tapping a card opens **Poll Detail**. Include an empty state when no active polls exist."

### C) Poll Detail (vote → results, comments, unlock)
**Prompt:**  
"Build **Poll Detail** with these sections: Question header with expiry; **Options** buttons (2–4). Before voting, options are tappable. On tap, record a local vote for this poll id, then switch to **Results** view with proportionate bars and the selected option highlighted. Below, add 'Anonymous comments' with a composer (200 char limit). Render a comments list: unlocked items show full text; locked items show a blurred teaser with a lock icon and a button 'Unlock for 5 coins' (visible only to the poll owner). Tapping unlock opens a bottom sheet with price, current coin balance, and an **Unlock** CTA; if balance insufficient, show a **Get coins** button that navigates to Wallet. Use mock state only."

### D) Create Poll (sheet)
**Prompt:**  
"Create a sheet-style **Create Poll** flow. Fields: 'Question' with character counter (max 180), 'Options (2–4)' with add/remove rows, and a 'Poll Duration' segmented control with 24h/48h/72h. The **Create Poll** button validates inputs and on success inserts a new poll into mock state with expiry set accordingly, then returns to Home with a 'Poll created' toast. Include a **Cancel** button."

### E) Wallet (coins model with stubs)
**Prompt:**  
"Implement a **Wallet** screen using a **coins** model. Show a big balance card (e.g., '50 coins'), a grid of four **Buy Coins** bundles (100, 250, 600, 1400) with static price labels, and a **Transaction History** list with entries of types Purchase (+), Unlock (−), Bonus (+). Pressing a bundle increases balance and appends a 'Purchase' transaction (mock only). When an unlock succeeds in Poll Detail, append a 'Unlock' transaction and subtract 5 coins. Prevent negative balances."

### F) Profile (owner and visitor modes)
**Prompt:**  
"Implement a **Profile** screen that supports two modes. **Owner view** shows: avatar, **@handle**, a **Share Profile** button that copies 'https://yourapp.com/u/{handle}', a 'Your Polls' list (active then expired), and a large 'Create New Poll' CTA at the bottom. **Visitor view** shows avatar, **@handle**, a 'Follow' button (stub), and if the user has an active poll, one large poll card to tap; otherwise an empty state 'No active poll yet'. Mode selection should be based on a route parameter or mock flag. Data comes from the mock provider only."

### G) Mock provider (data + behaviors)
**Prompt:**  
"Create a **Mock Data Provider** that stores: current user (handle, coins), an array of polls with options and expiry timestamps, comments (some locked), wallet transactions, and local flags (**votedPollIds**, **unlockedCommentIds**). Provide actions: **createPoll**, **voteOnPoll**, **addComment**, **unlockComment**, **purchaseCoins**. Include booleans **simulateLoading** and **simulateError** to drive skeletons and error banners across screens. No real network requests."

### H) Copy centralization
**Prompt:**  
"Centralize all UI strings into a simple dictionary so they can be swapped later for localization. Replace hard-coded strings on screens with lookups from this dictionary. Keep the keys human-readable (e.g., 'home.title', 'wallet.buyCoins')."

### I) Testing & accessibility sweep
**Prompt:**  
"Add a manual QA checklist overlay (developer-only) that toggles empty states, error states, and low-balance mode. Ensure all tappable elements meet 44px minimum size. Add testIDs to major elements (poll card, create button, unlock button, purchase bundle tile) for future E2E testing."

---

## 12) Definition of Done (DoD)
- All screens render from mock data only; no runtime errors on the happy path.
- Voting is single-shot per poll per device (local flag).
- Unlocking updates balance and persists for the session.
- Create flow validates properly and updates Home instantly.
- Wallet buttons alter balance and transaction history.
- Empty/loading/error states are demonstrable via toggles.
- All copy strings are centralized for i18n.
- Visuals align with the provided mock images: rounded cards, grey meta lines, bold CTAs, bottom tab bar.

---

## 13) Roadmap: what comes after mock frontend
1) Hook Wallet to IAP (RevenueCat) and replace bundle actions with purchase flow.
2) Replace Mock Provider with real API client; preserve the same public interfaces where possible.
3) Add push notifications for new votes/comments/unlocks.
4) Add privacy mode (followers-only) and reporting/moderation UI.
5) Add weekly recap share card and profile-level stats.

---

*End of brief. Paste the prompts from Section 11 into Cursor to generate the scaffolding and screens. Keep everything mock-only until backend is ready.*
