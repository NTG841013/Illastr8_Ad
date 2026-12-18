import { requireAuthContext } from "@/lib/auth";
import { StudioClient } from "./studio-client";
import { Suspense } from "react";
import { getEntitlements } from "@/lib/entitlements";
import { getChatsForUser } from "@/lib/data/chats";
import { io } from "next/cache";

async function AuthenticatedStudio({ searchParams }: { searchParams: Promise<{ chat?: string }> }) {
  const { chat: defaultChatId } = await searchParams;
  const { userId, orgId, orgSlug } = await requireAuthContext();
  await io();
  const chats = await getChatsForUser(userId, orgId);
  const entitlements = await getEntitlements();
  return (
    <StudioClient 
      initialChats={chats} 
      userId={userId} 
      orgId={orgId}
      orgSlug={orgSlug}
      defaultChatId={defaultChatId} 
      entitlements={entitlements}
    />
  );
}

export default function StudioPage(props: { searchParams: Promise<{ chat?: string }> }) {
  return (
    <Suspense fallback={<div className="h-screen w-full bg-chalk" />}>
      <AuthenticatedStudio searchParams={props.searchParams} />
    </Suspense>
  );
}
