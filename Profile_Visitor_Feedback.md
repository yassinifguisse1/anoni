
# Profile — Visitor Feedback Widget (Spec for Cursor, No Backend)

> **Purpose:** Define the **visitor** experience on an owner’s profile (arrived from IG/TikTok bio link). Visitors **do not create polls**. They **leave feedback**: a quick **Reaction** plus an **optional short comment** (anonymous). Deliver a fast, safe flow that converts.

> **Design note:** Apply overall UI/UX polish (rounded cards, spacing rhythm 8/12/16, clear empty/confirmation states). Bottom tab bar uses proper icons (home/plus/wallet/user) across the app.

---

## 0) Principles
- **Anonymous by default:** Do not request identity. Show a clear line: “Anonymous — your name isn’t shared.”
- **Fast:** 1 tap + optional text, then submit.
- **Safe:** Inline toxicity hints; clear report language in UI copy after submit.
- **Non-public:** Feedback is not a thread. It goes to the owner’s **inbox** (locked).

---

## 1) Entry & Layout (Visitor View)
- **Entry:** Deep link `https://yourapp.com/u/{handle}` opens the app to **@{handle} Profile**.
- **Above the fold:** 
  - Owner avatar (optional), `@{handle}` title.
  - (If present) the owner’s **Active Poll** appears first; visitors may vote once.
- **Below poll (or top if no poll):** **Leave Feedback** widget.

**Leave Feedback Widget (card)**
1) **Title:** “Leave feedback”
2) **Reaction row** (choose 1, required): 😀 Compliment • 👍 Support • 🧠 Advice • 😐 Neutral • 🙃 Roast
3) **Text input (optional, 200 chars)** 
   - Placeholder: “Say it nicely—your name isn’t shared.”
   - Counter (e.g., 0/200). 
   - Toxicity hint appears only when needed: “Keep it kind. Reports may remove your message.”
4) **Primary CTA:** “Send anonymously”
5) **Privacy note (tiny):** “Anonymous — your name isn’t shared.”
6) **Post‑submit state:** success checkmark with “Feedback sent anonymously ✅”

**Empty poll state (if no active poll)**
- Line above widget: “No active poll right now. You can still leave feedback.”

---

## 2) Behavior (Mock Data Only)
- **Reaction is required;** text optional.
- On submit: create a `Feedback` item (anonymous) and show success state.
- Rate‑limit: do not allow more than **1 feedback per device per profile per hour** (just UI message in mock).
- Do not display other visitors’ feedback on this screen (not a public comment feed).

**Local validations**
- Max 200 chars; disallow links (show hint: “Links aren’t allowed.”).
- Toxicity pre‑check (simple keyword list).

---

## 3) Data Contract (Mock)
```text
Feedback (visitor → owner)
- id: string
- profileHandle: string  // owner
- reaction: "COMPLIMENT" | "SUPPORT" | "ADVICE" | "NEUTRAL" | "ROAST"
- text: string           // optional; can be empty
- createdAt: ISOString
- isLocked: true         // always true for owner until they unlock
- isRemoved: false
```
Derived UI:
- The visitor does **not** see any list. Only the submission widget and success state.

---

## 4) Copy (Exact)
- Widget title: **Leave feedback**
- Reaction labels: **😀 Compliment • 👍 Support • 🧠 Advice • 😐 Neutral • 🙃 Roast**
- Placeholder: **Say it nicely—your name isn’t shared.**
- CTA: **Send anonymously**
- Success: **Feedback sent anonymously ✅**
- Rate limit: **You already left feedback here. Try again later.**
- Disallowed: **Links aren’t allowed.**
- Safety hint: **Keep it kind. Reports may remove your message.**

---

## 5) Accessibility & UX
- Tap targets ≥ 44px. 
- Reaction row supports VoiceOver (“Selected reaction: Advice”).
- CTA disabled until a reaction is selected.
- Haptic on submit success.
- Dark mode friendly neutrals.

---

## 6) Analytics (Mock Events)
- `feedback_widget_opened` { profileHandle }
- `feedback_reaction_selected` { reaction }
- `feedback_submitted` { hasText: boolean }
- `feedback_rate_limited`
- `feedback_toxicity_warning_shown`

---

## 7) Acceptance Criteria
- Deep link lands on Visitor Profile with the widget visible.
- Submit requires a reaction; optional text up to 200 chars.
- Success state displays and prevents duplicate submits for 60 mins (mock).
- No public feedback list is shown to the visitor.
- UI/UX polish applied and bottom bar icons consistent across app.
