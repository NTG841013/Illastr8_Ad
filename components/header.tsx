"use client";
import { Bell, ChevronDown, Box, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUser, UserButton, OrganizationSwitcher } from "@clerk/nextjs";
import Link from "next/link";
import { useState, useEffect } from "react";

export function Header({ minimal = false }: { minimal?: boolean }) {
  const { isSignedIn, isLoaded } = useUser();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  return (
    <header className="h-[44px] flex items-center justify-between px-6 bg-chalk border border-ink rounded-full z-50 shadow-sm shrink-0">
      <div className="flex items-center">
        <Link href="/" className="flex items-center gap-2 md:gap-4 hover:opacity-80 transition-opacity">
          <div className="flex gap-1 items-center">
            <div className="w-1.5 h-4 md:w-2 md:h-5 bg-cobalt rounded-full skew-x-[-12deg] -mr-1" />
            <div className="w-1.5 h-4 md:w-2 md:h-5 bg-pink rounded-full skew-x-[-12deg] -mr-1" />
            <div className="w-1.5 h-4 md:w-2 md:h-5 bg-lime rounded-full skew-x-[-12deg]" />
          </div>
          <span className="font-headline font-bold text-xl md:text-2xl tracking-normal text-ink">Illastr8Ad</span>
        </Link>
      </div>
      
      <nav className={cn(
        "hidden md:flex items-center gap-12 transition-all",
        !minimal && isSignedIn && "bg-chalk/50 p-2 rounded-full border border-pink/10"
      )}>
        <Link 
          href="/studio" 
          className={cn(
            "flex items-center gap-2 font-mono-bold text-xs uppercase tracking-widest transition-all",
            !isSignedIn || minimal
              ? "text-ink opacity-40 hover:opacity-100"
              : "px-6 py-2 bg-ink text-chalk rounded-full shadow-sm"
          )}
        >
          <Box className={cn("w-4 h-4", !isSignedIn || minimal ? "opacity-100" : "opacity-100")} />
          STUDIO
        </Link>
        <Link 
          href="/pricing" 
          className={cn(
            "flex items-center gap-2 font-mono-bold text-xs uppercase tracking-widest text-ink transition-colors opacity-40 hover:opacity-100",
            !minimal && isSignedIn && "px-6 py-2"
          )}
        >
          <Tag className="w-4 h-4" />
          PRICING
        </Link>
      </nav>

      <div className="flex items-center gap-2 md:gap-4">
        {mounted && isLoaded && isSignedIn && !minimal ? (
          <>
            <div className="flex items-center gap-2 md:gap-3">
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
                    rootBox: "flex items-center",
                    organizationSwitcherTrigger: "flex items-center gap-2 px-3 py-1.5 rounded-full border border-ink bg-chalk hover:bg-ink/5 transition-all text-ink font-bold text-xs uppercase tracking-wider focus:outline-none focus:shadow-none max-h-none shadow-sm",
                    organizationPreviewTextContainer: "font-headline font-bold text-ink text-xs",
                    organizationPreviewMainIdentifier: "font-headline font-bold text-ink text-xs",
                    organizationSwitcherPopoverCard: "bg-chalk border-2 border-ink rounded-2xl shadow-xl p-2",
                    organizationPreviewAvatarBox: "w-5 h-5 rounded-md border border-ink/20",
                  }
                }}
              />
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-ink flex items-center justify-center relative hover:bg-ink/5 cursor-pointer bg-chalk">
                <Bell className="w-4 h-4 md:w-5 md:h-5 text-ink" strokeWidth={2.5} />
              </div>
              <div className="flex items-center gap-2 md:gap-3 pl-2 md:pl-3 border-l border-ink/10">
                <UserButton 
                  appearance={{
                    elements: {
                      userButtonAvatarBox: "w-8 h-8 md:w-9 md:h-9 border border-ink rounded-full",
                      userButtonTrigger: "focus:shadow-none focus:outline-none",
                    }
                  }}
                />
                <ChevronDown className="w-3.5 h-3.5 md:w-4 md:h-4 opacity-40" />
              </div>
            </div>
          </>
        ) : (
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-ink flex items-center justify-center">
            <Bell className="w-4 h-4 md:w-5 md:h-5 text-ink" strokeWidth={2.5} />
          </div>
        )}
      </div>
    </header>
  );
}

export function CornerBrackets({ 
  className,
  borderColor = "border-ink",
  strokeWidth = 2.5,
  armLength = 24,
  outset = 0,
  rounded = 8
}: { 
  className?: string;
  borderColor?: string;
  strokeWidth?: number;
  armLength?: number;
  outset?: number;
  rounded?: number;
}) {
  return (
    <div 
      className={cn("absolute pointer-events-none z-30", className)}
      style={{
        top: -outset,
        left: -outset,
        right: -outset,
        bottom: -outset,
      }}
    >
      <div 
        className={cn("absolute top-0 left-0 border-t border-l border-solid", borderColor)} 
        style={{ 
          width: armLength, 
          height: armLength, 
          borderTopWidth: strokeWidth,
          borderLeftWidth: strokeWidth,
          borderTopLeftRadius: rounded
        }}
      />
      <div 
        className={cn("absolute top-0 right-0 border-t border-r border-solid", borderColor)} 
        style={{ 
          width: armLength, 
          height: armLength, 
          borderTopWidth: strokeWidth,
          borderRightWidth: strokeWidth,
          borderTopRightRadius: rounded
        }}
      />
      <div 
        className={cn("absolute bottom-0 left-0 border-b border-l border-solid", borderColor)} 
        style={{ 
          width: armLength, 
          height: armLength, 
          borderBottomWidth: strokeWidth,
          borderLeftWidth: strokeWidth,
          borderBottomLeftRadius: rounded
        }}
      />
      <div 
        className={cn("absolute bottom-0 right-0 border-b border-r border-solid", borderColor)} 
        style={{ 
          width: armLength, 
          height: armLength, 
          borderBottomWidth: strokeWidth,
          borderRightWidth: strokeWidth,
          borderBottomRightRadius: rounded
        }}
      />
    </div>
  );
}
