"use client";

import { Sparkles, Send, Plus, Edit2, Maximize, Loader2, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Chat, Message, Variation } from "@/lib/data/mock";
import { CornerBrackets } from "@/components/header";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { refineChat, editAsset, replaceBackground, removeObject, retryGeneration } from "@/lib/actions/generate";
import { useUser } from "@clerk/nextjs";

interface ChatAreaProps {
  chat: Chat | null;
  onSelectVariation: (variation: Variation) => void;
  selectedVariationId?: string;
}

export function ChatArea({ chat, onSelectVariation, selectedVariationId }: ChatAreaProps) {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [isProcessing, startTransition] = useTransition();

  const handleAction = async (type: "refine" | "edit" | "background" | "remove") => {
    if (!chat || !prompt.trim() || isProcessing) return;

    const currentPrompt = prompt;
    setPrompt(""); // Optimistic clear

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("chatId", chat.id);
        formData.append("prompt", currentPrompt);
        
        if (type === "refine") await refineChat(formData);
        else if (type === "edit") await editAsset(formData);
        else if (type === "background") await replaceBackground(formData);
        else if (type === "remove") await removeObject(formData);
        
        router.refresh();
      } catch (e) {
        console.error(`${type} failed:`, e);
        alert(e instanceof Error ? e.message : `Failed to ${type}`);
        setPrompt(currentPrompt); // Restore
      }
    });
  };

  const handleRetry = async (messageId: string) => {
    if (isProcessing) return;

    startTransition(async () => {
      try {
        await retryGeneration(messageId);
        router.refresh();
      } catch (e) {
        console.error("Retry failed:", e);
        alert(e instanceof Error ? e.message : "Failed to retry generation");
      }
    });
  };

  useEffect(() => {
    if (!chat) return;
    const runningMessage = chat.messages.find(m => m.status === "running" || m.status === "queued");
    if (!runningMessage) return;

    let timeoutId: NodeJS.Timeout;
    const poll = async () => {
      try {
        const resp = await fetch(`/api/messages/${runningMessage.id}/status`);
        if (!resp.ok) throw new Error("Status check failed");
        const data = await resp.json();
        
        if (data.status === "succeeded" || data.status === "failed") {
          router.refresh();
        } else {
          timeoutId = setTimeout(poll, 2000);
        }
      } catch (e) {
        console.error("Polling failed:", e);
        timeoutId = setTimeout(poll, 5000);
      }
    };

    timeoutId = setTimeout(poll, 2000);
    return () => clearTimeout(timeoutId);
  }, [chat, router]);

  if (!chat) return null;

  return (
    <div className="flex-1 flex flex-col bg-chalk border-2 border-pink/30 rounded-3xl md:rounded-[40px] overflow-hidden shadow-sm min-h-0 relative">
      <CornerBrackets outset={-12} />
      
      {/* Header Info */}
      <div className="px-4 md:px-8 py-3 md:py-5 flex items-center gap-2">
        <div className="bg-pink-400 text-ink px-3 md:px-4 py-1.5 md:py-2 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 border-2 border-pink/30 shadow-sm">
          <Sparkles className="w-3 h-3 fill-lime text-lime " /> AI PRODUCT AD GENERATOR
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6 scrollbar-thin scrollbar-thumb-ink/10 scrollbar-track-transparent">
        {(() => {
          let globalVariationIndex = 0;
          return chat.messages.map((message) => {
            const messageWithVersions = {
              ...message,
              variations: message.variations?.map((v) => ({
                ...v,
                versionNumber: ++globalVariationIndex
              }))
            };
            return (
              <MessageItem 
                key={message.id} 
                message={messageWithVersions as Message} 
                onSelectVariation={onSelectVariation}
                selectedVariationId={selectedVariationId}
                onRetry={handleRetry}
                isRetrying={isProcessing}
              />
            );
          });
        })()}
      </div>

      <div className="p-4 md:p-6 bg-chalk/30 space-y-3 md:space-y-4">
        <div className="relative">
          <Input 
            className="w-full pl-5 md:pl-6 pr-12 md:pr-14 h-11 md:h-12 bg-chalk border-2 border-pink/30 rounded-full text-sm font-bold placeholder:text-ink/30 focus-visible:ring-0 shadow-sm" 
            placeholder="Describe your next edit..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAction("refine")}
            disabled={isProcessing}
          />
          <button 
            className="absolute right-4 top-1/2 -translate-y-1/2 w-7 h-7 md:w-8 md:h-8 flex items-center justify-center cursor-pointer hover:opacity-70 transition-opacity disabled:opacity-20"
            onClick={() => handleAction("refine")}
            disabled={isProcessing || !prompt.trim()}
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 md:w-5 md:h-5" />}
          </button>
        </div>
        
        <div className="flex items-center gap-2 md:gap-3 overflow-x-auto pb-1 scrollbar-none">
          <Button 
            variant="action" 
            className="rounded-xl md:rounded-2xl h-10 md:h-12 px-4 md:px-6 text-[9px] md:text-[10px] font-bold tracking-widest gap-2 border-2 border-pink/30 shrink-0"
            onClick={() => handleAction("refine")}
            disabled={isProcessing || !prompt.trim()}
          >
            <Sparkles className="w-3 h-3 fill-ink" /> GENERATE
          </Button>
          <Button 
            variant="secondary" 
            className="rounded-xl md:rounded-2xl h-10 md:h-12 px-4 md:px-6 text-[9px] md:text-[10px] font-bold tracking-widest gap-2 border-2 border-pink/30 hover:bg-ink/5 bg-chalk shadow-sm shrink-0"
            onClick={() => handleAction("edit")}
            disabled={isProcessing || !prompt.trim()}
          >
            <Edit2 className="w-3 h-3" /> EDIT
          </Button>
          <Button 
            variant="secondary" 
            className="rounded-xl md:rounded-2xl h-10 md:h-12 px-4 md:px-6 text-[9px] md:text-[10px] font-bold tracking-widest gap-2 border-2 border-pink/30 hover:bg-ink/5 bg-chalk shadow-sm shrink-0"
            onClick={() => handleAction("background")}
            disabled={isProcessing || !prompt.trim()}
          >
            <ImageIcon className="w-3 h-3" /> BACKGROUND
          </Button>
          <Button 
            variant="secondary" 
            className="rounded-xl md:rounded-2xl h-10 md:h-12 px-4 md:px-6 text-[9px] md:text-[10px] font-bold tracking-widest gap-2 border-2 border-pink/30 hover:bg-ink/5 bg-chalk shadow-sm shrink-0"
            onClick={() => handleAction("remove")}
            disabled={isProcessing || !prompt.trim()}
          >
            <Plus className="w-3 h-3" /> REMOVE
          </Button>
          <Button variant="secondary" className="rounded-xl md:rounded-2xl h-10 md:h-12 px-4 md:px-6 text-[9px] md:text-[10px] font-bold tracking-widest gap-2 border-2 border-pink/30 hover:bg-ink/5 bg-chalk shadow-sm shrink-0">
            <Maximize className="w-3 h-3" /> RESIZE
          </Button>
        </div>
      </div>
    </div>
  );
}

function MessageItem({ 
  message, 
  onSelectVariation,
  selectedVariationId,
  onRetry,
  isRetrying
}: { 
  message: Message;
  onSelectVariation: (v: Variation) => void;
  selectedVariationId?: string;
  onRetry: (id: string) => void;
  isRetrying: boolean;
}) {
  const isAI = message.role === "assistant";
  const { user } = useUser();
  const avatarSrc = message.senderImageUrl || user?.imageUrl || "/samples/7.png";
  const senderDisplayName = message.senderName || (message.userId ? "Team Member" : undefined);

  return (
    <div className="flex gap-4 max-w-full group">
      <div className={cn(
        "w-10 h-10 rounded-full border-2 border-pink/30 flex items-center justify-center shrink-0 shadow-sm mt-1 overflow-hidden",
        isAI ? "bg-cobalt" : "bg-ink/10"
      )}>
        {isAI ? (
          <div className="flex gap-[1.5px] items-center">
            <div className="w-1 h-3 md:w-1 h-4 bg-white rounded-full skew-x-[-12deg]" />
            <div className="w-1 h-3 md:w-1 h-4 bg-pink rounded-full skew-x-[-12deg]" />
            <div className="w-1 h-3 md:w-1 h-4 bg-lime rounded-full skew-x-[-12deg]" />
          </div>
        ) : (
          <img src={avatarSrc} alt={senderDisplayName || "User"} className="w-full h-full object-cover" />
        )}
      </div>
      
      <div className="space-y-2 flex-1 min-w-0">
        {!isAI && senderDisplayName && (
          <div className="text-[10px] font-bold text-ink/60 uppercase tracking-widest px-2">
            {senderDisplayName}
          </div>
        )}
        <div className={cn(
          "p-5 rounded-[24px] border-2 border-pink/30 text-[13px] font-bold leading-relaxed relative shadow-sm",
          isAI ? "bg-cobalt/5" : "bg-chalk",
          message.status === "failed" && "border-pink bg-pink/5"
        )}>
          {message.content}

          {isAI && message.variations && message.variations.length > 0 && (
            <span className="block mt-2 text-cobalt font-bold text-[11px] uppercase tracking-wider">
              {message.variations.length === 1 
                ? `(V${message.variations[0].versionNumber})`
                : `(V${message.variations[0].versionNumber}–V${message.variations[message.variations.length - 1].versionNumber})`}
            </span>
          )}

          {message.imageUrl && (
            <div className="mt-4 max-w-[120px] aspect-square rounded-xl overflow-hidden border-2 border-pink/10 shadow-sm">
              <img src={message.imageUrl} alt="Uploaded asset" className="w-full h-full object-cover" />
            </div>
          )}
          
          <div className="text-[9px] font-bold opacity-20 mt-3 text-right tracking-widest uppercase">{message.timestamp}</div>
        </div>

        {message.status === "queued" && (
          <div className="flex flex-col gap-1 p-4 bg-ink/5 rounded-2xl border-2 border-ink/10">
            <div className="flex items-center gap-3">
              <Loader2 className="w-4 h-4 text-ink/40 animate-spin" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-ink/40">Waiting to start...</span>
            </div>
            <div className="text-[9px] font-bold text-ink/40 ml-7 uppercase tracking-wider">This usually takes 20–40 seconds</div>
          </div>
        )}

        {message.status === "running" && (
          <div className="flex flex-col gap-1 p-4 bg-cobalt/5 rounded-2xl border-2 border-cobalt/20">
            <div className="flex items-center gap-3">
              <Loader2 className="w-4 h-4 text-cobalt animate-spin" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-cobalt">Generating your variations...</span>
            </div>
            <div className="text-[9px] font-bold text-cobalt/40 ml-7 uppercase tracking-wider">This usually takes 20–40 seconds</div>
          </div>
        )}

        {message.status === "failed" && (
          <div className="flex flex-col gap-3 p-4 bg-pink/5 rounded-2xl border-2 border-pink/20">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-pink">Generation failed</span>
            </div>
            <Button 
              variant="action" 
              className="bg-pink hover:bg-pink/80 text-white border-none h-10 px-6 w-fit text-[10px] font-bold tracking-widest"
              onClick={() => onRetry(message.id)}
              disabled={isRetrying}
            >
              {isRetrying ? <Loader2 className="w-4 h-4 animate-spin" /> : "RETRY"}
            </Button>
          </div>
        )}

        {message.variations && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
            {message.variations.map((v) => (
              <button
                key={v.id}
                onClick={() => onSelectVariation(v)}
                className={cn(
                  "aspect-[4/5] rounded-2xl md:rounded-[24px] overflow-hidden border-2 transition-all relative group",
                  selectedVariationId === v.id ? "border-cobalt ring-4 md:ring-8 ring-cobalt/10" : "border-pink/30 shadow-sm hover:translate-y-[-2px]"
                )}
              >
                <img src={v.url} alt="Variation" className="w-full h-full object-cover" />
                {selectedVariationId === v.id && (
                  <div className="absolute inset-0 bg-cobalt/10" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
