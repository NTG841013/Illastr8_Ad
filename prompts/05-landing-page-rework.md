# 01-landing-page-rework

Rework the landing page to fit in a single viewport, following sign-in/up design principles.

## Design

- **Layout.** Use `h-dvh` and `overflow-hidden` on the main container.
- **Grid.** A 2-column grid on desktop (1 column on mobile).
- **Branding.** Use `CornerBrackets` for both content and image containers.
- **Typography.**
  - Hero `h1`: Reduce from `text-9xl` to `text-5xl md:text-7xl` to fit.
  - Subtitle `p`: Keep readable but compact.
- **Components.**
  - Use `Pill` for the "THE FUTURE OF ADS" label.
  - Feature cards: Condense them into a compact row or small grid within the content area.
- **Invariants.**
  - Ownership: Landing page is public.
  - UI: Match the 2-column "Auth" style.

## Build Plan

1. **Create/Update components.**
   - Ensure `Pill` component is available (it's used in `app/sign-in/[[...sign-in]]/page.tsx`).
2. **Refactor `app/landing-client.tsx`.**
   - Change container to `h-dvh flex flex-col bg-chalk p-2 overflow-hidden`.
   - Implement the 2-column grid.
   - Left Side (Content):
     - Wrap in a relative div with `CornerBrackets`.
     - Center content vertically.
     - Add `Pill`, `h1`, `p`, and CTA buttons.
     - Add a condensed version of feature list below CTAs.
   - Right Side (Image):
     - Wrap in a relative div with `CornerBrackets`.
     - Show the sample image in a rounded card, similar to `AuthLayout`.
   - Remove the separate feature section and footer (or move footer into the content area).
3. **Verify.**
   - Check layout on 1440px and 390px.
   - Ensure no scroll bars on 1440px.

## Verification

- [ ] `npm run lint` and `npm run typecheck` pass.
- [ ] No scroll bars on desktop (1440px viewport).
- [ ] UI matches sign-in/up principles (CornerBrackets, 2-column grid).
- [ ] Screenshots at 1440px and 390px.
