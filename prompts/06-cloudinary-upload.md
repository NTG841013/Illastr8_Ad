# Plan: Cloudinary Upload Integration

Connect Cloudinary and implement secure product photo uploads straight from the browser, with server-side verification and signed URL delivery.

## Design

### Security & Invariants
- **Ownership**: Uploads land in `users/<userId>/uploads`. The server signs these specific parameters.
- **Privacy**: All assets use `type: 'authenticated'`. Delivery URLs are signed by the server.
- **Verification**: The `generate` action verifies the asset via Cloudinary Admin API before saving to Postgres.
- **Cost**: Uploads are free (0 credits).

### Components
- `lib/cloudinary/config.ts`: Shared Cloudinary configuration.
- `lib/cloudinary/sign.ts`: Server Action to sign upload parameters.
- `lib/cloudinary/verify.ts`: Server logic to verify an asset exists and belongs to the user.
- `lib/cloudinary/delivery.ts`: Helper to generate signed delivery URLs.
- `components/upload/ProductUpload.tsx`: Client component using `CldUploadWidget` with `signatureEndpoint`.
- `app/api/sign-cloudinary-params/route.ts`: Endpoint for the widget to get signatures.
- `scripts/check-uploads.ts`: Script to prove security constraints.

## Step by Step

### 1. Setup Cloudinary
- Install `cloudinary` and `next-cloudinary`.
- Configure environment variables in `.env`.
- Create `lib/cloudinary/config.ts`.
- Run `npm run setup:cloudinary` (if needed by project rules, but I'll start with manual setup).

### 2. Implementation: Signing & Upload
- Create `app/api/sign-cloudinary-params/route.ts` as per `cloudinary-next` skill.
- Ensure the signature includes `asset_folder: "users/<userId>/uploads"` and `type: "authenticated"`.
- Implement `components/upload/ProductUpload.tsx`.

### 3. Implementation: Verification
- Create `lib/cloudinary/verify.ts` using `cloudinary.api.resource(public_id)`.
- Check that the returned asset's folder/path matches the user's expected path.

### 4. Implementation: Signed Delivery
- Create `lib/cloudinary/delivery.ts` to wrap `cloudinary.url()` with `sign_url: true` and `type: 'authenticated'`.
- Update UI to use these signed URLs.

### 5. Verification Script
- Create `scripts/check-uploads.ts`.
- It should try to:
    - Access an `authenticated` URL without a signature (should fail 401/403).
    - Access another user's asset with a valid signature for a different asset (should fail).
    - Upload with an unsigned request (should fail if we configure it right).

### 6. Integration
- Wire up the upload component in the Studio page.
- Update the `generate` server action (or create it) to perform the verification.

## Verification Section

### Automated Checks
- `npm run check:uploads` passes.
- `npm run lint` and `npm run typecheck` pass.

### Manual Checks
1. Upload a photo as a signed-in user.
2. Verify it appears in the UI.
3. Verify the URL has a `s--...--` signature.
4. Try to open the URL without the signature (confirm 403).
5. Verify the asset exists in the Cloudinary Console in the correct folder.

## Budget
- Real generations: 0 (uploads are free).
- Cloudinary credits: minimal.
