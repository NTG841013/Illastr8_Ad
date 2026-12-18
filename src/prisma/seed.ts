import { db } from './db';
import { randomUUID } from 'node:crypto';

const USER_ID = 'user_3NU0Rf3jr51mi034yfehayGHzem';

async function main() {
  console.log('Seeding database...');

  // Create User if not exists
  const existingUser = await db.orm.public.User.first({ id: USER_ID });
  if (!existingUser) {
    await db.orm.public.User.create({
      id: USER_ID,
    });
  }

  // Chat 1: Perfume Campaign
  const chat1Id = randomUUID();
  await db.orm.public.Chat.create({
    id: chat1Id,
    userId: USER_ID,
    title: 'Perfume Campaign',
  });

  const m1Id = randomUUID();
  await db.orm.public.Message.create({
    id: m1Id,
    chatId: chat1Id,
    role: 'user',
    content: 'Create a luxury perfume campaign for our new fragrance.',
  });

  const m2Id = randomUUID();
  await db.orm.public.Message.create({
    id: m2Id,
    chatId: chat1Id,
    role: 'assistant',
    content: "Got it. I'll generate a high-end product ad with a refined, editorial look. Prefer any specific style or mood?",
  });

  const m3Id = randomUUID();
  await db.orm.public.Message.create({
    id: m3Id,
    chatId: chat1Id,
    role: 'user',
    content: 'Luxurious, modern, minimal. Use soft light, flower elements, and an elegant headline.',
  });

  const m4Id = randomUUID();
  await db.orm.public.Message.create({
    id: m4Id,
    chatId: chat1Id,
    role: 'assistant',
    content: 'Perfect. Here are 3 ad concepts for your perfume.',
  });

  const gen1Id = randomUUID();
  await db.orm.public.Generation.create({
    id: gen1Id,
    userId: USER_ID,
    chatId: chat1Id,
    messageId: m4Id,
    status: 'succeeded',
    type: 'generate',
    cost: 2,
    idempotencyKey: randomUUID(),
  });

  const assets = [
    { id: randomUUID(), url: '/samples/1.png', cloudinaryId: 'sample' },
    { id: randomUUID(), url: '/samples/2.png', cloudinaryId: 'sample_2' },
    { id: randomUUID(), url: '/samples/3.png', cloudinaryId: 'sample_3' },
  ];

  for (const asset of assets) {
    await db.orm.public.Asset.create({
      id: asset.id,
      userId: USER_ID,
      chatId: chat1Id,
      generationId: gen1Id,
      url: asset.url,
      cloudinaryId: asset.cloudinaryId,
      width: 1024,
      height: 1024,
    });
  }

  // Update selected and root asset
  await db.orm.public.Chat.where({ id: chat1Id }).update({
    rootAssetId: assets[0].id,
    selectedAssetId: assets[0].id,
  });

  // Chat 2: Sneaker Launch
  const chat2Id = randomUUID();
  await db.orm.public.Chat.create({
    id: chat2Id,
    userId: USER_ID,
    title: 'Sneaker Launch',
  });

  const m5Id = randomUUID();
  await db.orm.public.Message.create({
    id: m5Id,
    chatId: chat2Id,
    role: 'user',
    content: 'Generate a futuristic sneaker ad in a neon city.',
  });

  const m6Id = randomUUID();
  await db.orm.public.Message.create({
    id: m6Id,
    chatId: chat2Id,
    role: 'assistant',
    content: "I'm working on that neon city look for your sneakers.",
  });

  await db.orm.public.Generation.create({
    id: randomUUID(),
    userId: USER_ID,
    chatId: chat2Id,
    messageId: m6Id,
    status: 'succeeded',
    type: 'generate',
    cost: 2,
    idempotencyKey: randomUUID(),
  });

  // Chat 3: Headphone Ad
  const chat3Id = randomUUID();
  await db.orm.public.Chat.create({
    id: chat3Id,
    userId: USER_ID,
    title: 'Headphone Ad',
  });

  const m7Id = randomUUID();
  await db.orm.public.Message.create({
    id: m7Id,
    chatId: chat3Id,
    role: 'user',
    content: 'Minimalist headphone ad on a marble stand.',
  });

  const m8Id = randomUUID();
  await db.orm.public.Message.create({
    id: m8Id,
    chatId: chat3Id,
    role: 'assistant',
    content: 'Something went wrong while generating the concepts. Please try again.',
  });

  await db.orm.public.Generation.create({
    id: randomUUID(),
    userId: USER_ID,
    chatId: chat3Id,
    messageId: m8Id,
    status: 'failed',
    type: 'generate',
    cost: 0,
    idempotencyKey: randomUUID(),
    error: 'Cloudinary API timeout',
  });

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.close();
  });
