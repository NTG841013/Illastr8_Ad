import { db } from "@/src/prisma/db";
import { param } from "@prisma/orm-postgres/runtime";
import { randomUUID } from "crypto";

export type GenerationType = "generate" | "refine" | "edit" | "fill" | "background" | "remove";

/**
 * Returns the number of generations used by the user in the current UTC month.
 * Counts all non-failed generations.
 */
export async function getMonthlyUsage(userId: string) {
  const startOfMonth = new Date();
  startOfMonth.setUTCDate(1);
  startOfMonth.setUTCHours(0, 0, 0, 0);

  // Prisma 8 query to count generations this month
  const generations = await db.orm.public.Generation
    .where((g) => g.userId.eq(userId))
    .where((g) => g.createdAt.gte(startOfMonth))
    .all();

  // Filter out failed ones manually if status filter is complex
  // Sum up the cost of all non-failed generations
  return generations
    .filter(g => g.status !== "failed")
    .reduce((acc, g) => acc + g.cost, 0);
}

/**
 * Charges credits for a generation by creating a Generation record and a 
 * CreditTransaction. Uses raw SQL and row-level locking to ensure the charge 
 * is conditional on the limit and atomic.
 */
type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function chargeCredits(params: {
  userId: string;
  orgId?: string | null;
  chatId: string;
  messageId: string;
  type: GenerationType;
  cost: number;
  limit: number;
  idempotencyKey: string;
}, tx?: DbTransaction) {
  const startOfMonth = new Date();
  startOfMonth.setUTCDate(1);
  startOfMonth.setUTCHours(0, 0, 0, 0);

  const generationId = randomUUID();
  const txId = randomUUID();

  const runner = tx || db;
  return await runner.transaction(async (txInner) => {
    // 1. Lock the user row to serialize charges for this user
    const lockPlan = txInner.raw.sql`SELECT "id" FROM "public"."User" WHERE "id" = ${params.userId} FOR UPDATE`.returnsRow({ id: "pg/text@1" }).build();
    for await (const _ of txInner.query(lockPlan)) { /* lock acquired */ }

    // 2. We use raw SQL to ensure the charge is conditional on the limit
    // and happens in one atomic step within the transaction.
    const plan = txInner.raw.sql`
        INSERT INTO "public"."Generation" ("id", "userId", "orgId", "chatId", "messageId", "type", "cost", "status", "idempotencyKey", "createdAt")
        SELECT ${generationId}, ${params.userId}, ${param(params.orgId ?? null, { codecId: "pg/text@1" })}, ${params.chatId}, ${params.messageId}, ${params.type}, ${params.cost}, 'queued', ${params.idempotencyKey}, NOW()
        WHERE (
          SELECT COALESCE(SUM("cost"), 0) FROM "public"."Generation" 
          WHERE "userId" = ${params.userId} 
          AND "createdAt" >= ${param(startOfMonth, { codecId: "pg/timestamptz-date@1" })} 
          AND "status" != 'failed'
        ) + ${params.cost} <= ${params.limit}
        ON CONFLICT ("idempotencyKey") DO NOTHING
        RETURNING "id"
      `.returnsRow({ id: "pg/text@1" }).build();

    const result = [];
    for await (const row of txInner.query(plan)) {
      result.push(row);
    }

    if (result.length === 0) {
      const existing = await txInner.orm.public.Generation.first({ idempotencyKey: params.idempotencyKey });
      if (existing) return { generationId: existing.id, alreadyCharged: true };
      
      throw new Error("Monthly generation limit reached.");
    }

    // 3. Record the transaction in the ledger
    await txInner.orm.public.CreditTransaction.create({
      id: txId,
      userId: params.userId,
      amount: -params.cost,
      type: "generation",
      generationId,
    });

    return { generationId, alreadyCharged: false };
  });
}

/**
 * Refunds credits for a failed generation.
 * Creates a CreditTransaction with a positive amount.
 */
export async function refundCredits(generationId: string) {
  const gen = await db.orm.public.Generation.first({ id: generationId });
  if (!gen) return;

  await db.transaction(async (tx) => {
    // Check if already refunded to prevent double refunds
    const existing = await tx.orm.public.CreditTransaction.first({ 
      generationId: gen.id, 
      type: "refund" 
    });
    if (existing) return;

    await tx.orm.public.CreditTransaction.create({
      userId: gen.userId,
      amount: gen.cost,
      type: "refund",
      generationId: gen.id,
    });
  });
}

/**
 * Ensures the user record exists in our database.
 * Users are created on their first write.
 */
export async function ensureUser(userId: string, tx?: DbTransaction) {
  const runner = tx || db;
  const user = await runner.orm.public.User.first({ id: userId });
  if (!user) {
    await runner.orm.public.User.create({
      id: userId,
    });
  }
}
