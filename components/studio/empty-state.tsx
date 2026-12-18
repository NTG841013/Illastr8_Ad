"use client";

import { Upload, Sparkles, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CloudinaryUploadWidgetResults } from "next-cloudinary";
import { ProductUpload } from "@/components/upload/ProductUpload";
import { useState, useTransition } from "react";
import { isRedirectError } from "next/dist/client/components/redirect-error";

import { startGeneration, getSignedUploadPreview } from "@/lib/actions/generate";

import { getEntitlements } from "@/lib/entitlements";

export function EmptyState({ 
  userId,
  entitlements 
}: { 
  userId: string,
  entitlements: Awaited<ReturnType<typeof getEntitlements>>
}) {
  const [uploadedAsset, setUploadedAsset] = useState<{ publicId: string; url: string } | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [variations, setVariations] = useState(entitlements.maxVariations);
  const [isPending, startTransition] = useTransition();

  const handleUploadSuccess = async (result: CloudinaryUploadWidgetResults) => {
    if (result.event === "success" && typeof result.info === "object" && result.info !== null) {
      const publicId = result.info.public_id;
      setUploadedAsset({
        publicId,
        url: result.info.secure_url,
      });

      try {
        const signed = await getSignedUploadPreview(publicId);
        setPreviewUrl(signed);
      } catch (e) {
        console.error("Failed to get preview URL", e);
        // Fallback to secure_url (might not work if authenticated, but better than nothing)
        setPreviewUrl(result.info.secure_url);
      }
    }
  };

  const handleGenerate = async () => {
    if (!uploadedAsset) {
      alert("Please upload a product photo first.");
      return;
    }
    if (!prompt.trim()) {
      alert("Please describe the ad you want to create.");
      return;
    }

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("prompt", prompt);
        formData.append("variations", variations.toString());
        formData.append("publicId", uploadedAsset.publicId);
        
        await startGeneration(formData);
      } catch (e) {
        if (isRedirectError(e)) throw e;
        console.error(e);
        alert(e instanceof Error ? e.message : "Failed to start generation");
      }
    });
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-start p-4 md:p-6 md:pt-10 relative overflow-y-auto scrollbar-none">
      {/* Sticker Badge */}
      <div className="absolute top-4 left-4 md:top-5 md:left-6 z-20">
        <div className="bg-pink-400 text-ink px-3 md:px-4 py-1.5 md:py-2 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 border-2 border-pink/30 shadow-sm">
          <Sparkles className="w-3 h-3 fill-lime text-lime" /> AI PRODUCT AD GENERATOR
        </div>
      </div>

      <div className="max-w-2xl w-full space-y-3.5 text-center py-7">
        {/* Header & Subtitle */}
        <div className="space-y-1.5 md:space-y-2">
          <h2 className="text-2xl sm:text-3xl font-headline font-bold text-ink text-balance">
            What can I help you create today?
          </h2>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 px-4 leading-relaxed max-w-lg mx-auto">
            Just add the product photo, describe your ad scene, you will get 2 concepts as a minimum, and click generate
          </p>
        </div>

        {/* Upload & Recommendations Group */}
        <div className="w-full space-y-3">
          {/* Upload Area */}
          {uploadedAsset ? (
            <div className="bg-chalk border-2 border-pink/30 rounded-3xl md:rounded-[40px] flex flex-col items-center justify-center py-2.5 px-4 relative overflow-hidden group min-h-[84px]">
              {previewUrl ? (
                <div className="absolute inset-0 z-0">
                  <img src={previewUrl} alt="Product preview" className="w-full h-full object-cover opacity-10 transition-opacity group-hover:opacity-20" />
                  <div className="absolute inset-0 bg-linear-to-t from-chalk via-chalk/60 to-transparent" />
                </div>
              ) : null}
              
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-lime/10 border-2 border-lime flex items-center justify-center shadow-sm">
                  <Check className="w-4 h-4 text-ink" />
                </div>
                <div className="mt-1.5 space-y-0.5">
                  <p className="font-headline font-bold text-xs uppercase tracking-widest text-ink">Photo Ready</p>
                  <p className="text-[9px] font-bold opacity-30 uppercase tracking-wider text-ink line-clamp-1">
                    {uploadedAsset.publicId.split('/').pop()}
                  </p>
                </div>
                <button 
                  onClick={() => {
                    setUploadedAsset(null);
                    setPreviewUrl(null);
                  }}
                  className="mt-1 text-[9px] font-bold uppercase tracking-widest text-pink hover:underline flex items-center gap-1"
                >
                  <X className="w-2.5 h-2.5" /> Change Photo
                </button>
              </div>
            </div>
          ) : (
            <ProductUpload userId={userId} onSuccess={handleUploadSuccess}>
              <button className="w-full flex flex-col items-center justify-center py-2.5 md:py-3 px-4 border-2 border-dashed border-pink/30 rounded-3xl md:rounded-[40px] hover:bg-pink/5 transition-colors group cursor-pointer">
                <div className="w-8 h-8 rounded-full border-2 border-pink/30 flex items-center justify-center group-hover:scale-110 transition-transform bg-chalk shadow-sm">
                  <Upload className="w-4 h-4 text-pink" />
                </div>
                <div className="mt-1.5 space-y-0.5">
                  <p className="font-headline font-bold text-xs uppercase tracking-widest text-ink">
                    Upload Product Photo
                  </p>
                  <p className="text-[9px] font-bold opacity-30 uppercase tracking-wider text-ink">
                    JPG, PNG or WebP up to 10MB
                  </p>
                </div>
              </button>
            </ProductUpload>
          )}

          {/* Recommendations */}
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-20">Try these:</p>
            {["Perfume", "Sneakers", "Skincare", "Coffee"].map(tag => (
              <button 
                key={tag} 
                onClick={() => setPrompt(tag)}
                className="px-3.5 py-1 rounded-full border-2 border-pink/30 text-[10px] font-bold uppercase tracking-widest hover:bg-chalk transition-all shadow-sm"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Thumbnail Preview Area - Compact and only shown when photo is uploaded */}
        {uploadedAsset && (
          <div className="py-1 flex items-center justify-center animate-in fade-in slide-in-from-bottom-2">
            <div className="inline-block p-1 bg-white border-2 border-pink/30 rounded-2xl shadow-sm">
              <div className="w-12 h-12 rounded-xl overflow-hidden">
                <img src={previewUrl || uploadedAsset.url} alt="Thumbnail" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        )}

        {/* Prompt & Options (Chat Style) */}
        <div className="w-full max-w-xl mx-auto space-y-2.5 pt-5">
          <div className="relative">
            <Input 
              className="w-full px-6 h-11 md:h-12 bg-chalk border-2 border-pink/30 rounded-full text-sm font-bold placeholder:text-ink/30 focus-visible:ring-0 shadow-sm" 
              placeholder="Describe the ad you want to create..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isPending}
            />
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2.5">
                {[2, 3, 4].map(n => {
                  const isAvailable = n <= entitlements.maxVariations;
                  return (
                    <button 
                      key={n} 
                      onClick={() => isAvailable && setVariations(n)}
                      className={cn(
                        "w-8 h-8 md:w-9 md:h-9 rounded-xl border-2 font-bold transition-all flex items-center justify-center text-[10px]",
                        n === variations 
                          ? "border-pink bg-pink/5 text-pink shadow-sm" 
                          : isAvailable 
                            ? "border-pink/30 bg-chalk text-ink/40 hover:border-pink/50 cursor-pointer" 
                            : "border-pink/10 bg-chalk text-ink/10 cursor-not-allowed"
                      )}
                      title={!isAvailable ? "Only available on Pro" : ""}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
              {!entitlements.hasFourVariations && (
                <p className="text-[8px] font-bold uppercase tracking-widest opacity-30 max-w-[100px] text-left leading-tight">
                  3 and 4 variations only available on pro
                </p>
              )}
            </div>
            <p className="text-[9px] font-bold uppercase tracking-widest opacity-30">
              Choose variations and then click generate
            </p>
          </div>

          <div className="flex justify-center pt-0.5">
            <Button 
              variant="action"
              onClick={handleGenerate}
              disabled={isPending || !uploadedAsset || !prompt.trim()}
              className="w-full max-w-sm rounded-xl h-11 md:h-12 font-bold text-[10px] uppercase tracking-widest gap-2"
            >
              {isPending ? (
                "Starting..."
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-ink" />
                  GENERATE {variations} CONCEPTS
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
