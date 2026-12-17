"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Sparkles, Image as ImageIcon } from "lucide-react";
import { Header, CornerBrackets } from "@/components/header";
import { ChatSidebar } from "@/components/studio/sidebar";
import { ChatArea } from "@/components/studio/chat-area";
import { PreviewPanel } from "@/components/studio/preview-panel";
import { EmptyState } from "@/components/studio/empty-state";
import { cn } from "@/lib/utils";
import { Chat, Variation } from "@/lib/data/mock";
import { getEntitlements } from "@/lib/entitlements";
import { selectAsset, updateHeadline, generateFill } from "@/lib/actions/generate";

export function StudioClient({ 
  initialChats, 
  userId,
  orgId,
  orgSlug,
  defaultChatId,
  entitlements 
}: { 
  initialChats: Chat[], 
  userId: string,
  orgId?: string | null,
  orgSlug?: string | null,
  defaultChatId?: string,
  entitlements: Awaited<ReturnType<typeof getEntitlements>>
}) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  const initialSelectedChat = defaultChatId 
    ? initialChats.find(c => c.id === defaultChatId) || null
    : null;
    
  const [selectedChat, setSelectedChat] = useState<Chat | null>(initialSelectedChat);
  const [selectedVariation, setSelectedVariation] = useState<Variation | null>(
    initialSelectedChat?.messages.flatMap(m => m.variations || [])[0] || null
  );

  // Sync state with props during render to avoid cascading renders in useEffect
  const [prevDefaultChatId, setPrevDefaultChatId] = useState(defaultChatId);
  const [prevInitialChats, setPrevInitialChats] = useState(initialChats);
  
  if (defaultChatId !== prevDefaultChatId || initialChats !== prevInitialChats) {
    setPrevDefaultChatId(defaultChatId);
    setPrevInitialChats(initialChats);
    
    // Sync from defaultChatId (could be null/undefined for "New Chat")
    const chat = defaultChatId ? initialChats.find(c => c.id === defaultChatId) || null : null;
    setSelectedChat(chat);
    const firstVariation = chat?.messages.flatMap(m => m.variations || [])[0] || null;
    setSelectedVariation(firstVariation);
  }

  const [mobileView, setMobileView] = useState<"chats" | "studio" | "preview">("studio");

  const handleSelectChat = (chat: Chat) => {
    setSelectedChat(chat);
    const firstVariation = chat.messages.flatMap(m => m.variations || [])[0];
    setSelectedVariation(firstVariation || null);
    setMobileView("studio");
    router.push(`/studio?chat=${chat.id}`);
  };

  const handleNewChat = () => {
    setSelectedChat(null);
    setSelectedVariation(null);
    setMobileView("studio");
    router.push("/studio");
  };

  return (
    <div className="flex flex-col h-screen max-h-screen p-2 md:p-6 gap-2 md:gap-6 overflow-hidden bg-chalk">
      <Header />
      
      <main className="flex-1 flex flex-col md:flex-row gap-2 md:gap-6 min-h-0 relative">
        {/* Sidebar */}
        <div className={cn(
          "md:flex md:w-[320px] shrink-0 flex-col min-h-0 bg-chalk border-2 border-pink/30 rounded-3xl md:rounded-[40px] p-4 md:p-6 shadow-sm relative overflow-hidden",
          mobileView === "chats" ? "flex flex-1" : "hidden"
        )}>
          <CornerBrackets outset={-12} />
          <ChatSidebar 
            chats={initialChats} 
            selectedChatId={selectedChat?.id} 
            onSelectChat={handleSelectChat}
            onNewChat={handleNewChat}
          />
        </div>

        {/* Chat Area / Empty State */}
        <div className={cn(
          "flex-1 flex flex-col min-h-0 md:max-w-[600px] mx-auto w-full",
          mobileView === "studio" ? "flex" : "hidden md:flex"
        )}>
          {selectedChat ? (
            <ChatArea 
              chat={selectedChat} 
              onSelectVariation={(v) => {
                setSelectedVariation(v);
                selectAsset(selectedChat.id, v.id).catch(console.error);
              }}
              selectedVariationId={selectedVariation?.id}
            />
          ) : (
            <div className="flex-1 bg-chalk border-2 border-pink/30 rounded-3xl md:rounded-[40px] shadow-sm flex flex-col relative overflow-hidden">
              <CornerBrackets outset={-12} />
              <EmptyState userId={userId} entitlements={entitlements} />
            </div>
          )}
        </div>

        {/* Preview Panel */}
        <div className={cn(
          "md:w-[480px] shrink-0 flex-col min-h-0 bg-chalk border-2 border-pink/30 rounded-3xl md:rounded-[40px] p-4 md:p-6 shadow-sm relative overflow-hidden",
          mobileView === "preview" ? "flex flex-1" : "hidden lg:flex"
        )}>
          <CornerBrackets outset={-12} />
          <PreviewPanel 
            variation={selectedVariation}
            allVariations={selectedChat?.messages.flatMap(m => m.variations || []) || []}
            headline={selectedChat?.headline}
            chatId={selectedChat?.id}
            chatTitle={selectedChat?.title}
            onSelectVariation={(v) => {
              if (selectedChat) {
                setSelectedVariation(v);
                selectAsset(selectedChat.id, v.id).catch(console.error);
              }
            }}
            onUpdateHeadline={async (headline) => {
              if (selectedChat) {
                await updateHeadline(selectedChat.id, headline);
                router.refresh();
              }
            }}
            onGenerateFill={async (assetId) => {
              if (selectedChat) {
                const res = await generateFill(selectedChat.id, assetId);
                router.refresh();
                return res;
              }
            }}
          />
        </div>
      </main>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden flex items-center justify-around py-2 bg-chalk border-2 border-pink/30 rounded-2xl shadow-sm">
        <button 
          onClick={() => setMobileView("chats")}
          className={cn(
            "flex flex-col items-center gap-1 px-4 py-1 rounded-xl transition-all",
            mobileView === "chats" ? "text-ink" : "text-ink/30"
          )}
        >
          <MessageSquare className="w-5 h-5" />
          <span className="text-[8px] font-bold uppercase tracking-widest">CHATS</span>
        </button>
        <div className="w-[2px] h-8 bg-pink/10 rounded-full" />
        <button 
          onClick={() => setMobileView("studio")}
          className={cn(
            "flex flex-col items-center gap-1 px-4 py-1 rounded-xl transition-all",
            mobileView === "studio" ? "text-ink" : "text-ink/30"
          )}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[8px] font-bold uppercase tracking-widest">STUDIO</span>
        </button>
        <div className="w-[2px] h-8 bg-pink/10 rounded-full" />
        <button 
          onClick={() => setMobileView("preview")}
          className={cn(
            "flex flex-col items-center gap-1 px-4 py-1 rounded-xl transition-all",
            mobileView === "preview" ? "text-ink" : "text-ink/30"
          )}
        >
          <ImageIcon className="w-5 h-5" />
          <span className="text-[8px] font-bold uppercase tracking-widest">PREVIEW</span>
        </button>
      </div>
    </div>
  );
}
