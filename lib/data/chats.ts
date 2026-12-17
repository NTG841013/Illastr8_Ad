import { db } from "@/src/prisma/db";
import { ResultType } from "@prisma/orm-postgres/components/runtime";
import { Chat as UIChat } from "./mock";
import { getTransformedSignedUrl, AspectRatio } from "@/lib/cloudinary/delivery";

export async function getChatsForUser(userId: string, orgId?: string | null): Promise<UIChat[]> {
  const query = orgId
    ? db.orm.public.Chat.where({ orgId })
    : db.orm.public.Chat.where({ userId, orgId: null });

  const dbChats = await query
    .orderBy((c) => c.createdAt.desc())
    .include('rootAsset')
    .include('messages', (m) => 
      m.orderBy((msg) => msg.createdAt.asc())
       .include('generations', (g) => 
         g.include('assets')
       )
    )
    .all();

  return dbChats.map(chat => {
    const getDisplayUrl = (asset: { cloudinaryId: string, url: string }, aspectRatio: AspectRatio = "1:1") => {
      if (asset.cloudinaryId.startsWith('users/') || asset.cloudinaryId.startsWith('generations/')) {
        const type = asset.url.includes('/authenticated/') ? 'authenticated' : 'upload';
        return getTransformedSignedUrl(asset.cloudinaryId, {
          type,
          headline: chat.headline || undefined,
          aspectRatio,
        });
      }
      return asset.url;
    };

    const firstGenAsset = chat.messages
      .flatMap(m => m.generations.flatMap(g => g.assets))[0];
    
    const displayAsset = firstGenAsset || chat.rootAsset;
    const thumbnail = displayAsset ? getDisplayUrl(displayAsset, "1:1") : '/samples/1.png';
    const rootAssetUrl = chat.rootAsset ? getDisplayUrl(chat.rootAsset, "1:1") : undefined;

    return {
      id: chat.id,
      title: chat.title,
      timestamp: chat.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      thumbnail,
      headline: chat.headline || undefined,
      rootAssetUrl,
      orgId: chat.orgId,
      messages: chat.messages.map((msg, index) => {
        const latestGen = msg.generations[msg.generations.length - 1];
        const variations = msg.generations.flatMap(g => 
          g.assets.map(a => ({ 
            id: a.id, 
            url: getDisplayUrl(a, "1:1"),
            url4x5: getDisplayUrl(a, "4:5"),
            cloudinaryId: a.cloudinaryId,
            parentId: a.parentId,
            width: a.width,
            height: a.height,
            generationType: g.type,
          }))
        );

        // Show root asset on the first user message
        const imageUrl = (index === 0 && msg.role === 'user') ? rootAssetUrl : undefined;

        return {
          id: msg.id,
          role: msg.role,
          content: msg.content,
          timestamp: msg.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: latestGen?.status,
          imageUrl,
          variations: variations.length > 0 ? variations : undefined,
          userId: msg.userId || undefined,
          senderName: msg.senderName || undefined,
          senderImageUrl: msg.senderImageUrl || undefined,
        };
      }),
    };
  });
}

export type ChatWithMessages = ResultType<ReturnType<typeof getChatsForUser>>[number];
