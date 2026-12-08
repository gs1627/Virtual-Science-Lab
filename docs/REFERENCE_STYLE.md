# Reference Style Capture (Cinematic Teaching Layer)

> Paste Vela / Thinking Gods style prompt notes, spacing/rhythm preferences, or motion timing references below before Phase 1 begins.
>
> **Precedence rule (§10.6):** If anything in this document conflicts with **§2 (offline / low-bandwidth / zero large media)** or **§3 (Aurora Lab Observatory & Daylight palette)**, the offline rules and Aurora Lab palette win.

---

## Default Baseline Tokens (until additional reference notes are added)

- **Spacing scale:** `4 / 8 / 12 / 16 / 24 / 32 / 48 / 72` px
- **Type scale:** Display `56–72px`, H1 `36px`, H2 `24px`, Body `16px`, Label `12px` uppercase `tracking-[0.08em]`
- **Motion durations:** `instant 120ms · quick 240ms · base 480ms · slow 900ms · cinematic 1600ms`
- **Easings:**
  - Entrances (`out-expo`): `cubic-bezier(0.16, 1, 0.3, 1)`
  - Camera moves (`in-out-quart`): `cubic-bezier(0.76, 0, 0.24, 1)`
  - UI springs: `{ stiffness: 260, damping: 26 }`
- **Stagger:** `60–90ms` between siblings; max `12` simultaneous animated elements.
- **Reduced motion & Low-Power mode:** Replace movement with `120ms` opacity fade; camera presets cut cleanly instead of gliding.
