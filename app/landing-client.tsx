import { Button } from "@/components/ui/button";
import { Header, CornerBrackets } from "@/components/header";
import { BackgroundLines } from "@/components/background-lines";
import { Sparkles, Zap, ArrowRight, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import { Pill } from "@/components/ui/pill";
import Image from "next/image";

export function LandingClient() {
  return (
    <div className="h-dvh flex flex-col bg-chalk p-2 overflow-hidden relative">
      <BackgroundLines />
      <Header />
      
      <main className="flex-1 min-h-0 gap-4 mt-2 grid grid-cols-1 md:grid-cols-2">
        {/* Content Side */}
        <div className="relative flex flex-col min-h-0">
          <CornerBrackets outset={-12} />
          
          <div className="flex-1 relative flex p-8 md:p-16 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <div className="w-full max-w-[540px] z-10 flex flex-col my-auto space-y-8 md:space-y-12">
              <div className="space-y-4 md:space-y-6">
                <Pill variant="lime" className="mb-2 self-start">
                  <Sparkles className="w-3.5 h-3.5 mr-2 fill-ink" /> THE FUTURE OF ADS
                </Pill>
                
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-headline uppercase leading-[0.9] tracking-tight text-ink">
                  AI Product<br />Ad Studio
                </h1>
                
                <p className="max-w-md text-sm md:text-base font-bold leading-relaxed text-ink/60">
                  Turn a single photo into high-performing ads. Refine with chat, resize for any platform, and download instantly.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <Button asChild variant="action" size="lg" className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl text-xs tracking-[0.2em]">
                    <Link href="/studio">
                      GET STARTED <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                  <Button variant="secondary" size="lg" className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl text-xs tracking-[0.2em] bg-chalk border border-ink/10">
                    VIEW PRICING
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-ink/5">
                {[
                  {
                    icon: ImageIcon,
                    title: "Upload",
                    desc: "Product photo"
                  },
                  {
                    icon: Sparkles,
                    title: "Generate",
                    desc: "AI variations"
                  },
                  {
                    icon: Zap,
                    title: "Export",
                    desc: "Instant HD"
                  }
                ].map((feature, i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <div className="w-10 h-10 rounded-xl bg-ink/5 flex items-center justify-center">
                      <feature.icon className="w-5 h-5 text-ink" />
                    </div>
                    <div>
                      <h3 className="font-headline font-bold text-[10px] uppercase tracking-wider">{feature.title}</h3>
                      <p className="text-[10px] font-bold text-ink/40 leading-tight">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <footer className="pt-4">
                <p className="text-[9px] font-bold uppercase tracking-[0.3em] opacity-20">
                  © 2026 ILLASTR8AD • PRISMA 8 & NEXT.JS 16
                </p>
              </footer>
            </div>
          </div>
        </div>

        {/* Image Side */}
        <div className="relative min-h-0 hidden md:flex items-center justify-center p-4">
          <CornerBrackets outset={-12} />
          
          <div className="relative w-full max-w-[540px] aspect-[0.82] rounded-[24px] border border-ink/10 overflow-hidden bg-white shadow-2xl">
            <Image 
              src="/samples/6.png" 
              alt="Product Ad" 
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 flex flex-col items-center justify-start pt-12 p-8 text-center pointer-events-none">
              <h2 className="text-4xl font-headline font-bold uppercase tracking-normal leading-[0.8] text-white drop-shadow-xl">
                Essence
              </h2>
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent pointer-events-none" />
          </div>

          {/* Decorative background elements */}
          <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/3 w-[400px] h-[400px] bg-lime/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 -translate-x-1/3 translate-y-1/3 w-[300px] h-[300px] bg-pink/10 rounded-full blur-[80px] pointer-events-none" />
        </div>
      </main>
    </div>
  );
}
