import { Header, CornerBrackets } from "@/components/header";
import { BackgroundLines } from "@/components/background-lines";

export default function PricingPage() {
  return (
    <div className="h-screen flex flex-col bg-chalk p-2 md:pt-4 md:px-6 md:pb-6 gap-2 md:gap-4 relative overflow-hidden">
      <BackgroundLines />
      <Header />
      
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 py-4 md:py-8">
        <div className="text-center space-y-2 mb-8">
          <h1 className="text-4xl md:text-6xl font-bold font-headline uppercase tracking-tight text-ink">
            Simple Plans
          </h1>
          <p className="max-w-md mx-auto text-xs md:text-sm font-bold text-ink/60 px-4">
            Choose the plan that fits your production needs. Free to start, Pro to scale.
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 max-w-5xl w-full px-4 h-full max-h-[540px]">
          {/* FREE CARD */}
          <div className="relative flex flex-col bg-white border-2 border-pink/30 rounded-[48px] p-8 md:p-10 shadow-glow-pink">
            <div className="absolute inset-3 border border-dashed border-pink/20 rounded-[36px] pointer-events-none" />
            <CornerBrackets outset={-12} rounded={8} />
            
            <div className="space-y-6 relative z-10">
              <div>
                <h3 className="font-headline font-bold text-xl uppercase tracking-tight">Free</h3>
                <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-0.5">For beginners</p>
              </div>
              <div className="text-4xl md:text-5xl font-bold font-headline">$0</div>
              <ul className="space-y-3 text-xs md:text-sm font-bold opacity-60">
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 bg-ink rounded-none shrink-0" />
                  10 generations per month
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 bg-ink rounded-none shrink-0" />
                  2 variations per request
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 bg-ink rounded-none shrink-0" />
                  Standard downloads
                </li>
              </ul>
            </div>
          </div>
          
          {/* PRO CARD */}
          <div className="relative flex flex-col bg-ink text-white border-2 border-lime rounded-[48px] p-8 md:p-10 shadow-glow-lime">
            <div className="absolute inset-3 border border-dashed border-lime/20 rounded-[36px] pointer-events-none" />
            <CornerBrackets outset={-12} rounded={8} borderColor="border-lime" />
            
            <div className="space-y-6 relative z-10">
              <div>
                <h3 className="font-headline font-bold text-xl uppercase tracking-tight text-white">Pro</h3>
                <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-0.5 text-white">For power users</p>
              </div>
              <div className="text-4xl md:text-5xl font-bold font-headline text-lime">$20</div>
              <ul className="space-y-3 text-xs md:text-sm font-bold opacity-80">
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 bg-lime rounded-none shrink-0" />
                  200 generations per month
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 bg-lime rounded-none shrink-0" />
                  4 variations per request
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 bg-lime rounded-none shrink-0" />
                  HD downloads
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 bg-lime rounded-none shrink-0" />
                  Full history
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
