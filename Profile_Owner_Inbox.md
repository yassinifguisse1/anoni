
# Profile — Owner Feedback Inbox (Spec for Cursor, No Backend)

> **Purpose:** Define how the **owner** reviews feedback left by visitors. Feedback text is **locked** by default and can be **unlocked with coins** (e.g., 5 coins per item). Votes on polls remain **free** to view.

> **Design note:** Apply UI/UX polish (rounded cards, clear states). Ensure bottom tab bar uses real icons (home/plus/wallet/user).

---

## 0) Principles
- **Content unlock, never identity.** Identity isn’t collected or revealed.
- **Clarity:** Show Reaction & time for every item; lock state is obvious.
- **Control:** Owner can Unlock, Report, Hide.
- **Fairness:** Auto‑refund coins if an unlocked item is removed by moderation within 24h (mock rule).

---

## 1) Placement
- **Owner Profile** screen below “Your Polls” section.
- Section header: **Feedback**
- Optional subline: “Votes are free. Feedback text can be unlocked with coins.”

---

## 2) List Item Layout
**Unlocked item**
- Left: **Reaction chip** (😀/👍/🧠/😐/🙃) + timestamp (e.g., “2h ago”)
- Body: Full text (wrap to multiple lines)
- Right: overflow menu (•••): Hide, Report

**Locked item**
- Left: Reaction chip + timestamp
- Body: **Blurred preview** (first ~20 chars) + lock icon
- Right: **Unlock** button (price) e.g., **Unlock — 5 coins**

**Empty states**
- If no feedback yet: “No feedback yet.”
- If all are hidden/removed: “You’ve reviewed everything.”

**Loading & errors**
- Skeleton rows for list; inline retry banner on failure (mock).

---

## 3) Unlock Flow (Bottom Sheet)
- Title: **Unlock comment**
- Body: “Price: **5 coins** • Your balance: **{balance}**”
- Primary: **Unlock for 5 coins**
- Secondary (if balance < price): **Get coins** → navigates to Wallet
- After success: sheet closes, item reveals full text, balance decreases, toast: **Unlocked**

**Rules**
- Unlock is **per-item** (not all on a poll).
- Once unlocked, stays unlocked for this owner.
- If the item is moderated/removed within 24h after unlock → show toast **Refunded 5 coins** and add a mock refund txn.

---

## 4) Data Contract (Mock)
```text
FeedbackItem (owner view)
- id: string
- reaction: "COMPLIMENT" | "SUPPORT" | "ADVICE" | "NEUTRAL" | "ROAST"
- text: string
- createdAt: ISOString
- isLocked: boolean
- isRemoved: boolean
- priceCoins: number (default 5)
```
Owner also has:
```text
Wallet
- balance: number
- txns: [{ id, type: "PURCHASE"|"UNLOCK"|"BONUS"|"REFUND", amount, createdAt, ref? }]
```

---

## 5) Actions
- **Unlock** (per item): deduct coins, mark unlocked, append UNLOCK txn.
- **Report**: send to moderation queue; item may be hidden immediately in UI.
- **Hide**: remove from visible list (local-only in mock).

---

## 6) Copy (Exact)
- Section header: **Feedback**
- Subline: **Votes are free. Feedback text can be unlocked with coins.**
- Locked row button: **Unlock — 5 coins**
- Sheet title: **Unlock comment**
- Sheet body: **Price: 5 coins • Your balance: {balance}**
- Sheet primary: **Unlock for 5 coins**
- Sheet secondary: **Get coins**
- Toasts: **Unlocked**, **Refunded 5 coins**, **Reported**, **Hidden**

---

## 7) Accessibility & UX
- Reaction chips have accessible labels (e.g., “Reaction: Advice”).
- Locked state is announced to screen readers.
- Buttons ≥ 44px; high contrast on Unlock CTAs.
- Haptic feedback on unlock & refund.
- Dark mode ready.

---

## 8) Analytics (Mock Events)
- `inbox_opened`
- `feedback_unlocked` { itemId, price }
- `feedback_hidden` { itemId }
- `feedback_reported` { itemId }
- `wallet_shortcut_clicked`

---

## 9) Acceptance Criteria
- Owner Profile shows **Feedback** section with locked/unlocked rows.
- Unlock sheet subtracts coins and reveals text.
- If balance insufficient, **Get coins** routes to Wallet.
- Report/Hide update the UI immediately (mock).
- Empty/Loading/Error states are implemented.
- Bottom tab bar uses real icons and polished UI across app.
