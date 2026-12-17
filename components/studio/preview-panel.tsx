"use client";

import { Edit2, Maximize, Download, Loader2, X, Sparkles, Scan } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Variation } from "@/lib/data/mock";
import { useState, useTransition, useEffect } from "react";
import { getSignedDownloadUrl } from "@/lib/actions/generate";
import { HeadlineDialog } from "@/components/studio/headline-dialog";
import { parseHeadlineConfig } from "@/lib/cloudinary/headline";

interface PreviewPanelProps {
  variation: Variation | null;
  allVariations: Variation[];
  onSelectVariation: (variation: Variation) => void;
  headline?: string;
  onUpdateHeadline?: (headline: string) => Promise<void>;
  chatId?: string;
  chatTitle?: string;
  onGenerateFill?: (assetId: string) => Promise<unknown>;
}

export function PreviewPanel({ 
  variation, 
  allVariations, 
  onSelectVariation, 
  headline,
  onUpdateHeadline,
  chatId,
  chatTitle,
  onGenerateFill,
}: PreviewPanelProps) {
  const [isUpdatingHeadline, startHeadlineTransition] = useTransition();
  const [isGeneratingFill, startFillTransition] = useTransition();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isHeadlineDialogOpen, setIsHeadlineDialogOpen] = useState(false);

  const is16x9 = Boolean(
    variation &&
    (variation.generationType === "fill" ||
      (variation.width && variation.height && variation.width / variation.height > 1.5))
  );

  const [aspectRatio, setAspectRatio] = useState<"1:1" | "4:5" | "16:9">(
    is16x9 ? "16:9" : "1:1"
  );
  const [prevVariationId, setPrevVariationId] = useState(variation?.id);

  if (variation?.id !== prevVariationId) {
    setPrevVariationId(variation?.id);
    setAspectRatio(is16x9 ? "16:9" : "1:1");
  }

  // Close fullscreen on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    if (isFullscreen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isFullscreen]);

  if (!variation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center border-2 border-pink/30 border-dashed rounded-3xl md:rounded-[32px] p-8 text-center gap-5 relative">
        <div className="w-14 h-14 md:w-16 md:h-16 rounded-full border-2 border-pink/30 flex items-center justify-center bg-chalk">
          <Scan className="w-6 h-6 md:w-7 md:h-7 opacity-40 text-ink" />
        </div>
        <p className="font-headline font-bold text-[10px] md:text-xs uppercase tracking-widest opacity-40 text-ink">
          Select an ad to preview
        </p>
      </div>
    );
  }

  // Active image URL based on aspect ratio
  const activeImageUrl = aspectRatio === "4:5" ? (variation.url4x5 || variation.url) : variation.url;

  // Handle aspect ratio selection
  const handleSelectAspectRatio = async (ratio: "1:1" | "4:5" | "16:9") => {
    if (ratio === "1:1") {
      setAspectRatio("1:1");
      // If current is 16:9 and has a parent 1:1 variation, select parent
      if (variation.parentId) {
        const parentVar = allVariations.find((v) => v.id === variation.parentId);
        if (parentVar) {
          onSelectVariation(parentVar);
        }
      }
    } else if (ratio === "4:5") {
      setAspectRatio("4:5");
    } else if (ratio === "16:9") {
      // Check if current is already 16:9
      const isCurrent16x9 = variation.generationType === "fill" || (variation.width && variation.height && variation.width / variation.height > 1.5);
      if (isCurrent16x9) {
        setAspectRatio("16:9");
        return;
      }

      // Check if an existing 16:9 fill exists for this variation (reuse)
      const existing16x9 = allVariations.find(
        (v) => v.parentId === variation.id && (v.generationType === "fill" || (v.width && v.height && v.width / v.height > 1.5))
      );

      if (existing16x9) {
        setAspectRatio("16:9");
        onSelectVariation(existing16x9);
        return;
      }

      // Otherwise generate a new 16:9 generative fill (1 credit)
      if (onGenerateFill) {
        startFillTransition(async () => {
          try {
            await onGenerateFill(variation.id);
            setAspectRatio("16:9");
          } catch (e) {
            console.error("16:9 Generative fill failed:", e);
            alert(e instanceof Error ? e.message : "Failed to generate 16:9 fill.");
          }
        });
      }
    }
  };

  // Handle readable filename download
  const handleDownload = async () => {
    if (!variation) return;
    setIsDownloading(true);
    try {
      const titleSlug = (chatTitle || "illastr8-ad")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "illastr8-ad";
      const ratioSlug = aspectRatio === "4:5" ? "4x5" : aspectRatio === "16:9" ? "16x9" : "square";
      const versionIndex = allVariations.findIndex((v) => v.id === variation.id) + 1;
      const readableFilename = `${titleSlug}-${ratioSlug}-v${versionIndex > 0 ? versionIndex : 1}.png`;

      let downloadUrl = activeImageUrl;
      if (chatId && variation.id) {
        try {
          downloadUrl = await getSignedDownloadUrl(chatId, variation.id, aspectRatio);
        } catch (e) {
          console.warn("Could not get signed download url, falling back to activeImageUrl:", e);
        }
      }

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = readableFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Download failed:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  const parsedHeadline = parseHeadlineConfig(headline);

  return (
    <div className="flex-1 flex flex-col gap-2 md:gap-3 min-h-0 relative">
      <VerticalBarcode className="hidden md:flex absolute -right-3 top-16 z-10" />

      {/* Aspect Ratio Switcher Bar */}
      <div className="flex items-center justify-between px-1">
        <span className="font-headline font-bold text-[9px] md:text-[10px] uppercase tracking-widest text-ink/60">
          ASPECT RATIO
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleSelectAspectRatio("1:1")}
            className={cn(
              "px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all border",
              aspectRatio === "1:1"
                ? "bg-ink text-chalk border-ink shadow-sm"
                : "bg-transparent text-ink/70 border-pink/30 hover:border-pink/60 hover:text-ink"
            )}
          >
            1:1 SQUARE
          </button>
          <button
            onClick={() => handleSelectAspectRatio("4:5")}
            className={cn(
              "px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all border",
              aspectRatio === "4:5"
                ? "bg-ink text-chalk border-ink shadow-sm"
                : "bg-transparent text-ink/70 border-pink/30 hover:border-pink/60 hover:text-ink"
            )}
          >
            4:5 CROP
          </button>
          <button
            onClick={() => handleSelectAspectRatio("16:9")}
            disabled={isGeneratingFill}
            className={cn(
              "px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all border flex items-center gap-1",
              aspectRatio === "16:9"
                ? "bg-cobalt text-chalk border-cobalt shadow-glow-cobalt"
                : "bg-transparent text-ink/70 border-pink/30 hover:border-pink/60 hover:text-ink",
              isGeneratingFill && "opacity-50 cursor-wait"
            )}
          >
            {isGeneratingFill ? (
              <Loader2 className="w-2.5 h-2.5 animate-spin" />
            ) : (
              <Sparkles className="w-2.5 h-2.5" />
            )}
            16:9 FILL
          </button>
        </div>
      </div>

      {/* Main Image Container */}
      <div className="flex-1 bg-chalk border-2 border-pink/30 rounded-3xl md:rounded-[32px] overflow-hidden shadow-sm relative group min-h-0 flex items-center justify-center">
        <img 
          src={activeImageUrl} 
          alt="Preview" 
          className={cn(
            "w-full h-full transition-all duration-200",
            aspectRatio === "16:9" ? "object-contain bg-ink/5" : "object-cover"
          )}
        />

        {isGeneratingFill && (
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center text-chalk gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-lime" />
            <p className="font-headline font-bold text-xs uppercase tracking-widest">
              GENERATING 16:9 FILL...
            </p>
            <p className="text-[10px] text-chalk/80 font-medium">
              Extending background with AI outpainting
            </p>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => setIsFullscreen(true)}
            className="w-full rounded-2xl h-12 font-bold text-[9px] tracking-widest gap-2 bg-chalk text-ink border-2 border-pink/30 shadow-sm"
          >
            <Maximize className="w-4 h-4" /> VIEW FULLSCREEN
          </Button>
        </div>
      </div>

      {/* Fullscreen Overlay */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 z-50 bg-ink/95 flex flex-col items-center justify-center p-4 md:p-12 animate-in fade-in duration-200 cursor-zoom-out"
          onClick={() => setIsFullscreen(false)}
        >
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setIsFullscreen(false);
            }}
            className="absolute top-6 right-6 md:top-12 md:right-12 text-chalk/60 hover:text-chalk transition-colors p-2 z-10"
          >
            <X className="w-8 h-8 md:w-10 md:h-10" />
          </button>

          <div 
            className="relative w-full h-full max-w-5xl aspect-square md:aspect-auto bg-chalk rounded-2xl md:rounded-[40px] overflow-hidden shadow-2xl cursor-default flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={activeImageUrl} 
              alt="Fullscreen Preview" 
              className="w-full h-full object-contain bg-ink/20"
            />
          </div>
          
          <div className="mt-6 md:mt-8 flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
            <Button 
              variant="action" 
              disabled={isDownloading}
              className="rounded-xl h-12 md:h-14 px-8 font-bold text-[10px] md:text-[11px] tracking-widest gap-2"
              onClick={handleDownload}
            >
              {isDownloading ? <Loader2 className="w-4 md:w-5 h-4 md:h-5 animate-spin" /> : <Download className="w-4 md:w-5 h-4 md:h-5" />} DOWNLOAD IMAGE
            </Button>
          </div>
        </div>
      )}

      {/* Version Indicator */}
      <div className="flex items-center justify-between px-1">
        <span className="font-headline font-bold text-[10px] md:text-[11px] uppercase tracking-widest text-ink/60">
          V{allVariations.findIndex((v) => v.id === variation.id) + 1} OF {allVariations.length}
        </span>
        {parsedHeadline && (
          <span className="text-[10px] font-bold text-ink/60 truncate max-w-[220px] flex items-center gap-1.5" title={parsedHeadline.text}>
            <span
              className="w-2 h-2 rounded-full inline-block shrink-0 border border-ink/20 shadow-xs"
              style={{ backgroundColor: parsedHeadline.color || "#FFFFFF" }}
            />
            HEADLINE: &ldquo;{parsedHeadline.text}&rdquo;
          </span>
        )}
      </div>

      {/* Thumbnail Strip */}
      <div className="flex items-center gap-3 w-full">
        {allVariations.map((v) => (
          <button
            key={v.id}
            onClick={() => onSelectVariation(v)}
            className={cn(
              "flex-1 aspect-[2/1] rounded-2xl overflow-hidden border-2 transition-all relative bg-white",
              variation.id === v.id ? "border-cobalt ring-2 ring-cobalt/30" : "border-pink/30 shadow-sm hover:border-pink/50"
            )}
          >
            <img src={v.url} alt="Thumbnail" className="w-full h-full object-cover" />
            {variation.id === v.id && (
              <div className="absolute inset-0 bg-cobalt/5" />
            )}
          </button>
        ))}
      </div>

      {/* Bottom Action Grid */}
      <div className="grid grid-cols-3 gap-1.5 md:gap-2 mt-auto">
        <Button 
          variant="secondary" 
          disabled={isUpdatingHeadline}
          onClick={() => setIsHeadlineDialogOpen(true)}
          className="rounded-lg md:rounded-xl h-10 md:h-11 font-bold text-[8px] md:text-[9px] tracking-widest gap-1 border-2 border-pink/30 hover:bg-ink/5 bg-chalk shadow-sm px-1 md:px-2"
        >
          {isUpdatingHeadline ? (
            <Loader2 className="w-3 md:w-3.5 h-3 md:h-3.5 animate-spin" />
          ) : (
            <Edit2 className="w-3 md:w-3.5 h-3 md:h-3.5" />
          )}
          HEADLINE
        </Button>
        <Button 
          variant="secondary" 
          onClick={() => {
            const nextRatio: Record<"1:1" | "4:5" | "16:9", "1:1" | "4:5" | "16:9"> = {
              "1:1": "4:5",
              "4:5": "16:9",
              "16:9": "1:1",
            };
            handleSelectAspectRatio(nextRatio[aspectRatio]);
          }}
          disabled={isGeneratingFill}
          className="rounded-lg md:rounded-xl h-10 md:h-11 font-bold text-[8px] md:text-[9px] tracking-widest gap-1 border-2 border-pink/30 hover:bg-ink/5 bg-chalk shadow-sm px-1 md:px-2"
        >
          {isGeneratingFill ? (
            <Loader2 className="w-3 md:w-3.5 h-3 md:h-3.5 animate-spin" />
          ) : (
            <Maximize className="w-3 md:w-3.5 h-3 md:h-3.5" />
          )}
          RESIZE ({aspectRatio})
        </Button>
        <Button 
          variant="action" 
          disabled={isDownloading}
          onClick={handleDownload}
          className="rounded-lg md:rounded-xl h-10 md:h-11 font-bold text-[8px] md:text-[9px] tracking-widest gap-1 flex items-center justify-center border-2 border-pink/30 shadow-sm px-1 md:px-2"
        >
          {isDownloading ? (
            <Loader2 className="w-3.5 md:w-4 h-3.5 md:h-4 animate-spin" />
          ) : (
            <Download className="w-3.5 md:w-4 h-3.5 md:h-4" />
          )}
          DOWNLOAD
        </Button>
      </div>

      {/* Branded Headline & Text Overlay Dialog */}
      <HeadlineDialog
        isOpen={isHeadlineDialogOpen}
        onClose={() => setIsHeadlineDialogOpen(false)}
        currentHeadline={headline}
        previewImageUrl={activeImageUrl}
        isSaving={isUpdatingHeadline}
        onSave={async (newHeadline) => {
          if (onUpdateHeadline) {
            startHeadlineTransition(async () => {
              await onUpdateHeadline(newHeadline);
            });
          }
        }}
      />
    </div>
  );
}

function VerticalBarcode({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col items-end gap-[1.5px]", className)}>
      {[...Array(80)].map((_, i) => (
        <div 
          key={i} 
          className="bg-pink/40 w-2 h-[1px]"
        />
      ))}
    </div>
  );
}
