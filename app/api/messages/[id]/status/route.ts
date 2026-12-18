import { db } from "@/src/prisma/db";
import { requireUserId } from "@/lib/auth";
import { getSignedUrl } from "@/lib/cloudinary/delivery";

/**
 * Narrow route to poll for a message's generation status.
 * Returns the status of the latest generation and any variations created.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await requireUserId();
  const { id: messageId } = await params;

  const msg = await db.orm.public.Message
    .where({ id: messageId })
    .include('chat')
    .include('generations', (g) => 
      g.orderBy((gen) => gen.createdAt.desc())
       .include('assets')
    )
    .first();

  if (!msg || msg.chat.userId !== userId) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const latestGen = msg.generations[0];
  
  // Map assets to variations, ensuring all internal assets use signed URLs
  const variations = latestGen?.assets.map(a => ({
    id: a.id,
    url: (a.cloudinaryId.startsWith('users/') || a.cloudinaryId.startsWith('generations/'))
      ? getSignedUrl(a.cloudinaryId) 
      : a.url 
  }));

  return Response.json({
    id: msg.id,
    status: latestGen?.status || "succeeded",
    variations: variations?.length ? variations : undefined,
  });
}
