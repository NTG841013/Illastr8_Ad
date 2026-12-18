import { db } from "@/src/prisma/db";
import { cloudinary } from "@/lib/cloudinary/config";
import { getSignedUrl } from "@/lib/cloudinary/delivery";
import { refundCredits } from "@/lib/data/credits";

/**
 * Starts the Cloudinary Image Generation job for a given Generation record.
 * This is called within an after() block.
 */
export async function startGenerationJob(generationId: string) {
  const gen = await db.orm.public.Generation
    .where({ id: generationId })
    .include('chat', (c) => c.include('rootAsset').include('selectedAsset'))
    .include('message')
    .first();

  if (!gen || !gen.chat || !gen.chat.rootAsset) {
    console.error(`[JOB] Generation ${generationId} not found or missing relations.`);
    return;
  }

  // 1. Move status to running
  await db.orm.public.Generation.where({ id: generationId }).update({ status: "running" });

  try {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");

    const variationCount = gen.cost;
    
    // For refinement/edit/fill, we use the selected asset as reference if it exists,
    // otherwise fallback to the root product photo.
    const referenceAsset = gen.chat.selectedAsset || gen.chat.rootAsset;
    const rootPublicId = referenceAsset.cloudinaryId;

    // Handle 16:9 generative fill action
    if (gen.type === "fill") {
      const targetPublicId = `generations/${generationId}_v1`;
      const refType = referenceAsset.url.includes("/authenticated/") || rootPublicId.startsWith("generations/") || rootPublicId.startsWith("users/") ? "authenticated" : "upload";
      
      const signedSourceUrl = getSignedUrl(rootPublicId, {
        type: refType,
        transformation: [{ crop: "pad", aspect_ratio: "16:9", background: "gen_fill" }],
      });

      console.log(`[JOB] Executing 16:9 generative fill for Gen ${generationId} from ${rootPublicId}...`);

      const uploadResult = await cloudinary.uploader.upload(signedSourceUrl, {
        public_id: targetPublicId.split("/").pop(),
        folder: "generations",
        type: "authenticated",
        overwrite: true,
      });

      const finalUrl = getSignedUrl(uploadResult.public_id, { type: "authenticated" });
      const newAsset = await db.orm.public.Asset.create({
        userId: gen.userId,
        orgId: gen.orgId,
        chatId: gen.chatId,
        generationId: gen.id,
        parentId: referenceAsset.id,
        cloudinaryId: uploadResult.public_id,
        url: finalUrl,
        width: uploadResult.width,
        height: uploadResult.height,
        metadata: { aspectRatio: "16:9" },
      });

      await db.orm.public.Chat.where({ id: gen.chatId }).update({
        selectedAssetId: newAsset.id,
      });

      await db.orm.public.Generation.where({ id: generationId }).update({ status: "succeeded" });
      console.log(`[JOB] Generative fill ${generationId} succeeded.`);
      return;
    }

    // The Generation is now linked to the Assistant message.
    // The user's prompt is in the message right before it.
    const userMsg = await db.orm.public.Message
      .where({ chatId: gen.chatId, role: "user" })
      .orderBy(m => m.createdAt.desc())
      .first();

    let prompt = userMsg?.content || gen.message.content;
    
    // Add prompt hints based on generation type
    if (gen.type === "background") {
      prompt = `Replace the background with: ${prompt}`;
    } else if (gen.type === "remove") {
      prompt = `Remove: ${prompt}`;
    }

    // Fetch the asset_id from Cloudinary as required by the generation API
    const rootResource = await cloudinary.api.resource(rootPublicId, { 
      type: rootPublicId.startsWith("generations/") ? "authenticated" : "authenticated" 
    }).catch(() => cloudinary.api.resource(rootPublicId, { type: "upload" }));
    
    const rootAssetId = rootResource.asset_id;

    console.log(`[JOB] Requesting ${variationCount} variations for Gen ${generationId} using asset ${rootAssetId}`);

    // 2. Fire requests to Cloudinary (one per variation)
    const variationTasks = await Promise.all(
      Array.from({ length: variationCount }).map(async (_, i) => {
        // Deterministic public ID for the result
        const targetPublicId = `generations/${generationId}_v${i + 1}`;
        
        const payload = {
          prompt,
          reference_images: [
            {
              source_type: "managed_asset",
              asset_id: rootAssetId,
            },
          ],
          model: {
            family: "gpt-image",
            tier: "standard",
          },
          target: {
            target_type: "managed_asset",
            public_id: targetPublicId,
          },
          async: true, // Run in background at Cloudinary
        };

        const resp = await fetch(
          `https://api.cloudinary.com/v2/generate/${cloudName}/image_to_image`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Basic ${auth}`,
            },
            body: JSON.stringify(payload),
          }
        );

        if (!resp.ok) {
          const err = await resp.text();
          throw new Error(`Cloudinary API failed for variation ${i + 1}: ${err}`);
        }

        const data = await resp.json();
        return { task_id: data.data.task_id, targetPublicId };
      })
    );

    // 3. Poll for results (Max 90 seconds per AGENTS.md)
    const startTime = Date.now();
    const timeout = 90000;
    const completedTasks: string[] = [];

    while (Date.now() - startTime < timeout && completedTasks.length < variationCount) {
      // Wait 2 seconds between checks
      await new Promise(resolve => setTimeout(resolve, 2000));

      for (const task of variationTasks) {
        if (completedTasks.includes(task.task_id)) continue;

        try {
          const resp = await fetch(
            `https://api.cloudinary.com/v2/generate/${cloudName}/tasks/${task.task_id}`,
            {
              headers: { Authorization: `Basic ${auth}` },
            }
          );
          
          if (!resp.ok) continue;

          const data = await resp.json();
          const status = data.data.status;

          if (status === "completed") {
            const asset = data.data.result.assets[0];
            const publicId = asset.storage.public_id;

            console.log(`[JOB] Task ${task.task_id} completed. Renaming to authenticated...`);
            
            // Rename to 'authenticated' type for security
            await cloudinary.uploader.rename(publicId, publicId, {
              type: "upload",
              to_type: "authenticated",
              overwrite: true
            });

            // Create the Asset record in our DB
            const finalUrl = getSignedUrl(publicId);
            const newAsset = await db.orm.public.Asset.create({
              userId: gen.userId,
              orgId: gen.orgId,
              chatId: gen.chatId,
              generationId: gen.id,
              parentId: referenceAsset.id,
              cloudinaryId: publicId,
              url: finalUrl,
              width: asset.width,
              height: asset.height,
            });

            // Automatically select the new asset if it's a single-variation refinement
            if (variationCount === 1) {
              await db.orm.public.Chat.where({ id: gen.chatId }).update({
                selectedAssetId: newAsset.id
              });
            }

            completedTasks.push(task.task_id);
          } else if (status === "failed") {
            throw new Error(`Cloudinary generation failed for task ${task.task_id}: ${data.data.error?.message || "Unknown error"}`);
          }
        } catch (e) {
          // Errors in single tasks are logged but don't kill the whole loop unless it's a critical failure
          console.error(`[JOB] Error polling task ${task.task_id}:`, e);
        }
      }
    }

    if (completedTasks.length === variationCount) {
      await db.orm.public.Generation.where({ id: generationId }).update({ status: "succeeded" });
      console.log(`[JOB] Generation ${generationId} succeeded.`);
    } else {
      throw new Error(`Timed out waiting for ${variationCount - completedTasks.length} variations.`);
    }

  } catch (error) {
    console.error(`[JOB] Generation ${generationId} failed:`, error);
    await db.orm.public.Generation.where({ id: generationId }).update({ 
      status: "failed", 
      error: String(error) 
    });
    
    // Refund credits on failure
    await refundCredits(generationId);
  }
}
