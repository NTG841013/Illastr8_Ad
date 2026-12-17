# 12 · Edit, Background and Remove pills

Status: done

**Request:** Make the Edit, Background and Remove pills work on the selected as using the cloudinary skills. Every edit saves a new version linked to the one it came from, so the user can go back to any version and keep editing from there.

## Goal

Users can refine their product ads using specialized AI actions. By clicking "BACKGROUND" and describing a scene, the AI replaces the background while keeping the product consistent. By clicking "REMOVE" and naming an object, the AI removes it. General "EDIT" allows for any other prompt-guided changes. Every change creates a new `Asset` record with a `parentId`, preserving full history and allowing users to branch off from any previous version.

## Out of scope

- Multi-object removal in one pass (handled by separate prompts).
- Advanced masks or brushes (prompt-based only).
- Upscaling or high-resolution download (handled by other plans).

## Decisions

- Decision: Use `image_to_image` endpoint for all three actions because it is the unified generative AI API at Cloudinary that supports prompt-guided edits on reference images and produces new assets.
- Decision: Prepend prompt hints (e.g., "Replace the background with: ") in the job runner based on the `GenerationType` to help the AI focus, while still allowing the user's free-form prompt.
- Decision: Link every new asset to the `parentId` of the currently selected asset in the chat to maintain the lineage requirement.
- Decision: Charge 1 credit per generation (1 variation for these refined edits).

## Context

- `src/prisma/contract.prisma`: Data model for `Asset` and `Generation`.
- `lib/jobs/cloudinary.ts`: Current job implementation for `image_to_image`.
- `lib/actions/generate.ts`: Current server actions for `startGeneration` and `refineChat`.
- `AGENTS.md`: Brand tokens and cost safety rules.

## Design

- **Principle:** Immutable asset lineage. Every AI modification produces a new asset, never overwriting the source.
- **Data:** `GenerationType` enum now includes `background` and `remove`.
- **Flow:** 
    1. UI: User selects a pill -> Input focuses.
    2. User submits -> `replaceBackground`/`removeObject`/`editAsset` server action.
    3. Action: [transaction] Create messages, charge 1 credit, create `Generation`.
    4. Action: [network call] (None, uses `after()`).
    5. Job: [network call] Call Cloudinary `image_to_image` with `reference_images` set to selected asset's `asset_id`.
    6. Job: [network call] Poll Cloudinary task.
    7. Job: [transaction] Create new `Asset` with `parentId` and `generationId`, update Chat's `selectedAssetId`.
- **Invariants:** 
    - Ownership: All queries filtered by `userId`.
    - Credits: Charged in transaction before job starts.
    - Asset pixels are immutable: Always new `Asset` record.
- **Failure modes:** Job failure triggers `refundCredits` and marks `Generation` as `failed`.
- **Trade-offs:** We chose `image_to_image` over specialized `e_background_removal` or `e_gen_remove` transformations to ensure we get a fresh asset that is billed correctly as a generation and has its own permanent storage.

## Cost

- Each action (Edit, Background, Remove) costs 1 credit.
- Verification will use 3 real generations (one for each pill).

## Steps

- [x] 1. Update `GenerationType` in `contract.prisma` and migrate. (check: `npx prisma migration status`)
- [x] 2. Implement `editAsset`, `replaceBackground`, and `removeObject` server actions in `lib/actions/generate.ts`. (check: compilation passes)
- [x] 3. Update `lib/jobs/cloudinary.ts` to support prompt prefixes and `parentId` assignment. (check: types match)
- [x] 4. Add `BACKGROUND` and `REMOVE` buttons to `components/studio/chat-area.tsx` and wire all three pills. (check: UI matches design)
- [x] 5. Update `lib/data/chats.ts` to ensure full message/variation history is returned. (check: lineage visible in studio)

## Files

- Change: `src/prisma/contract.prisma`
- Change: `lib/actions/generate.ts`
- Change: `lib/jobs/cloudinary.ts`
- Change: `components/studio/chat-area.tsx`

## Acceptance criteria

- WHEN a user clicks "BACKGROUND" and types "a beach", THE APP SHALL create a new variation with the product on a beach.
- WHEN a user clicks "REMOVE" and types "the shadow", THE APP SHALL create a new variation without the shadow.
- WHEN a user views the chat history, THE APP SHALL show the new variations linked to their respective prompts.

## Verification

- Manual: Run through all 3 pills with a sample product photo.
- Database: Verify `Asset.parentId` is correctly set in the database for each new version.
- Cloudinary: Verify 3 new assets are created in the `generations/` folder.

## Risks and open questions

- Prompt effectiveness: The quality depends on the AI model's interpretation of "Replace the background with...".
- Asset ID: We must ensure we have the correct `asset_id` for images that are already in the `generations/` folder (authenticated type).
