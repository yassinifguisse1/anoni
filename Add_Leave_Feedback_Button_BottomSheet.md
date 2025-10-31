
# Add_Leave_Feedback_Button_BottomSheet.md
**Purpose:** Add a clear **Leave feedback** entry point for **visitors** on a user’s Profile. Tapping it opens a **bottom sheet** to submit quick, anonymous feedback (reaction + optional text). Feedback is not public; it lands in the owner’s **Feedback inbox** as a **locked** item (per-item unlock with coins).

> **Scope status vs current app**
> - Keep **polls + poll comments** exactly as is (with **per-poll unlock**).
> - Add **profile-level visitor feedback** (new) with **per-item unlock** for the owner.
> - UI polish: keep bottom tab **icons** (home / add / wallet / profile) consistent; ensure 44px taps and clear spacing (8/12/16).

---

## 1) Rendering Rules
- **Visitor view only:** Render the entry point when `isOwnProfile === false`.
- **Owner view:** Hide the entry; show “Your Polls”, “Feedback inbox”, and “Create New Poll” (current behavior).

**Placement (choose A or B; A is recommended for MVP)**
- **A. Primary Button (Recommended):** Place the **Leave feedback** button directly **under the profile header** and **above the active poll** (or at the top if no poll).
- **B. Inline Widget:** Place a compact “Leave feedback” card **below the active poll** (or at the top if no poll), with the same button that opens the bottom sheet.

> Make the button visually clear and primary in visitor mode to maximize conversion.

---

## 2) Bottom Sheet (Submit Feedback)
**Sheet title:** `Leave feedback`

**Content**
1) **Reaction picker (required, single select):**  
   `😀 Compliment` · `👍 Support` · `🧠 Advice` · `😐 Neutral` · `🙃 Roast`
2) **Optional text** (multiline, **max 200 chars**)  
   Placeholder: `Say it nicely—your name isn’t shown.`  
   Subtle character counter (e.g., 0/200).  
   Block links (show hint: `Links aren’t allowed.`).
3) **Primary CTA (disabled until a reaction is selected):** `Send anonymously`
4) **Privacy line (tiny, muted):** `Anonymous — your name isn’t shared.`

**Success state (inline in sheet)**
- Checkmark + `Feedback sent anonymously ✅`  
- Secondary button (optional): `Send another` (respect rate-limit)

**Error/Limit states**
- Rate limit (UI only): `You already left feedback here. Try again later.`
- Toxicity hint (keyword list, UI only): `Keep it kind. Reports may remove your message.`

---

## 3) Behavior (Mock Data OK)
- On submit, create a `FeedbackItem` for the **profile owner** with:
  - `isLocked: true`, `reaction`, `text`, `createdAt`.
- Push it to the owner’s **Feedback inbox** list (do not show any public thread to the visitor).
- **Rate-limit**: 1 feedback per **device** per **profile** per **hour** (UI only for MVP).  
- Close the sheet on success (or show “Send another” if staying open).

---

## 4) Data Contract (additions)
### FeedbackItem (profile-level feedback; not poll comments)
```
{
  id: string,
  profileHandle: string,   // owner
  reaction: "COMPLIMENT" | "SUPPORT" | "ADVICE" | "NEUTRAL" | "ROAST",
  text: string,            // optional (<= 200 chars)
  createdAt: ISOString,
  isLocked: boolean,       // default true
  isRemoved: boolean,      // default false
  priceCoins: number       // default 5
}
```

> **Owner unlock model:** Per-item unlock (5 coins each) inside Profile → Feedback section. Poll comments continue to use per-poll unlock (unchanged).

---

## 5) Copy (exact strings)
- **Button:** `Leave feedback`
- **Sheet title:** `Leave feedback`
- **Reactions:** `😀 Compliment` · `👍 Support` · `🧠 Advice` · `😐 Neutral` · `🙃 Roast`
- **Placeholder:** `Say it nicely—your name isn’t shown.`
- **CTA:** `Send anonymously`
- **Privacy line:** `Anonymous — your name isn’t shared.`
- **Success:** `Feedback sent anonymously ✅`
- **Rate limit:** `You already left feedback here. Try again later.`
- **Disallowed links:** `Links aren’t allowed.`
- **Toxicity hint:** `Keep it kind. Reports may remove your message.`

---

## 6) Visual & UX Requirements
- Button: full-width rounded pill, accent color, min height **48px**.  
- Bottom sheet: tall handlebar, comfortable padding, safe-area aware.  
- Reaction chips: large, tappable (≥ **44px**). Selected chip uses accent outline/fill.  
- Typography: 16 base; 17–18 semibold for titles; 14–15 for helper text.  
- Spacing rhythm: 8/12/16; avoid cramped stacks.  
- Haptics: light impact on **Send** success.  
- Dark mode friendly neutrals.  
- **Tab bar icons** present and consistent on this screen (home / add / wallet / profile).

---

## 7) Analytics (mock or real later)
- `feedback_entry_shown` { profileHandle }
- `feedback_reaction_selected` { reaction }
- `feedback_submitted` { hasText: boolean }
- `feedback_rate_limited`
- (Owner side) `feedback_unlocked` { itemId, price }

---

## 8) Acceptance Criteria (Ship Checklist)
- Visitor mode (`isOwnProfile === false`): **Leave feedback** button is visible at the chosen placement.  
- Owner mode: the button is **hidden**.  
- Tapping opens the bottom sheet with reactions + optional text.  
- **Send anonymously** is disabled until a reaction is selected.  
- On success: success message appears (and/or sheet closes); rate-limit enforced on repeat within 60 minutes.  
- New feedback appears in the **owner’s Feedback inbox** as **locked** with `Unlock — 5 coins`.  
- No public list of feedback is visible to visitors.  
- Visual polish matches the rest of the app; tab bar icons are correct.

---

## 9) QA Plan (manual)
1) **Visitor path**: Navigate to another user’s profile (deep link: `yourapp://profile?handle=other_user`).  
2) Ensure **Leave feedback** is visible; tap to open sheet.  
3) Try to send without reaction → blocked; select reaction → enabled.  
4) Submit with and without text; see success.  
5) Submit again within an hour → see rate-limit message.  
6) Switch to owner profile → new item appears in Feedback list (locked).  
7) Unlock one → wallet −5 (mock), item reveals.  
8) Dark mode + large text → verify layout holds.

---

## 10) Out of Scope
- Real backend, moderation queue, push notifications, guest/OTP flow.  
- Changing poll comments behavior (per-poll unlock remains).

---

## 11) Notes for Dev
- Gate visitor view by handle comparison or route param.  
- If deep linking is used, ensure the Profile screen reads the `handle` query param and fetches mock data for that profile (not always the current user).  
- Keep the widget component isolated so it can be enabled/disabled behind a feature flag later.
