"use client";

import { Plus, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Chat } from "@/lib/data/mock";
import { UserButton, OrganizationSwitcher } from "@clerk/nextjs";

interface ChatSidebarProps {
  chats: Chat[];
  selectedChatId?: string;
  onSelectChat: (chat: Chat) => void;
  onNewChat: () => void;
}

export function ChatSidebar({ chats, selectedChatId, onSelectChat, onNewChat }: ChatSidebarProps) {
  return (
    <div className="flex flex-col h-full gap-6">
      <Button 
        variant="action" 
        className="w-full h-14 rounded-2xl font-bold text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 border-2 border-pink/30 shadow-glow-lime"
        onClick={onNewChat}
      >
        <Plus className="w-5 h-5" /> NEW CHAT
      </Button>

      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <div className="space-y-2">
          <h3 className="text-[10px] font-bold uppercase tracking-widest opacity-40 px-3">RECENT</h3>
          <div className="h-[2px] bg-pink/30 mx-3 rounded-full" />
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2 space-y-3 scrollbar-thin scrollbar-thumb-ink/10 scrollbar-track-transparent">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => onSelectChat(chat)}
              className={cn(
                "w-full flex items-center gap-4 p-3 rounded-[24px] border-2 transition-all text-left group cursor-pointer",
                selectedChatId === chat.id 
                  ? "bg-lime border-pink/30 shadow-sm" 
                  : "border-transparent hover:bg-ink/5"
              )}
            >
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-pink/20 shrink-0">
                <img src={chat.thumbnail} alt={chat.title} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline font-bold text-[10px] truncate uppercase leading-tight tracking-tight">
                    {chat.title}
                  </span>
                  <button 
                    className="opacity-0 group-hover:opacity-40 hover:!opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-[10px] font-bold opacity-40 block mt-1">{chat.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto pt-4 flex flex-col gap-4">
        <div className="h-[2px] bg-pink/10 rounded-full mx-3" />

        <div className="space-y-1.5 px-1">
          <div className="text-[9px] font-bold uppercase tracking-widest opacity-40 px-2">WORKSPACE</div>
          <OrganizationSwitcher 
            hidePersonal={false}
            createOrganizationMode="modal"
            organizationProfileMode="modal"
            afterCreateOrganizationUrl="/studio"
            afterSelectOrganizationUrl="/studio"
            afterSelectPersonalUrl="/studio"
            afterLeaveOrganizationUrl="/studio"
            appearance={{
              elements: {
                rootBox: "w-full",
                organizationSwitcherTrigger: "w-full flex items-center justify-between p-2.5 rounded-2xl border-2 border-pink/30 bg-chalk hover:bg-ink/5 transition-all text-ink font-bold text-[10px] uppercase tracking-wider focus:outline-none focus:shadow-none shadow-sm max-h-none",
                organizationPreviewTextContainer: "font-headline font-bold text-ink text-[10px]",
                organizationPreviewMainIdentifier: "font-headline font-bold text-ink text-[10px]",
                organizationSwitcherPopoverCard: "bg-chalk border-2 border-ink rounded-2xl shadow-xl p-2",
                organizationPreviewAvatarBox: "w-6 h-6 rounded-lg border border-pink/20",
              }
            }}
          />
        </div>
        
        <div className="flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-ink/5 transition-all group text-left w-full cursor-pointer">
          <UserButton 
            appearance={{
              elements: {
                userButtonAvatarBox: "w-11 h-11 border-2 border-pink/30 rounded-xl overflow-hidden ring-4 ring-ink/5 transition-all group-hover:ring-ink/10",
                userButtonTrigger: "focus:shadow-none focus:outline-none",
              }
            }}
          />
          <div className="flex flex-col min-w-0">
            <span className="font-headline font-bold text-[10px] truncate uppercase tracking-tight">Account</span>
            <span className="text-[10px] font-bold opacity-40 truncate">Manage settings</span>
          </div>
        </div>

        <div className="flex items-center justify-between px-2">
          <div className="flex items-end gap-[1px] h-6 opacity-80">
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[2px] h-full bg-pink/30" />
            <div className="w-[1px] h-3/4 bg-pink/30" />
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[4px] h-full bg-pink/30" />
            <div className="w-[1px] h-1/2 bg-pink/30" />
            <div className="w-[2px] h-full bg-pink/30" />
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[1px] h-2/3 bg-pink/30" />
            <div className="w-[3px] h-full bg-pink/30" />
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[2px] h-full bg-pink/30" />
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[1px] h-3/4 bg-pink/30" />
            <div className="w-[1.5px] h-full bg-pink/30" />
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[1px] h-1/2 bg-pink/30" />
            <div className="w-[2px] h-full bg-pink/30" />
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[1px] h-3/4 bg-pink/30" />
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[4px] h-full bg-pink/30" />
            <div className="w-[1px] h-1/2 bg-pink/30" />
            <div className="w-[2px] h-full bg-pink/30" />
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[3px] h-full bg-pink/30" />
            <div className="w-[1.5px] h-full bg-pink/30" />
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[2px] h-full bg-pink/30" />
            <div className="w-[1px] h-full bg-pink/30" />
            <div className="w-[4px] h-full bg-pink/30" />
            <div className="w-[1px] h-3/4 bg-pink/30" />
            <div className="w-[2px] h-full bg-pink/30" />
            <div className="w-[1px] h-1/2 bg-pink/30" />
          </div>
          <span className="text-[10px] font-bold opacity-30 tracking-widest">V2.4</span>
        </div>
      </div>
    </div>
  );
}
