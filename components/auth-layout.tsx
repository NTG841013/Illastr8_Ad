"use client";
import { Header, CornerBrackets } from "@/components/header";
import { BackgroundLines } from "@/components/background-lines";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface AuthLayoutProps {
  children: React.ReactNode;
  imageSrc: string;
  imageAlt: string;
  imageOnRight?: boolean;
  overlay?: React.ReactNode;
}

export function AuthLayout({
  children,
  imageSrc,
  imageAlt,
  imageOnRight = true,
  overlay,
}: AuthLayoutProps) {
  return (
    <div className="h-dvh flex flex-col bg-chalk p-2 overflow-hidden relative">
      <BackgroundLines />
      <Header />

      <main className={cn(
        "flex-1 min-h-0 gap-4 mt-2 grid",
        imageOnRight ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-2"
      )}>
        {/* Form Side */}
        <div className="relative flex flex-col min-h-0">
          <CornerBrackets outset={-12} />
          <div className="flex-1 relative flex p-4 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <div className="w-full z-10 flex flex-col my-auto">
              {children}
            </div>
          </div>
        </div>

        {/* Image Side */}
        <div className="relative min-h-0 hidden md:flex items-center justify-center p-4">
           <CornerBrackets outset={-12} />
           <div className="relative w-full max-w-[540px] aspect-[0.82] rounded-[24px] border border-ink/10 overflow-hidden bg-ink/5">
              <Image 
                  src={imageSrc} 
                  alt={imageAlt} 
                  fill
                  className="object-cover"
                  priority
              />
              <div className="absolute inset-0 bg-ink/5" />
              
              {overlay}
           </div>
        </div>
      </main>
    </div>
  );
}
