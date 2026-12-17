# Plan: Real Ads Generation with Cloudinary GPT Image 2.5

Generate real ads using Cloudinary's `gpt-image-2.5-flare` model, implementing strict credit management and background job handling.

## Design

### Credit Management
- **Transactions**: Every AI generation is recorded in the `Generation` table and `CreditTransaction` table within a single transaction.
- **Conditional Charge**: Use `db.raw.sql` to insert the `Generation` record only if `(SELECT COUNT(*) FROM Generation WHERE userId = ? AND createdAt >= startOfMonth AND status != 'failed') + cost <= limit`.
- **Idempotency**: Use a unique `idempotencyKey` for each generation attempt to prevent double charging on retries or concurrent clicks.

### AI Generation Job
- **Model**: `gpt-image` family, `2.5-flare` tier.
- **Parameters**: `async: true`, `image_to_image` endpoint, 1:1 aspect ratio by default (or as per chat metadata).
- **Storage**: Results are saved with public IDs `generations/<generationId>_v<n>`.
- **Security**: Results start as `upload` type (Cloudinary default for AI gen) and are renamed to `authenticated` once succeeded.

### UI & UX
- **Progress**: `ChatArea` polls `/api/messages/[id]/status`.
- **Retries**: Add a "Retry" button for messages with `failed` generations.

## Proposed Tokens
(No new tokens needed; using existing `cobalt`, `pink`, `lime`, `chalk`, `ink`)

## Build Plan

1. **Credit Logic**
    - Implement `chargeCredits` in `lib/data/credits.ts` using raw SQL for the conditional insert.
    - Implement `refundCredits` for job failures.

2. **Server Actions**
    - Update `startGeneration` in `lib/actions/generate.ts` to include credit charging and trigger `after(startGenerationJob)`.
    - Update `refineChat` to do the same.
    - Add `retryGeneration(messageId)` action.

3. **Background Jobs**
    - Update `lib/jobs/cloudinary.ts` to use the `gpt-image` model and correct parameters.
    - Ensure variations are handled correctly (2 variations per generation).

4. **UI Updates**
    - Update `components/studio/chat-area.tsx` to show the Retry button on failed messages.
    - Ensure the polling logic correctly updates the UI when a job succeeds.

## Verification Plan

### Automated Checks
- `npm run check:credits`: Prove that concurrent requests don't overcharge. (I might need to create this script).
- `npm run typecheck`: Ensure no type errors.

### Manual Verification
1. **End-to-End Generation**:
    - Upload a product photo.
    - Enter a prompt.
    - Verify 2 variations appear in the chat.
    - Verify Cloudinary assets are created as `authenticated`.
    - Verify `Generation` and `CreditTransaction` rows exist.
2. **Limit Check**:
    - Mock the usage count to 9 (for Free plan).
    - Try to generate 2 variations (costs 2).
    - Verify it fails with "Limit reached".
3. **Retry Check**:
    - Simulate a failure (e.g., invalid prompt).
    - Click "Retry".
    - Verify a new `Generation` is created and eventually succeeds.

### Cost Safety
- Real budget: 4 variations (2 generations).
- Total credits: 4.
