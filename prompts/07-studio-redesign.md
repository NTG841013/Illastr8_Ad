# 07 · Studio Redesign

Status: review

**Request:**
1. Decrease the font of the header and reword it as "What can I help you create today?"and dont do it in upper caps
2. Have a subtitle underneath with the words in small caps" Just add the product photo,describe your ad scene, you will get 2 concepts as a minimum, and click generate"
3. Lets have the upload box be underneath that wording and be wider in width in line with the header
4. We can then have the try these recommendations underneath the upload box
5. Lets then have a bit of white space that will have a thumbnail of the added image/s
6. Lets then have the chat box in the same style as the chat box in the chat version
7. We can then have the concepts/variations underneath the chat box
8. We can the have the number 2, 3 and 4 and grey out 3 and 4 if you are on free plan, with small print that says 3 and 4 only available on pro or something like that
9. Lastly have a button type similar to the generate button in chat mode, with the same background color, AI image at the begining and a indication of how many concepts/variations you generating

## Goal

Redesign the studio's initial state (EmptyState) to follow a vertical, centered flow that matches the chat interface's style, making the ad creation process clearer and more consistent.

## Out of scope

- Changes to the actual generation logic (server actions).
- Changes to the `ChatArea` or `PreviewPanel` themselves.
- Changes to mobile layouts beyond basic responsiveness.

## Decisions

- **Header Font Size:** Use `text-2xl sm:text-3xl` instead of the current `text-xl sm:text-3xl md:text-4xl` to "decrease" it relative to the previous design.
- **Small Caps:** Use `uppercase tracking-widest text-[10px] font-bold` for the subtitle to maintain brand consistency while achieving the "small caps" feel.
- **Upload Box Width:** Set to `max-w-2xl` to match the header width.
- **Chat Box Style:** Use the `Input` component with a rounded-full style and a `Send` icon button inside, mimicking `components/studio/chat-area.tsx`.
- **Variation Selector:** Show 2, 3, and 4. If `entitlements.maxVariations` is less than the number, disable the button, apply `opacity-20`, and show the "Pro only" disclaimer.
- **Generate Button:** Use `variant="action"` (Lime) with the `Sparkles` icon at the start. The text will include the variation count: `GENERATE ${variations} CONCEPTS`.

## Context

- `components/studio/empty-state.tsx`: The file to be redesigned.
- `components/studio/chat-area.tsx`: Source of truth for the chat box style.
- `lib/plans.ts` & `lib/entitlements.ts`: Source for plan limits.
- `AGENTS.md`: Brand guidelines (Chalk, Ink, Lime, Cobalt, Pink).

## Design

- **Principle:** Vertical centered flow for progressive disclosure.
- **Data:** No schema changes.
- **Flow:** User lands on `/studio` -> Sees header/subtitle -> Uploads photo -> Sees thumbnail -> Enters prompt -> Selects variations -> Clicks Generate.
- **Invariants:** 
    - Ownership: `userId` is passed to `ProductUpload`.
    - UI: Uses brand tokens (`bg-chalk`, `bg-lime`, `border-pink/30`).
- **Failure modes:** 
    - No photo/prompt: Generate button is disabled (already implemented, will be preserved).
    - Plan limit exceeded: UI prevents selection of 3/4 variations for free users.
- **Trade-offs:** 
    - Vertical vs Grid: Vertical flow is easier to follow on all screens and matches the requested redesign. Grid was better for fitting more content above the fold, but the new flow is more task-oriented.

## Cost

- This plan uses 0 real generations for testing. UI-only change.

## Steps

- [ ] 1. Create the redesign plan. (check: Plan created)
- [ ] 2. Update `EmptyState` component structure in `components/studio/empty-state.tsx`.
    - [ ] 2.1. Update Header and Subtitle. (check: Text and casing match request)
    - [ ] 2.2. Restructure layout to a single column centered container. (check: Layout is vertical)
    - [ ] 2.3. Make `ProductUpload` full width. (check: Width matches header)
    - [ ] 2.4. Move Recommendations below upload box. (check: Position is correct)
    - [ ] 2.5. Add Thumbnail preview area for uploaded image. (check: Shows after upload)
    - [ ] 2.6. Implement Chat Box style input. (check: Matches `ChatArea` style)
    - [ ] 2.7. Implement Variation Selector (2, 3, 4) with Pro-only logic. (check: 3/4 greyed out on Free)
    - [ ] 2.8. Update Generate Button style and content. (check: Lime bg, AI icon, concept count)
- [ ] 3. Verify the redesign against the requirements. (check: All 9 points addressed)

## Files

- Change: `components/studio/empty-state.tsx`

## Acceptance criteria

- WHEN the user visits the studio, THE APP SHALL show the reworded header and subtitle in the specified casing/style.
- WHEN a user uploads an image, THE APP SHALL display its thumbnail.
- WHEN a free user sees the variation selector, THE APP SHALL grey out options 3 and 4 with a "Pro" note.
- WHEN the generate button is visible, THE APP SHALL show the number of variations to be generated.

## Verification

- Manual verification of the UI at 1440px and 390px.
- Verify variation selector logic by mocking `entitlements`.

## Risks and open questions

- None. UI changes are straightforward.
