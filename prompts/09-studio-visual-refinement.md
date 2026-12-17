# 09 · Studio Visual Refinement

Status: review

<!-- review → approved → done, or dropped. Only the user approves. -->

**Request:**
See image @2.png this implementation is looking good, can we move the whole content down a little bit and have on top left a sticker similar to @1.png. Can we also add the corner brackets to this page.

## Goal

Align the `EmptyState` visual style with the rest of the application by adding the "AI PRODUCT AD GENERATOR" sticker, increasing top vertical space, and ensuring corner brackets are clearly visible.

## Out of scope

- Functional changes to the studio logic.
- Changes to sidebar or preview panel.

## Decisions

- **Content Positioning:** Increase `md:pt-2` to `md:pt-16` in `EmptyState` to move the header down and leave space for the top-left sticker.
- **Sticker:** Add a pill-style badge at `top-4 left-4 md:top-6 md:left-8` in `EmptyState` with the text "AI PRODUCT AD GENERATOR" and a `Sparkles` icon.
- **Corner Brackets:** Remove `opacity-40` from the `CornerBrackets` call in `StudioClient` that wraps `EmptyState`, making it match the visibility of brackets in other panels.

## Context

- `components/studio/empty-state.tsx`: Main component to modify.
- `app/studio/studio-client.tsx`: Container component where `CornerBrackets` are rendered.
- `1.png`: Reference for the sticker design.

## Design

- **Sticker Style:** Rounded-full pill, chalk background, thin pink/30 border, ink text, and a sparkles icon.
- **Principle:** Visual consistency and hierarchy.

## Steps

- [ ] 1. Update `app/studio/studio-client.tsx` to remove `opacity-40` from `CornerBrackets`.
- [ ] 2. Update `components/studio/empty-state.tsx`.
    - [ ] 2.1. Add the sticker badge at the top left.
    - [ ] 2.2. Increase top padding to move content down.
- [ ] 3. Verify the changes.

## Files

- Change: `app/studio/studio-client.tsx`
- Change: `components/studio/empty-state.tsx`

## Acceptance criteria

- WHEN the user visits the studio initial state, they see a "AI PRODUCT AD GENERATOR" sticker at the top left.
- THE content (header, upload box, etc.) starts lower than before.
- THE corner brackets are fully visible (no opacity reduction).

## Verification

- Manual check of the UI.
- Verify `npm run typecheck` passes.
