import { db } from "../src/prisma/db";
import { chargeCredits } from "../lib/data/credits";
import { randomUUID } from "crypto";

async function main() {
  const userId = "test-user-" + Date.now();
  const chatId = randomUUID();
  const messageId = randomUUID();
  const limit = 2;

  console.log(`Starting credit race test for user ${userId} with limit ${limit}...`);

  // Create required records
  await db.orm.public.User.create({ id: userId });
  const chat = await db.orm.public.Chat.create({ userId, title: "Race Test Chat" });
  const message = await db.orm.public.Message.create({ chatId: chat.id, role: "user", content: "Test prompt" });

  // 1. Test Idempotency (same key)
  const key = "race-test-" + Date.now();
  const promises = Array.from({ length: 5 }).map(() => 
    chargeCredits({
      userId,
      chatId: chat.id,
      messageId: message.id,
      type: "generate",
      cost: 1,
      limit,
      idempotencyKey: key,
    }).catch(e => ({ error: e.message }))
  );

  const results = await Promise.all(promises);
  const successes = results.filter((r: any) => r.generationId && !r.alreadyCharged).length;
  const alreadyCharged = results.filter((r: any) => r.alreadyCharged).length;
  
  console.log(`Idempotency: ${successes} new, ${alreadyCharged} already charged.`);
  
  if (successes !== 1) {
    throw new Error(`Expected exactly 1 success for same idempotency key, got ${successes}`);
  }

  // 2. Test Limit (different keys, concurrent)
  const promises2 = Array.from({ length: 5 }).map((_, i) => 
    chargeCredits({
      userId,
      chatId: chat.id,
      messageId: message.id,
      type: "generate",
      cost: 1,
      limit,
      idempotencyKey: key + "-limit-" + i,
    }).catch(e => ({ error: e.message }))
  );

  const results2 = await Promise.all(promises2);
  const successes2 = results2.filter((r: any) => r.generationId).length;
  const limitErrors = results2.filter((r: any) => r.error === "Monthly generation limit reached.").length;

  console.log(`Limit: ${successes2} successes (includes previous), ${limitErrors} limit errors.`);
  
  const totalGenerations = await db.orm.public.Generation.where({ userId }).all();
  console.log(`Total generations in DB: ${totalGenerations.length}`);

  if (totalGenerations.length > limit) {
    throw new Error(`OVERCHARGED! Total generations ${totalGenerations.length} > limit ${limit}`);
  }

  console.log("✅ Credit invariant holds.");
}

main().catch(console.error);
