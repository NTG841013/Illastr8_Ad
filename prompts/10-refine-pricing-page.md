# Plan 10: Refine Pricing Page

Update the pricing page to match the design in `1.png` (studio panel style) and ensure it fits on one page without scrolling.

## Design

- **Background**:
  - Use `BackgroundLines` component at the root of the page.
  - Page background: `bg-chalk`.
  - Root container: `h-screen`, `overflow-hidden` to prevent scrollbars.

- **Header**:
  - Move up by reducing top padding (`pt-4`).

- **Pricing Panels**:
  - Match `1.png` (studio preview panel style):
    - Outer border: `rounded-[48px]`.
    - Inner dashed border: `border border-dashed border-pink/20 rounded-[36px]` (offset by `inset-3`).
    - `CornerBrackets` at the very corners (`outset={0}`, `rounded={12}`).
    - Height: Tall and consistent (`max-h-[540px]`).

  - **FREE Card**:
    - Background: `bg-white`.
    - Border: `border-pink/30`.
    - Glow: `shadow-glow-pink`.
    - Brackets: `border-ink`.

  - **PRO Card**:
    - Background: `bg-ink`.
    - Border: `border-lime`.
    - Glow: `shadow-glow-lime`.
    - Brackets: `border-lime`.

- **Typography**:
  - Reduced sizes to ensure everything fits on one page.
  - Font: `font-headline` (Unbounded) for titles, `font-body` (Recursive) for content.

## Steps

1. Update `app/pricing/page.tsx` with the refined styles and "no-scroll" layout. ✓
2. Verify layout and colors. ✓

## Verification

- [x] Check colors against `app/globals.css` tokens.
- [x] Check typography (Unbounded for titles, Recursive for body).
- [x] Ensure `CornerBrackets` are correctly placed at corners.
- [x] Confirm no scrollbar appears (fit in `h-screen`).
- [x] Confirm dashed inner border is present.
