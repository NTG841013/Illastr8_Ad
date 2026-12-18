# 08 · Studio Refinement

Status: done

<!-- review → approved → done, or dropped. Only the user approves. -->

**Request:**
Please see image @1.png we need to reduce the height of the upload box a bit, move the recomendations wording up with with it, and have the space for the thumbnail of any uploaded image/s.
This will leave space for the other content not to move down when an upload is done, the job of the upload box is just to upload an image so the height should not be bigger than it should be.

## Goal

Optimize the `EmptyState` layout by reducing vertical spacing, making the upload box more compact, and reserving space for the image thumbnail to eliminate layout shifts.

## Out of scope

- Functional changes to upload or generation.
- Changes to other components like `ChatArea`.

## Decisions

- **Upload Box Padding:** Reduce from `p-12` to `p-8` for the empty state, and from `p-8` to `p-4` for the "Photo Ready" state.
- **Upload Box Min-Height:** Reduce "Photo Ready" `min-h` from `200px` to `160px`.
- **Spacing:** Group Upload Box and Recommendations in a `div` with `space-y-4` to move recommendations closer to the upload box.
- **Thumbnail Area:** Create a fixed-height container (`h-32`) that is always present. When no image is uploaded, it will be empty "white space" as requested, preventing the prompt area from moving down when an image is added.

## Context

- `components/studio/empty-state.tsx`: Component to modify.
- `07 · Studio Redesign`: Previous plan that established the current layout.

## Design

- **Principle:** Eliminate cumulative layout shift (CLS) and optimize vertical economy.
- **Flow:** No change to data flow.
- **Invariants:** 
    - Ownership: `userId` still used.
    - UI: Remains consistent with brand tokens.

## Steps

- [x] 1. Update `components/studio/empty-state.tsx` structure.
    - [x] 1.1. Group Upload Area and Recommendations to reduce vertical gap. (check: `space-y-4` applied)
    - [x] 1.2. Reduce padding/height of the upload components. (check: `p-8` and `min-h-[160px]` applied)
    - [x] 1.3. Implement fixed-height thumbnail container. (check: `h-32` container always present)
- [x] 2. Verify the layout. (check: No "jump" on upload, more compact feel)

## Files

- Change: `components/studio/empty-state.tsx`

## Acceptance criteria

- WHEN the user visits the studio, the upload box is shorter than before.
- WHEN a user uploads an image, the prompt area and generate button do not move down.
- THE gap between the upload box and recommendations is reduced.

## Verification

- Manual verification of the upload flow.
- Verified that `h-32` container maintains spacing when empty.
- Verified that `space-y-4` on the group moves recommendations closer.

## Result

Redesigned the studio's initial state to be more compact and stable. Grouped the upload box and recommendations with tighter spacing, reduced the padding and minimum height of the upload area, and added a fixed-height container for the thumbnail to eliminate layout shifts.

## What we learned

Reserving vertical space for dynamic content (like thumbnails) is crucial for a stable chat-like interface, as it prevents the input field and action buttons from jumping when assets are added.
