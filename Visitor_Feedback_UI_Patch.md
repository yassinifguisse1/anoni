
# Visitor Feedback UI Patch — Where and How to Leave Feedback

> **Problem:** On the current **Profile** screenshots, there is **no visible place** for a visitor (coming from IG/TikTok link) to leave feedback. The screen only shows the owner's poll list and the owner's **Feedback** inbox. Visitors need a **clear, fast** way to leave anonymous feedback.

---

## Fix Summary (MVP)
- Add a **Leave Feedback** widget to the **Visitor Profile** view, positioned **immediately under the active poll** (or at the top if no poll).
- Widget = **Reaction picker (required)** + **optional 200‑char text** + **Send anonymously** button.
- Show a small privacy line: **“Anonymous — your name isn’t shared.”**
- After submit: success state “**Feedback sent anonymously ✅**” (no public thread shown).

---

## Placement & Visibility
- **When profileOwner != currentUser → Visitor mode**
  - Show **Active Poll** (if any).
  - **Then** show **Leave Feedback** widget (always).
- **When profileOwner == currentUser → Owner mode**
  - Hide the widget.
  - Show **Your Polls** and **Feedback (inbox)** sections (as you have now).

---

## Widget Content (exact copy)
**Title:** Leave feedback  
**Reactions (choose 1):** 😀 Compliment • 👍 Support • 🧠 Advice • 😐 Neutral • 🙃 Roast  
**Text input (optional, 200 chars):** Placeholder: *“Say it nicely—your name isn’t shown.”*  
**CTA:** Send anonymously  
**Privacy line:** Anonymous — your name isn’t shared.  
**Success:** Feedback sent anonymously ✅

---

## States
1) **Idle:** Reaction unselected; CTA disabled.  
2) **Selected reaction:** CTA enabled; text optional.  
3) **Submitting:** Show spinner; disable inputs.  
4) **Success:** Replace card with confirmation; optionally show **“Send another”** button (respects rate‑limit).  
5) **Rate‑limited:** “You already left feedback here. Try again later.”

---

## Behaviour (Mock)
- Require **one reaction**; text optional (≤200).  
- **Rate-limit**: 1 submission per device per profile per hour.  
- Create a `FeedbackItem` with `isLocked=true` for the owner’s inbox.  
- Do **not** show a public list of feedback to visitors.

---

## Visuals & UX
- Card styling: rounded 16–20, soft shadow, 16 padding.  
- Reaction row: big tappable chips (≥44px), clear selected state.  
- Use app accent color for the **Send** button; subtle success checkmark.  
- Keep bottom tab icons consistent (home/plus/wallet/user).

---

## Acceptance Criteria
- Visiting someone else’s profile **always** shows the **Leave Feedback** widget.  
- Submitting feedback creates a locked item in the owner’s inbox (mock).  
- Success confirmation is shown; duplicate submits are blocked for 60 minutes (mock).  
- Owner’s own profile **never** shows the visitor widget.

---

## Analytics (mock events)
- `feedback_widget_visible` { profileHandle }  
- `feedback_reaction_selected` { reaction }  
- `feedback_submitted` { hasText }  
- `feedback_rate_limited`

---

## QA Checklist
- Widget visible in **Visitor** mode; hidden in **Owner** mode.  
- Reaction required; text limited to 200 chars; links blocked.  
- Success toast and haptic fire.  
- Dark mode and large text sizes look good.  
- Tab bar icons render correctly on this screen.
