import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NavItem } from "@/components/ui/nav-item";
import { cn } from "@/lib/utils";
import { 
  Sparkles, 
  Zap, 
  Download, 
  Plus, 
  Mail, 
  Lock, 
  Eye, 
  Home, 
  CreditCard, 
  Settings, 
  LogOut, 
  Upload, 
  Edit2, 
  Trash2, 
  Heart, 
  Image as ImageIcon, 
  ArrowRight,
  Bell,
  ChevronDown,
  Search,
  Maximize,
  Loader2,
  Check
} from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-chalk p-4 md:p-10 font-body text-ink selection:bg-lime selection:text-ink">
      {/* Container to match the "bordered" look of some specs if needed, but here we follow the "wide" layout */}
      <div className="max-w-[1440px] mx-auto space-y-12">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row items-center justify-between border-2 border-ink rounded-3xl md:rounded-full px-4 md:px-8 py-4 bg-white shadow-sm gap-4">
          <div className="flex items-center justify-between w-full md:w-auto">
            <div className="flex items-center gap-3">
              <div className="flex gap-0.5">
                <div className="w-1 h-6 bg-cobalt rounded-full transform -rotate-12" />
                <div className="w-1 h-6 bg-pink rounded-full transform -rotate-12" />
                <div className="w-1 h-6 bg-lime rounded-full transform -rotate-12" />
              </div>
              <span className="font-headline font-black text-2xl tracking-tighter">Illastr8Ad</span>
            </div>
            {/* Mobile usage pill */}
            <div className="md:hidden bg-lime text-ink px-3 py-1 rounded-full text-[10px] font-black flex items-center gap-2 shadow-glow-lime">
              <Zap className="w-3 h-3 fill-ink" /> 240
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-10">
            <div className="flex items-center gap-2 text-[10px] font-black tracking-[0.2em] cursor-pointer hover:opacity-70">
              <div className="w-4 h-4 border-2 border-ink rounded-sm flex items-center justify-center">
                <div className="w-2 h-2 bg-ink" />
              </div>
              STUDIO
            </div>
            <Button variant="primary" size="sm" className="rounded-full px-5 h-9 text-[10px] tracking-[0.2em]">
              <Zap className="w-3.5 h-3.5 fill-lime text-lime" /> PRICING
            </Button>
          </nav>

          <div className="flex items-center justify-between w-full md:w-auto gap-4">
            <div className="hidden md:flex bg-lime text-ink px-4 py-1.5 rounded-full text-[10px] font-black items-center gap-2 shadow-glow-lime">
              <Zap className="w-3.5 h-3.5 fill-ink" /> 240 CREDITS
            </div>
            <div className="flex items-center gap-4 ml-auto">
              <div className="w-10 h-10 rounded-full border-2 border-ink flex items-center justify-center relative hover:bg-ink/5 cursor-pointer">
                <Bell className="w-5 h-5" />
                <div className="absolute top-0 right-0 w-3 h-3 bg-pink border-2 border-white rounded-full" />
              </div>
              <div className="flex items-center gap-2 pl-2 border-l border-ink/10">
                <div className="w-10 h-10 rounded-full border-2 border-ink bg-ink/10 overflow-hidden ring-2 ring-ink/5">
                  <img src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100" alt="User" className="w-full h-full object-cover" />
                </div>
                <ChevronDown className="w-4 h-4 opacity-40" />
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section Area */}
        <section className="relative p-6 md:p-12 min-h-0 lg:min-h-[520px] flex items-center">
          <CornerBrackets />
          
          <div className="grid grid-cols-12 gap-8 w-full items-center">
            {/* Title */}
            <div className="col-span-12 lg:col-span-5 space-y-4">
              <h1 className="text-6xl sm:text-8xl md:text-9xl lg:text-[120px] font-black font-headline uppercase leading-[0.8] tracking-tighter">
                Design<br />System
              </h1>
              <p className="text-[10px] font-black tracking-[0.4em] uppercase opacity-40">
                THE VISUAL LANGUAGE OF ILLASTR8AD
              </p>
            </div>

            {/* Main Image */}
            <div className="col-span-12 lg:col-span-4 relative px-4 lg:px-0">
              <div className="aspect-[16/9] rounded-3xl md:rounded-[48px] border-2 border-ink overflow-hidden bg-white shadow-2xl relative group lg:translate-x-8 lg:translate-y-4">
                <img 
                  src="https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=1200" 
                  alt="Perfume Bottle" 
                  className="w-full h-full object-cover grayscale brightness-110 contrast-125"
                />
                <div className="absolute inset-0 bg-cobalt/10 mix-blend-overlay group-hover:bg-transparent transition-colors duration-500" />
              </div>
            </div>

            {/* Hero Nav & Barcode */}
            <div className="col-span-12 lg:col-span-3 flex items-center justify-between pt-8 border-t lg:pt-0 lg:border-t-0 lg:pl-12 lg:border-l border-ink/5">
              <nav className="flex flex-col gap-6">
                {['COMPONENTS', 'TOKENS', 'PATTERNS', 'GUIDELINES'].map((item) => (
                  <div key={item} className="group cursor-pointer">
                    <span className="text-[11px] font-black tracking-[0.2em] opacity-40 group-hover:opacity-100 transition-opacity">
                      {item}
                    </span>
                    {item === 'GUIDELINES' && <div className="h-[2.5px] w-6 bg-cobalt mt-1.5" />}
                  </div>
                ))}
              </nav>
              
              <div className="flex flex-col items-center gap-8 pr-4">
                <div className="flex flex-col items-end gap-[1px]">
                  {[
                    { w: 12 }, { w: 24 }, { w: 16 }, { w: 32 },
                    { w: 8 }, { w: 20 }, { w: 28 }, { w: 12 },
                    { w: 36 }, { w: 16 }, { w: 24 }, { w: 8 },
                    { w: 20 }, { w: 32 }, { w: 12 }, { w: 24 },
                    { w: 8 }, { w: 28 }, { w: 16 }, { w: 32 }
                  ].map((bar, i) => (
                    <div 
                      key={i} 
                      className={cn("bg-ink h-[1.5px]", i % 4 === 0 ? "opacity-100" : "opacity-40")} 
                      style={{ width: bar.w }} 
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Grid */}
        <div className="grid grid-cols-12 gap-6">
          
          {/* Color Palette (1/3) */}
          <div className="col-span-12 md:col-span-4">
            <SectionCard title="COLOR PALETTE">
              <div className="flex flex-wrap gap-4 py-2">
                <ColorSwatch color="#FAF8FF" name="Chalk" hex="#FAF8FF" />
                <ColorSwatch color="#0E111B" name="Ink" hex="#0E111B" />
                <ColorSwatch color="#0047FF" name="Cobalt" hex="#0047FF" />
                <ColorSwatch color="#FF5CA8" name="Pink" hex="#FF5CA8" />
                <ColorSwatch color="#B8FF3B" name="Lime" hex="#B8FF3B" />
              </div>
            </SectionCard>
          </div>

          {/* Typography (2/3) */}
          <div className="col-span-12 md:col-span-8">
            <SectionCard title="TYPOGRAPHY">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                <div className="flex flex-col sm:flex-row items-center gap-6 md:gap-12">
                  <span className="text-8xl md:text-[140px] font-headline font-black leading-none tracking-tighter">Aa</span>
                  <div className="space-y-4 md:space-y-6 text-center sm:text-left">
                    <div>
                      <p className="font-headline font-black text-xl">Unbounded (Display)</p>
                      <p className="text-sm opacity-60">Bold, wide headlines and key sections</p>
                    </div>
                    <div>
                      <p className="font-body font-bold text-xl">Recursive (Body)</p>
                      <p className="text-sm opacity-60">Playful, readable UI and content copy</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-6 md:space-y-8 md:pl-16 border-t md:border-t-0 md:border-l border-ink/10 pt-8 md:pt-0">
                  <div className="space-y-2">
                    <h1 className="text-4xl md:text-[48px] font-black font-headline uppercase leading-none tracking-tighter">H1 Headline</h1>
                    <p className="text-[10px] font-black opacity-40">48 / Bold</p>
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl md:text-[24px] font-black font-headline uppercase leading-none tracking-tighter">H2 Subhead</h2>
                    <p className="text-[10px] font-black opacity-40">24 / Semibold</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-base md:text-[18px] font-bold">Body Text</p>
                    <p className="text-[10px] font-black opacity-40">16 / Regular</p>
                  </div>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Buttons (1/4) */}
          <div className="col-span-12 md:col-span-3">
            <SectionCard title="BUTTONS">
              <div className="grid grid-cols-2 gap-3">
                <Button variant="primary" className="h-10 text-[10px]"><Sparkles className="w-3.5 h-3.5" /> PRIMARY</Button>
                <Button variant="action" className="h-10 text-[10px]"><Zap className="w-3.5 h-3.5" /> ACTION</Button>
                <Button variant="secondary" className="h-10 text-[10px]">SECONDARY</Button>
                <Button variant="secondary" className="h-10 text-[10px]"><Download className="w-3.5 h-3.5" /> EXPORT</Button>
                <Button variant="ghost" className="h-10 text-[10px]">GHOST</Button>
                <Button variant="secondary" className="h-10 text-[10px]"><Plus className="w-3.5 h-3.5" /> ADD</Button>
              </div>
            </SectionCard>
          </div>

          {/* Pills / Tags (1/4) */}
          <div className="col-span-12 md:col-span-3">
            <SectionCard title="PILLS / TAGS">
              <div className="flex flex-col gap-4">
                <div className="flex gap-2">
                  <Pill variant="pro"><Zap className="w-3 h-3 fill-ink mr-1" /> PRO</Pill>
                  <Pill variant="free">FREE</Pill>
                  <Pill variant="new">NEW</Pill>
                </div>
                <div className="flex gap-2">
                  <Pill variant="enhanced"><div className="w-2 h-2 rounded-full bg-white mr-2" /> AI ENHANCED</Pill>
                  <Pill variant="default"><div className="w-3 h-3 border border-chalk rounded-sm mr-2 flex items-center justify-center"><div className="w-1 h-1 bg-chalk" /></div> GENERATED</Pill>
                </div>
                <div className="flex gap-2">
                  <Pill variant="outline" className="px-4">1:1</Pill>
                  <Pill variant="outline" className="px-4">4:5</Pill>
                  <Pill variant="outline" className="px-4">16:9</Pill>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Form Elements (1/4) */}
          <div className="col-span-12 md:col-span-3">
            <SectionCard title="FORM ELEMENTS">
              <div className="space-y-3">
                <Input placeholder="Email address" icon={<Mail className="w-4 h-4" />} className="h-10 text-xs" />
                <div className="relative">
                  <Input type="password" placeholder="••••••••••••" icon={<Lock className="w-4 h-4" />} className="h-10 text-xs pr-10" />
                  <Eye className="absolute right-3 top-3 w-4 h-4 opacity-40" />
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <Checkbox id="remember" />
                  <label htmlFor="remember" className="text-xs font-bold cursor-pointer">Remember me</label>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Cards / Containers (1/4) */}
          <div className="col-span-12 md:col-span-3">
            <SectionCard title="CARDS / CONTAINERS">
              <div className="bg-white border-2 border-ink rounded-2xl p-4 flex items-center justify-between group cursor-pointer hover:bg-ink/[0.02] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-lime rounded-xl border-2 border-ink flex items-center justify-center">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[11px] font-black tracking-tight">Generate Ad</p>
                    <p className="text-[10px] opacity-40 font-bold">Create product ads with AI.</p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full border-2 border-ink flex items-center justify-center group-hover:bg-ink group-hover:text-white transition-all">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Image Styles (1/4) */}
          <div className="col-span-12 md:col-span-3">
            <SectionCard title="IMAGE STYLES">
              <div className="flex gap-4 h-full items-center">
                {[
                  'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=80&w=400',
                  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400',
                  'https://images.unsplash.com/photo-1563170351-be59c8828b6a?auto=format&fit=crop&q=80&w=400'
                ].map((src, i) => (
                  <div key={i} className={cn(
                    "rounded-[28px] border-2 border-ink overflow-hidden bg-white shadow-sm hover:scale-105 transition-transform duration-300",
                    i === 0 ? "w-20 h-28" : i === 1 ? "w-28 h-28" : "w-24 h-28"
                  )}>
                    <img src={src} className="w-full h-full object-cover grayscale brightness-110" />
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          {/* Navigation (1/4) */}
          <div className="col-span-12 md:col-span-3">
            <SectionCard title="NAVIGATION">
              <div className="space-y-1">
                <NavItem active icon={<Home className="w-4 h-4" />} label="Home" className="text-[11px]" />
                <NavItem icon={<Zap className="w-4 h-4" />} label="Plan & Billing" className="text-[11px]" />
                <NavItem icon={<Settings className="w-4 h-4" />} label="Preferences" className="text-[11px]" />
                <NavItem icon={<LogOut className="w-4 h-4" />} label="Sign Out" className="text-[11px]" />
              </div>
            </SectionCard>
          </div>

          {/* Other Elements (1/4) */}
          <div className="col-span-12 md:col-span-3">
            <SectionCard title="OTHER ELEMENTS">
              <div className="space-y-6">
                <div className="flex gap-2">
                  <IconButton icon={<Upload className="w-4 h-4" />} className="rounded-full" />
                  <IconButton icon={<Download className="w-4 h-4" />} className="rounded-full" />
                  <IconButton icon={<Edit2 className="w-4 h-4" />} className="rounded-full" />
                  <IconButton icon={<Trash2 className="w-4 h-4" />} className="rounded-full" />
                  <IconButton icon={<Heart className="w-4 h-4" />} className="rounded-full" />
                </div>
                <div className="flex gap-4">
                  <div className="relative w-10 h-10">
                    <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-ink rounded-tl-[8px]" />
                    <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-ink rounded-tr-[8px]" />
                    <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-ink rounded-bl-[8px]" />
                    <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-ink rounded-br-[8px]" />
                  </div>
                  <Barcode />
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Spacing (1/4) */}
          <div className="col-span-12 md:col-span-3">
            <SectionCard title="SPACING (8PT SYSTEM)">
              <div className="flex items-end gap-5 py-2">
                {[8, 16, 24, 32, 48].map((size) => (
                  <div key={size} className="flex flex-col items-center gap-2">
                    <div 
                      className={cn(
                        "bg-lime border-2 border-ink shadow-sm",
                        size <= 16 ? "rounded-full" : "rounded-[8px]"
                      )} 
                      style={{ width: size, height: size }} 
                    />
                    <span className="text-[10px] font-black opacity-40">{size}</span>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

        </div>

        {/* States Section */}
    <div className="max-w-[1440px] mx-auto mt-12 bg-white border-2 border-ink rounded-3xl md:rounded-[40px] p-6 md:p-10 space-y-8 overflow-hidden">
      <div className="flex items-center gap-4">
        <h2 className="text-sm font-black tracking-[0.2em] uppercase">States</h2>
        <span className="text-[10px] font-black opacity-30 mt-0.5">(NOT IN THE IMAGE)</span>
      </div>

      <div className="space-y-2">
        <StateRow label="Primary">
          <StateItem label="Default"><Button variant="primary" className="h-9 px-6 text-[10px]">DEFAULT</Button></StateItem>
          <StateItem label="Hover"><Button variant="primary" className="h-9 px-6 text-[10px] bg-ink/80">HOVER</Button></StateItem>
          <StateItem label="Focus"><Button variant="primary" className="h-9 px-6 text-[10px] ring-4 ring-cobalt/20 border-cobalt">FOCUS</Button></StateItem>
          <StateItem label="Pressed"><Button variant="primary" className="h-9 px-6 text-[10px] scale-95 transition-transform">PRESSED</Button></StateItem>
          <StateItem label="Disabled"><Button variant="primary" disabled className="h-9 px-6 text-[10px]">DISABLED</Button></StateItem>
          <StateItem label="Loading"><Button variant="primary" className="h-9 px-6 text-[10px]"><Loader2 className="w-3.5 h-3.5 animate-spin" /> LOADING</Button></StateItem>
        </StateRow>

        <StateRow label="Action">
          <StateItem label="Default"><Button variant="action" className="h-9 px-6 text-[10px]">DEFAULT</Button></StateItem>
          <StateItem label="Hover"><Button variant="action" className="h-9 px-6 text-[10px] bg-lime/80 shadow-none">HOVER</Button></StateItem>
          <StateItem label="Focus"><Button variant="action" className="h-9 px-6 text-[10px] ring-4 ring-cobalt/20 border-cobalt shadow-none">FOCUS</Button></StateItem>
          <StateItem label="Disabled"><Button variant="action" disabled className="h-9 px-6 text-[10px] shadow-none">DISABLED</Button></StateItem>
          <StateItem label="Generating"><Button variant="action" className="h-9 px-6 text-[10px]"><Loader2 className="w-3.5 h-3.5 animate-spin" /> GENERATING</Button></StateItem>
        </StateRow>

        <StateRow label="Secondary / Ghost">
          <StateItem label="Default"><Button variant="secondary" className="h-9 px-6 text-[10px]">DEFAULT</Button></StateItem>
          <StateItem label="Hover"><Button variant="secondary" className="h-9 px-6 text-[10px] bg-ink/5">HOVER</Button></StateItem>
          <StateItem label="Disabled"><Button variant="secondary" disabled className="h-9 px-6 text-[10px]">DISABLED</Button></StateItem>
          <div className="w-2" />
          <StateItem label="Default"><Button variant="ghost" className="h-9 px-6 text-[10px]">DEFAULT</Button></StateItem>
          <StateItem label="Hover"><Button variant="ghost" className="h-9 px-6 text-[10px] bg-pink/30">HOVER</Button></StateItem>
          <StateItem label="Disabled"><Button variant="ghost" disabled className="h-9 px-6 text-[10px]">DISABLED</Button></StateItem>
        </StateRow>

        <StateRow label="Icon Button">
          <StateItem label="Default"><IconButton icon={<Heart className="w-4 h-4" />} className="rounded-full" /></StateItem>
          <StateItem label="Hover"><IconButton icon={<Heart className="w-4 h-4" />} className="rounded-full bg-ink/5" /></StateItem>
          <StateItem label="Focus"><IconButton icon={<Heart className="w-4 h-4" />} className="rounded-full ring-4 ring-cobalt/20 border-cobalt" /></StateItem>
          <StateItem label="Disabled"><IconButton icon={<Heart className="w-4 h-4" />} className="rounded-full opacity-30 pointer-events-none" /></StateItem>
        </StateRow>

        <StateRow label="Input">
          <StateItem label="Default"><Input placeholder="Default" icon={<Mail className="w-4 h-4" />} className="h-10 text-xs w-48" /></StateItem>
          <StateItem label="Focus"><Input placeholder="Focus" icon={<Mail className="w-4 h-4" />} className="h-10 text-xs w-48 border-cobalt ring-4 ring-cobalt/10" /></StateItem>
          <div className="flex flex-col gap-2">
            <div className="h-10 flex items-center">
              <Input placeholder="not-an-email" icon={<Mail className="w-4 h-4" />} className="h-10 text-xs w-48 border-pink/50 bg-pink/[0.02]" />
            </div>
            <span className="text-[8px] font-bold text-pink -mt-1 ml-4 tracking-tight">Enter a valid email address.</span>
          </div>
          <StateItem label="Disabled"><Input placeholder="Disabled" icon={<Mail className="w-4 h-4" />} disabled className="h-10 text-xs w-48" /></StateItem>
        </StateRow>

        <StateRow label="Checkbox / Ratio">
          <div className="flex items-center gap-2">
            <Checkbox /> <span className="text-[11px] font-black">Unchecked</span>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox checked /> <span className="text-[11px] font-black">Checked</span>
          </div>
          <div className="flex items-center gap-2 opacity-30">
            <Checkbox disabled /> <span className="text-[11px] font-black">Disabled</span>
          </div>
          <div className="w-4" />
          <Pill variant="outline" className="px-5 border-ink/10 opacity-60">1:1</Pill>
          <Pill variant="outline" className="px-5 border-cobalt bg-cobalt/5 text-cobalt">4:5</Pill>
          <Pill variant="outline" className="px-5 border-ink/10 opacity-60">16:9</Pill>
        </StateRow>

        <StateRow label="Nav Item / Card">
          <StateItem label="Default">
            <NavItem icon={<Zap className="w-4 h-4" />} label="Default" className="w-48 text-[11px]" />
          </StateItem>
          <StateItem label="Hover">
            <NavItem icon={<Zap className="w-4 h-4" />} label="Hover" className="w-48 text-[11px] bg-ink/5 text-ink" />
          </StateItem>
          <StateItem label="Focus">
            <NavItem icon={<Zap className="w-4 h-4" />} label="Focus" className="w-48 text-[11px] ring-4 ring-cobalt/10 border-cobalt" />
          </StateItem>
          <StateItem label="Active">
            <NavItem active icon={<Home className="w-4 h-4" />} label="Active" className="w-48 text-[11px]" />
          </StateItem>
        </StateRow>
      </div>
    </div>

    {/* Footer/Credit */}
        <footer className="pt-12 pb-20 border-t border-ink/5 flex justify-between items-center">
          <p className="text-[10px] font-black tracking-[0.2em] opacity-20 uppercase">
            © 2026 Illastr8Ad Design Lab
          </p>
          <div className="flex gap-4">
            <div className="w-2 h-2 rounded-full bg-cobalt" />
            <div className="w-2 h-2 rounded-full bg-pink" />
            <div className="w-2 h-2 rounded-full bg-lime" />
          </div>
        </footer>
      </div>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-[#FAF8FF] border-2 border-ink rounded-3xl md:rounded-[40px] p-6 md:p-8 h-full flex flex-col gap-6 shadow-sm">
      <h3 className="text-[10px] font-black tracking-[0.2em] uppercase opacity-30">{title}</h3>
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}

function ColorSwatch({ color, name, hex }: { color: string; name: string; hex: string }) {
  return (
    <div className="space-y-3">
      <div 
        className="w-16 h-16 rounded-[24px] border-2 border-ink shadow-sm" 
        style={{ backgroundColor: color }} 
      />
      <div>
        <p className="text-[10px] font-black leading-tight tracking-tight">{name}</p>
        <p className="text-[9px] font-black opacity-20 uppercase tracking-tighter">{hex}</p>
      </div>
    </div>
  );
}

function CornerBrackets() {
  return (
    <>
      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-ink rounded-tl-[16px]" />
      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-ink rounded-tr-[16px]" />
      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-ink rounded-bl-[16px]" />
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-ink rounded-br-[16px]" />
    </>
  );
}

function Barcode() {
  const bars = [
    { w: 2, h: 100 }, { w: 3, h: 70 }, { w: 8, h: 90 }, { w: 2, h: 60 },
    { w: 4, h: 80 }, { w: 2, h: 100 }, { w: 10, h: 50 }, { w: 2, h: 90 },
    { w: 3, h: 100 }, { w: 6, h: 70 }, { w: 2, h: 80 }, { w: 12, h: 60 },
    { w: 2, h: 100 }, { w: 4, h: 90 }, { w: 2, h: 70 }, { w: 8, h: 80 }
  ];
  return (
    <div className="flex items-end gap-[1px] h-10">
      {bars.map((bar, i) => (
        <div 
          key={i} 
          className="bg-ink" 
          style={{ 
            width: bar.w, 
            height: `${bar.h}%`,
          }} 
        />
      ))}
    </div>
  );
}

function StateRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8 py-6 border-b border-ink/5 last:border-0">
      <div className="w-full md:w-32 flex-shrink-0">
        <span className="text-[10px] font-black tracking-[0.1em] uppercase opacity-40">{label}</span>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        {children}
      </div>
    </div>
  );
}

function StateItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 items-center">
      {children}
      <span className="text-[8px] font-bold opacity-30 uppercase tracking-tight">{label}</span>
    </div>
  );
}
