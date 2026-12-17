"use server";

import { requireUserId, requireAuthContext } from "@/lib/auth";
import { currentUser } from "@clerk/nextjs/server";
import { verifyUserAsset } from "@/lib/cloudinary/verify";
import { getEntitlements } from "@/lib/entitlements";
import { getMonthlyUsage, ensureUser, chargeCredits, GenerationType } from "@/lib/data/credits";
import { db } from "@/src/prisma/db";
import { redirect } from "next/navigation";
import { after } from "next/server";

import { startGenerationJob } from "@/lib/jobs/cloudinary";
import { getSignedUrl } from "@/lib/cloudinary/delivery";
import { getAssistantResponse } from "@/lib/ai/responses";

/**
 * Server action to start a new generation chat.
 * 1. Validates user and entitlements.
 * 2. Verifies Cloudinary asset ownership.
 * 3. Creates Chat, Message, and Generation records in a transaction.
 * 4. Deducts credits.
 * 5. Triggers background AI job.
 */
export async function startGeneration(formData: FormData) {
  const { userId, orgId } = await requireAuthContext();
  const user = await currentUser();
  const senderName = user ? (user.fullName || user.firstName || user.username || "Team Member") : null;
  const senderImageUrl = user?.imageUrl || null;
  
  const prompt = formData.get("prompt") as string;
  const variations = parseInt(formData.get("variations") as string) || 2;
  const publicId = formData.get("publicId") as string;
  const headline = formData.get("headline") as string || null;

  if (!prompt || prompt.length > 500) {
    throw new Error("Prompt must be between 1 and 500 characters.");
  }

  if (!publicId) {
    throw new Error("A product photo is required to start.");
  }

  // 1. Check entitlements and monthly usage
  const entitlements = await getEntitlements();
  if (variations > entitlements.maxVariations) {
    throw new Error(`Your plan allows up to ${entitlements.maxVariations} variations.`);
  }

  const usage = await getMonthlyUsage(userId);
  if (usage + variations > entitlements.monthlyGenerations) {
    throw new Error("You have reached your monthly generation limit.");
  }

  // 2. Verify Cloudinary asset exists and belongs to user
  const assetInfo = await verifyUserAsset(publicId, userId);

  // 3. Database transaction for atomic setup
  const result = await db.transaction(async (tx) => {
    // Ensure user record exists for foreign keys
    await ensureUser(userId, tx);

    // Double check usage inside transaction for strict atomicity if needed
    // But for this project, the pre-check is likely enough for now 
    // given it's a ledger.

    // Create the Chat first
    const newChat = await tx.orm.public.Chat.create({
      userId,
      orgId,
      title: prompt.slice(0, 30) + (prompt.length > 30 ? "..." : ""),
      headline,
    });

    // Create the Root Asset
    const rootAsset = await tx.orm.public.Asset.create({
      userId,
      orgId,
      chatId: newChat.id,
      cloudinaryId: publicId,
      url: assetInfo.secure_url,
      width: assetInfo.width,
      height: assetInfo.height,
    });

    // Link Chat to its root asset
    const updatedChat = await tx.orm.public.Chat.where({ id: newChat.id }).update({
      rootAssetId: rootAsset.id,
      selectedAssetId: rootAsset.id,
    });

    if (!updatedChat) throw new Error("Chat setup failed");

    // Create the initial User Message
    await tx.orm.public.Message.create({
      chatId: updatedChat.id,
      userId,
      senderName,
      senderImageUrl,
      role: "user",
      content: prompt,
    });

    // Create the Assistant response message
    const assistantMessage = await tx.orm.public.Message.create({
      chatId: updatedChat.id,
      role: "assistant",
      content: getAssistantResponse(prompt, "generate"),
    });

    // Charge credits and create Generation record, linked to Assistant message
    const { generationId } = await chargeCredits({
      userId,
      orgId,
      chatId: updatedChat.id,
      messageId: assistantMessage.id,
      type: "generate",
      cost: variations,
      limit: entitlements.monthlyGenerations,
      idempotencyKey: `${assistantMessage.id}:gen`,
    }, tx);

    return { chat: updatedChat, generationId };
  });

  // 4. Trigger background AI job
  after(async () => {
    await startGenerationJob(result.generationId);
  });

  if (!result.chat) throw new Error("Chat creation failed");

  // 5. Success: Go to the new studio chat
  redirect(`/studio?chat=${result.chat.id}`);
}

/**
 * Helper to perform a refined action (edit, background, remove, refine).
 */
async function performRefinedAction(chatId: string, prompt: string, type: GenerationType) {
  const { userId, orgId } = await requireAuthContext();
  const user = await currentUser();
  const senderName = user ? (user.fullName || user.firstName || user.username || "Team Member") : null;
  const senderImageUrl = user?.imageUrl || null;

  if (!chatId || !prompt) {
    throw new Error("Chat ID and prompt are required.");
  }

  // 1. Check entitlements and usage (costs 1 credit)
  const entitlements = await getEntitlements();
  const usage = await getMonthlyUsage(userId);
  if (usage + 1 > entitlements.monthlyGenerations) {
    throw new Error("You have reached your monthly generation limit.");
  }

  const query = orgId
    ? db.orm.public.Chat.where({ id: chatId, orgId })
    : db.orm.public.Chat.where({ id: chatId, userId, orgId: null });

  const chat = await query
    .include('selectedAsset')
    .first();

  if (!chat) throw new Error("Chat not found");

  // 2. Transaction to add messages and charge credits
  const { assistantMessageId, generationId } = await db.transaction(async (tx) => {
    // User message
    await tx.orm.public.Message.create({
      chatId,
      userId,
      senderName,
      senderImageUrl,
      role: "user",
      content: prompt,
    });

    // Assistant message
    const assistantMessage = await tx.orm.public.Message.create({
      chatId,
      role: "assistant",
      content: getAssistantResponse(prompt, type),
    });

    const { generationId } = await chargeCredits({
      userId,
      orgId: chat.orgId,
      chatId,
      messageId: assistantMessage.id,
      type,
      cost: 1, 
      limit: entitlements.monthlyGenerations,
      idempotencyKey: `${assistantMessage.id}:${type}`,
    }, tx);

    return { assistantMessageId: assistantMessage.id, generationId };
  });

  // 3. Trigger background job
  after(async () => {
    await startGenerationJob(generationId);
  });

  return { success: true, messageId: assistantMessageId };
}

/**
 * Server action to refine a generation with a follow-up prompt.
 */
export async function refineChat(formData: FormData) {
  const chatId = formData.get("chatId") as string;
  const prompt = formData.get("prompt") as string;
  return performRefinedAction(chatId, prompt, "refine");
}

/**
 * Server action to edit the selected asset.
 */
export async function editAsset(formData: FormData) {
  const chatId = formData.get("chatId") as string;
  const prompt = formData.get("prompt") as string;
  return performRefinedAction(chatId, prompt, "edit");
}

/**
 * Server action to replace the background.
 */
export async function replaceBackground(formData: FormData) {
  const chatId = formData.get("chatId") as string;
  const prompt = formData.get("prompt") as string;
  return performRefinedAction(chatId, prompt, "background");
}

/**
 * Server action to remove an object.
 */
export async function removeObject(formData: FormData) {
  const chatId = formData.get("chatId") as string;
  const prompt = formData.get("prompt") as string;
  return performRefinedAction(chatId, prompt, "remove");
}

/**
 * Server action to retry a failed generation.
 */
export async function retryGeneration(messageId: string) {
  const { userId, orgId } = await requireAuthContext();
  
  const msg = await db.orm.public.Message
    .where({ id: messageId })
    .include('chat')
    .first();

  if (!msg) {
    throw new Error("Message not found.");
  }

  const isAuthorized = orgId 
    ? msg.chat.orgId === orgId 
    : (msg.chat.userId === userId && (!msg.chat.orgId || msg.chat.orgId === null));

  if (!isAuthorized) {
    throw new Error("Message not found.");
  }

  const entitlements = await getEntitlements();
  
  // Find the failed generation to get the original cost and type
  const lastGen = await db.orm.public.Generation
    .where({ messageId: msg.id })
    .orderBy(g => g.createdAt.desc())
    .first();
  
  const cost = lastGen?.cost || 1;
  const usage = await getMonthlyUsage(userId);
  if (usage + cost > entitlements.monthlyGenerations) {
    throw new Error("You have reached your monthly generation limit.");
  }

  // Charge credits again for the retry
  const { generationId } = await db.transaction(async (tx) => {
    return await chargeCredits({
      userId,
      orgId: msg.chat.orgId,
      chatId: msg.chatId,
      messageId: msg.id,
      type: lastGen?.type || "refine",
      cost, 
      limit: entitlements.monthlyGenerations,
      idempotencyKey: `${msg.id}:retry:${Date.now()}`,
    }, tx);
  });

  after(async () => {
    await startGenerationJob(generationId);
  });

  return { success: true };
}

/**
 * Updates the selected asset for a chat.
 */
export async function selectAsset(chatId: string, assetId: string) {
  const { userId, orgId } = await requireAuthContext();
  const query = orgId
    ? db.orm.public.Chat.where({ id: chatId, orgId })
    : db.orm.public.Chat.where({ id: chatId, userId, orgId: null });

  const chat = await query.first();
  if (!chat) throw new Error("Chat not found.");

  await db.orm.public.Chat
    .where({ id: chatId })
    .update({ selectedAssetId: assetId });
  return { success: true };
}

/**
 * Updates the headline for a chat.
 */
export async function updateHeadline(chatId: string, headline: string) {
  const { userId, orgId } = await requireAuthContext();
  const query = orgId
    ? db.orm.public.Chat.where({ id: chatId, orgId })
    : db.orm.public.Chat.where({ id: chatId, userId, orgId: null });

  const chat = await query.first();
  if (!chat) throw new Error("Chat not found.");

  await db.orm.public.Chat
    .where({ id: chatId })
    .update({ headline });
  return { success: true };
}

/**
 * Server action to generate or reuse a 16:9 generative fill for an asset.
 * If a 16:9 filled asset already exists for this parent asset, it reuses it without charging credits.
 * Otherwise, it charges 1 credit and starts a background fill job.
 */
export async function generateFill(chatId: string, assetId: string) {
  const { userId, orgId } = await requireAuthContext();

  if (!chatId || !assetId) {
    throw new Error("Chat ID and Asset ID are required.");
  }

  const query = orgId
    ? db.orm.public.Chat.where({ id: chatId, orgId })
    : db.orm.public.Chat.where({ id: chatId, userId, orgId: null });

  const chat = await query.first();
  if (!chat) throw new Error("Chat not found");

  // Check if this asset is already 16:9 or if a 16:9 fill already exists for it
  const targetAsset = await db.orm.public.Asset.where({ id: assetId, chatId }).first();
  if (!targetAsset) throw new Error("Asset not found");

  // 1. Check if the asset itself is already 16:9
  if (targetAsset.width && targetAsset.height && targetAsset.width / targetAsset.height > 1.5) {
    await db.orm.public.Chat.where({ id: chatId }).update({ selectedAssetId: targetAsset.id });
    return { success: true, assetId: targetAsset.id, reused: true };
  }

  // 2. Check if a child asset with generative fill already exists
  const existingChildren = await db.orm.public.Asset
    .where({ chatId, parentId: assetId })
    .include('generation')
    .all();

  const succeededFill = existingChildren.find(
    (a) => (a.generation?.type === "fill" && a.generation.status === "succeeded") || (a.width && a.height && a.width / a.height > 1.5)
  );

  if (succeededFill) {
    await db.orm.public.Chat.where({ id: chatId }).update({ selectedAssetId: succeededFill.id });
    return { success: true, assetId: succeededFill.id, reused: true };
  }

  // 3. Otherwise, check entitlements and monthly usage (costs 1 credit)
  const entitlements = await getEntitlements();
  const usage = await getMonthlyUsage(userId);
  if (usage + 1 > entitlements.monthlyGenerations) {
    throw new Error("You have reached your monthly generation limit.");
  }

  // 4. Charge credits and trigger background fill job
  const { assistantMessageId, generationId } = await db.transaction(async (tx) => {
    await tx.orm.public.Chat.where({ id: chatId }).update({ selectedAssetId: assetId });

    const assistantMessage = await tx.orm.public.Message.create({
      chatId,
      role: "assistant",
      content: getAssistantResponse("16:9 fill", "fill"),
    });

    const { generationId } = await chargeCredits({
      userId,
      orgId: chat.orgId,
      chatId,
      messageId: assistantMessage.id,
      type: "fill",
      cost: 1,
      limit: entitlements.monthlyGenerations,
      idempotencyKey: `${assetId}:fill`,
    }, tx);

    return { assistantMessageId: assistantMessage.id, generationId };
  });

  after(async () => {
    await startGenerationJob(generationId);
  });

  return { success: true, messageId: assistantMessageId, generationId, reused: false };
}

/**
 * Returns a signed download URL for an asset with headline overlay, aspect ratio, and attachment filename.
 */
export async function getSignedDownloadUrl(
  chatId: string,
  assetId: string,
  aspectRatio: "1:1" | "4:5" | "16:9" = "1:1"
) {
  const { userId, orgId } = await requireAuthContext();

  const query = orgId
    ? db.orm.public.Chat.where({ id: chatId, orgId })
    : db.orm.public.Chat.where({ id: chatId, userId, orgId: null });

  const chat = await query.first();
  if (!chat) throw new Error("Chat not found.");

  const asset = await db.orm.public.Asset.where({ id: assetId, chatId }).first();
  if (!asset) throw new Error("Asset not found.");

  const type = asset.url.includes("/authenticated/") || asset.cloudinaryId.startsWith("generations/") || asset.cloudinaryId.startsWith("users/") ? "authenticated" : "upload";

  const titleSlug = (chat.title || "illastr8-ad")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "illastr8-ad";
  const ratioSlug = aspectRatio === "4:5" ? "4x5" : aspectRatio === "16:9" ? "16x9" : "square";
  const fileName = `${titleSlug}-${ratioSlug}`;

  const { getTransformedSignedUrl } = await import("@/lib/cloudinary/delivery");
  return getTransformedSignedUrl(asset.cloudinaryId, {
    type,
    headline: chat.headline || undefined,
    aspectRatio,
    attachment: fileName,
  });
}

/**
 * Generates a signed URL for a preview of an uploaded asset.
 * Only works for assets belonging to the authenticated user.
 */
export async function getSignedUploadPreview(publicId: string) {
  const userId = await requireUserId();
  try {
    // Verify ownership before signing
    const assetInfo = await verifyUserAsset(publicId, userId);
    return getSignedUrl(publicId, { 
      type: assetInfo.type,
      width: 400, 
      height: 400, 
      crop: "limit" 
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[ACTION] getSignedUploadPreview failed for ${publicId}:`, message);
    throw error;
  }
}
