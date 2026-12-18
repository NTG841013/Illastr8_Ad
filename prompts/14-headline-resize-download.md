# 14 · Headline, Resize and Download in Preview

Status: done

**Request:** Add a headline, resize and download to the preview using the cloudinary skills. Draw the headline on the image with a text overlay instead of saving a new file, make the 4 by 5 a smart crop, and make the 16 by 9 a generative fill that runs once and is reused after that. Give the downloads a readable file name.

## Goal

Enable studio users to add headlines, resize ad variations to 1:1, 4:5, or 16:9, and download them with readable filenames. Headlines are drawn on-the-fly via Cloudinary text overlays without creating new files. 4:5 resizing uses Cloudinary smart cropping (`ar_4:5,c_fill,g_auto`) derived via signed URLs. 16:9 uses Cloudinary generative fill (`ar_16:9,b_gen_fill,c_pad`), which charges 1 credit, runs as a background job, saves an authenticated asset, and is reused on subsequent requests without additional charges. Downloads use Cloudinary's `fl_attachment:<readable_filename>` flag.

## Out of scope

- Multi-font style editors.
- Third-party storage destinations.

## Decisions

- **Headline Text Overlay:** Use Cloudinary delivery URL transformation `overlay: { font_family: 'Arial', font_size: 48, font_weight: 'bold', text: headline }, color: '#0E111B', gravity: 'north', y: 50, width: 850, crop: 'fit'` to draw headlines directly on delivered images instead of rendering client HTML overlays or storing duplicate files.
- **4:5 Smart Crop:** Derive on-the-fly via signed URL transformation `crop: 'fill', aspect_ratio: '4:5', gravity: 'auto'` (`ar_4:5,c_fill,g_auto`), costing 0 credits.
- **16:9 Generative Fill:** Outpaint with `ar_16:9,b_gen_fill,c_pad`, upload as a permanent `authenticated` asset in `generations/`, link via `parentId`, and reuse existing 16:9 child assets whenever selected. Costs 1 credit on initial generation.
- **Readable Downloads:** Format download filenames as `${titleSlug}-${aspectRatioSlug}-v${versionNumber}.png` using Cloudinary's `fl_attachment` flag and client-side download attributes.

## Design

- **Principle:** Derive cheap (headlines, 4:5 crops, downloads), store expensive (16:9 generative fill), with immutable asset lineage.
- **Invariants:** 
  - Ownership: All queries and actions check `userId` and workspace `orgId`.
  - Credits: Conditional 1-credit charge for 16:9 fill with automated refund on job failure.
  - Idempotency: Keyed by `${assetId}:fill`.
  - Asset pixels are immutable: 16:9 fill creates a new `Asset` with `parentId`.

## Steps

- [x] 1. Implement `getTransformedSignedUrl` in `lib/cloudinary/delivery.ts` supporting text overlays, 4:5 smart crop, and readable attachment filenames.
- [x] 2. Update `lib/data/chats.ts` and `lib/data/mock.ts` to attach transformed signed URLs and lineage data (`parentId`, `cloudinaryId`, `generationType`) to variations.
- [x] 3. Implement `generateFill` and `getSignedDownloadUrl` server actions in `lib/actions/generate.ts`.
- [x] 4. Update `lib/jobs/cloudinary.ts` to execute 16:9 generative fill and persist the resulting asset with `parentId`.
- [x] 5. Redesign `components/studio/preview-panel.tsx` with aspect ratio selector (1:1, 4:5, 16:9), headline editor, and readable filename downloader.
- [x] 6. Connect `app/studio/studio-client.tsx` to pass chat details and fill actions to `PreviewPanel`.

## Result

Added headline overlays, 4:5 smart crop, 16:9 generative fill with reuse, and readable filename downloads to the preview panel.

## What we learned

Combining signed Cloudinary URL transformations with deterministic asset persistence allows instantaneous presentation adjustments (text overlays and smart crops at 0 credit cost) while maintaining immutable lineage for heavy generative operations (16:9 fill).
