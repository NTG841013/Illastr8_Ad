import { db } from '@/src/prisma/db';
import { refundCredits } from '@/lib/data/credits';

async function sweep() {
  console.log('[SWEEP] Starting sweep for stuck jobs...');
  
  const ninetySecondsAgo = new Date(Date.now() - 90 * 1000);
  
  const stuckGens = await db.orm.public.Generation
    .where(g => g.status.in(['queued', 'running']))
    .where(g => g.createdAt.lt(ninetySecondsAgo))
    .all();
    
  console.log(`[SWEEP] Found ${stuckGens.length} stuck jobs.`);
  
  for (const gen of stuckGens) {
    console.log(`[SWEEP] Failing stuck job ${gen.id} (status: ${gen.status}, cost: ${gen.cost})`);
    
    await db.transaction(async (tx) => {
      // Mark as failed
      await tx.orm.public.Generation.where({ id: gen.id }).update({
        status: 'failed',
        error: 'Job timed out or was stuck.'
      });
      
      // Refund credits (refundCredits handles internal transaction and checks)
    });
    
    // We call refundCredits outside the manual transaction because it starts its own
    await refundCredits(gen.id);
  }
  
  console.log('[SWEEP] Sweep complete.');
  process.exit(0);
}

sweep().catch(err => {
  console.error('[SWEEP] Sweep crashed:', err);
  process.exit(1);
});
