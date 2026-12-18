"use client";

import React, { useState, useEffect } from "react";
import { X, Sparkles, Loader2, Check, Trash2, AlignLeft, AlignCenter, AlignRight, Type, Scaling } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CornerBrackets } from "@/components/header";
import {
  HeadlinePosition,
  HeadlineConfig,
  parseHeadlineConfig,
  FONT_OPTIONS,
  FONT_SIZE_OPTIONS,
  HeadlineFontSize,
} from "@/lib/cloudinary/headline";

interface HeadlineDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentHeadline?: string | null;
  previewImageUrl?: string;
  onSave: (headlineJson: string) => Promise<void>;
  isSaving?: boolean;
}

const COLOR_PRESETS = [
  { name: "White", value: "#FFFFFF", bg: "#FFFFFF", border: "border-ink/20" },
  { name: "Ink Black", value: "#0E111B", bg: "#0E111B", border: "border-transparent" },
  { name: "Lime", value: "#B8FF3B", bg: "#B8FF3B", border: "border-transparent" },
  { name: "Pink", value: "#FF5CA8", bg: "#FF5CA8", border: "border-transparent" },
  { name: "Cobalt", value: "#0047FF", bg: "#0047FF", border: "border-transparent" },
  { name: "Chalk", value: "#FAF8FF", bg: "#FAF8FF", border: "border-ink/20" },
  { name: "Yellow", value: "#FFE600", bg: "#FFE600", border: "border-transparent" },
];

export function HeadlineDialog({
  isOpen,
  onClose,
  currentHeadline,
  previewImageUrl,
  onSave,
  isSaving = false,
}: HeadlineDialogProps) {
  const initialConfig = parseHeadlineConfig(currentHeadline);
  const [text, setText] = useState(initialConfig?.text || "");
  const [subtext, setSubtext] = useState(initialConfig?.subtext || "");
  const [fontFamily, setFontFamily] = useState(initialConfig?.fontFamily || "Arial");
  const [fontSize, setFontSize] = useState<HeadlineFontSize>(initialConfig?.fontSize || "medium");
  const [color, setColor] = useState(initialConfig?.color || "#FFFFFF");
  const [position, setPosition] = useState<HeadlinePosition>(initialConfig?.position || "north");
  const [customColor, setCustomColor] = useState(initialConfig?.color || "#FFFFFF");

  // Sync state when modal opens or currentHeadline changes during render
  const [prevHeadline, setPrevHeadline] = useState(currentHeadline);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (currentHeadline !== prevHeadline || isOpen !== prevIsOpen) {
    setPrevHeadline(currentHeadline);
    setPrevIsOpen(isOpen);
    if (isOpen) {
      const parsed = parseHeadlineConfig(currentHeadline);
      setText(parsed?.text || "");
      setSubtext(parsed?.subtext || "");
      setFontFamily(parsed?.fontFamily || "Arial");
      setFontSize(parsed?.fontSize || "medium");
      setColor(parsed?.color || "#FFFFFF");
      setCustomColor(parsed?.color || "#FFFFFF");
      setPosition(parsed?.position || "north");
    }
  }

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isSaving) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSaving) return;

    const trimmedText = text.trim();
    if (!trimmedText) {
      // Clear headline
      await onSave("");
      onClose();
      return;
    }

    const config: HeadlineConfig = {
      text: trimmedText,
      subtext: subtext.trim() || undefined,
      fontFamily: fontFamily || "Arial",
      fontSize: fontSize || "medium",
      color: color || "#FFFFFF",
      position: position || "north",
    };

    await onSave(JSON.stringify(config));
    onClose();
  };

  const handleClear = async () => {
    if (isSaving) return;
    await onSave("");
    onClose();
  };

  const handleSelectColor = (selectedColor: string) => {
    setColor(selectedColor);
    setCustomColor(selectedColor);
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    setCustomColor(newColor);
    setColor(newColor);
  };

  // Selected font object & size object
  const selectedFontObj = FONT_OPTIONS.find((f) => f.id === fontFamily) || FONT_OPTIONS[0];
  const selectedSizeObj = FONT_SIZE_OPTIONS.find((s) => s.id === fontSize) || FONT_SIZE_OPTIONS[1];

  // Preview overlay styles based on selected position and color
  const getPreviewAlignmentClass = () => {
    switch (position) {
      case "north_west":
        return "items-start justify-start text-left p-4";
      case "north":
        return "items-center justify-start text-center p-4";
      case "north_east":
        return "items-end justify-start text-right p-4";
      case "center":
        return "items-center justify-center text-center p-4";
      case "south_west":
        return "items-start justify-end text-left p-4";
      case "south":
        return "items-center justify-end text-center p-4";
      case "south_east":
        return "items-end justify-end text-right p-4";
      default:
        return "items-center justify-start text-center p-4";
    }
  };

  const isPresetColor = COLOR_PRESETS.some((c) => c.value.toLowerCase() === color.toLowerCase());

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/75 backdrop-blur-xs flex items-center justify-center p-3 md:p-6 animate-in fade-in duration-200"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        className="bg-chalk border-2 border-pink/30 rounded-3xl md:rounded-[36px] w-full max-w-xl shadow-2xl relative overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <CornerBrackets outset={-10} />

        {/* Modal Header */}
        <div className="p-5 md:p-6 pb-3 border-b border-pink/10 flex items-start justify-between relative z-10 shrink-0">
          <div className="space-y-1">
            <div className="bg-pink-400 text-ink px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest inline-flex items-center gap-1.5 border-2 border-pink/30 shadow-sm">
              <Sparkles className="w-3 h-3 fill-lime text-lime" /> AD HEADLINE
            </div>
            <h2 className="font-headline font-bold text-xl md:text-2xl uppercase tracking-tight text-ink mt-1">
              Add Text Overlay
            </h2>
            <p className="text-[11px] font-medium text-ink/60">
              Draw crisp text onto your ad with custom fonts, colors and position.
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={isSaving}
            className="w-9 h-9 rounded-full border border-ink/20 flex items-center justify-center text-ink/50 hover:text-ink hover:bg-ink/5 transition-colors disabled:opacity-40"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sticky Live Preview Banner (Pinned below Header so it stays in view while options scroll) */}
        <div className="px-5 md:px-6 py-3 border-b border-pink/10 bg-chalk shrink-0 z-10">
          <div className="flex items-center justify-between mb-1.5">
            <label className="font-headline font-bold text-[10px] uppercase tracking-widest text-ink/70">
              Live Preview
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-bold text-ink/60 bg-ink/5 px-2 py-0.5 rounded border border-ink/10">
                {selectedFontObj.name}
              </span>
              <span className="text-[9px] font-bold text-ink/60 bg-ink/5 px-2 py-0.5 rounded border border-ink/10">
                {selectedSizeObj.name} ({selectedSizeObj.label})
              </span>
              <span
                className="w-2.5 h-2.5 rounded-full inline-block border border-ink/20 shadow-xs"
                style={{ backgroundColor: color }}
                title={`Color: ${color}`}
              />
            </div>
          </div>
          <div className="w-full h-32 md:h-40 rounded-2xl bg-ink/10 border-2 border-pink/20 overflow-hidden relative flex flex-col shadow-inner">
            {previewImageUrl ? (
              <img
                src={previewImageUrl}
                alt="Ad Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-ink/80 via-ink/90 to-ink flex items-center justify-center" />
            )}

            {/* Live Overlay Simulator */}
            <div className={cn("absolute inset-0 flex flex-col pointer-events-none transition-all duration-150", getPreviewAlignmentClass())}>
              {text.trim() ? (
                <div className="max-w-[90%] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  <p
                    className={cn(
                      "uppercase tracking-tight leading-tight transition-all font-bold",
                      selectedSizeObj.previewHeadlineClass
                    )}
                    style={{
                      color,
                      fontFamily: selectedFontObj.fontStack,
                    }}
                  >
                    {text}
                  </p>
                  {subtext.trim() && (
                    <p
                      className={cn(
                        "font-semibold leading-tight mt-0.5 opacity-90 transition-all",
                        selectedSizeObj.previewSubtextClass
                      )}
                      style={{
                        color,
                        fontFamily: selectedFontObj.fontStack,
                      }}
                    >
                      {subtext}
                    </p>
                  )}
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/50 bg-black/40 px-3 py-1 rounded-full">
                    Enter headline below
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Body - Scrollable Controls */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 md:p-6 space-y-5 scrollbar-thin scrollbar-thumb-ink/10">
          {/* Headline Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="headline-input" className="font-headline font-bold text-[10px] uppercase tracking-widest text-ink">
                Headline Text
              </label>
              <span className="text-[9px] font-bold text-ink/40">
                {text.length}/60
              </span>
            </div>
            <Input
              id="headline-input"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 60))}
              placeholder="e.g. DREAM BIG or ESSENCE"
              disabled={isSaving}
              autoFocus
              className="h-11 bg-white border-2 border-pink/30 rounded-xl px-3.5 text-sm font-bold placeholder:text-ink/30 focus-visible:ring-ink"
            />
          </div>

          {/* Subtext Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="subtext-input" className="font-headline font-bold text-[10px] uppercase tracking-widest text-ink/80 flex items-center gap-1.5">
                Subtext <span className="text-[9px] text-ink/40 font-normal lowercase">(optional)</span>
              </label>
              <span className="text-[9px] font-bold text-ink/40">
                {subtext.length}/80
              </span>
            </div>
            <Input
              id="subtext-input"
              value={subtext}
              onChange={(e) => setSubtext(e.target.value.slice(0, 80))}
              placeholder="e.g. Limited Edition Summer Collection"
              disabled={isSaving}
              className="h-11 bg-white border-2 border-pink/30 rounded-xl px-3.5 text-sm font-medium placeholder:text-ink/30 focus-visible:ring-ink"
            />
          </div>

          {/* Font Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-headline font-bold text-[10px] uppercase tracking-widest text-ink flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-pink" /> Font Style
              </label>
              <span className="text-[9px] font-bold uppercase text-ink/50 bg-ink/5 px-2 py-0.5 rounded-md border border-ink/10">
                {selectedFontObj.category}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {FONT_OPTIONS.map((f) => {
                const isSelected = fontFamily === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontFamily(f.id)}
                    disabled={isSaving}
                    className={cn(
                      "p-2.5 rounded-xl border-2 transition-all text-left flex flex-col justify-between min-h-[58px] group relative overflow-hidden",
                      isSelected
                        ? "bg-ink text-chalk border-ink shadow-sm ring-2 ring-lime/50 scale-[1.02]"
                        : "bg-white text-ink border-pink/30 hover:border-pink/60 hover:shadow-xs"
                    )}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={cn(
                          "text-xs md:text-sm font-bold truncate leading-none",
                          isSelected ? "text-white" : "text-ink"
                        )}
                        style={{ fontFamily: f.fontStack }}
                      >
                        {f.name}
                      </span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-lime shrink-0 shadow-glow-lime" />
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-[8px] uppercase tracking-wider font-semibold mt-1 truncate",
                        isSelected ? "text-lime/90" : "text-ink/40 group-hover:text-ink/60"
                      )}
                    >
                      {f.styleName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-headline font-bold text-[10px] uppercase tracking-widest text-ink flex items-center gap-1.5">
                <Scaling className="w-3.5 h-3.5 text-pink" /> Font Size
              </label>
              <span className="text-[9px] font-bold uppercase text-ink/50 bg-ink/5 px-2 py-0.5 rounded-md border border-ink/10">
                {selectedSizeObj.description}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {FONT_SIZE_OPTIONS.map((s) => {
                const isSelected = fontSize === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setFontSize(s.id)}
                    disabled={isSaving}
                    className={cn(
                      "p-2.5 rounded-xl border-2 transition-all text-left flex flex-col justify-between min-h-[58px] group relative overflow-hidden",
                      isSelected
                        ? "bg-ink text-chalk border-ink shadow-sm ring-2 ring-lime/50 scale-[1.02]"
                        : "bg-white text-ink border-pink/30 hover:border-pink/60 hover:shadow-xs"
                    )}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={cn(
                          "text-xs md:text-sm font-bold truncate leading-none",
                          isSelected ? "text-white" : "text-ink"
                        )}
                      >
                        {s.name}
                      </span>
                      <span
                        className={cn(
                          "text-[9px] font-mono px-1.5 py-0.5 rounded font-bold leading-none",
                          isSelected
                            ? "bg-lime text-ink"
                            : "bg-ink/5 text-ink/60 border border-ink/10"
                        )}
                      >
                        {s.label}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "text-[8px] uppercase tracking-wider font-semibold mt-1 truncate",
                        isSelected ? "text-lime/90" : "text-ink/40 group-hover:text-ink/60"
                      )}
                    >
                      {s.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Color Picker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-headline font-bold text-[10px] uppercase tracking-widest text-ink">
                Font Color
              </label>
              <span className="text-[10px] font-mono font-bold uppercase text-ink/60 bg-ink/5 px-2 py-0.5 rounded-md border border-ink/10">
                {color}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {COLOR_PRESETS.map((preset) => {
                const isSelected = color.toLowerCase() === preset.value.toLowerCase();
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => handleSelectColor(preset.value)}
                    disabled={isSaving}
                    title={preset.name}
                    className={cn(
                      "w-8 h-8 md:w-9 md:h-9 rounded-full transition-all flex items-center justify-center relative shadow-sm border-2",
                      preset.border,
                      isSelected ? "ring-2 ring-ink ring-offset-2 scale-105" : "hover:scale-105 opacity-90 hover:opacity-100"
                    )}
                    style={{ backgroundColor: preset.bg }}
                  >
                    {isSelected && (
                      <Check
                        className={cn(
                          "w-4 h-4 stroke-[3]",
                          preset.value === "#0E111B" || preset.value === "#0047FF" ? "text-white" : "text-ink"
                        )}
                      />
                    )}
                  </button>
                );
              })}

              {/* Custom Color Input */}
              <label
                title="Custom color picker"
                className={cn(
                  "h-8 md:h-9 px-2.5 rounded-full border-2 border-pink/30 bg-white flex items-center gap-1.5 cursor-pointer text-[10px] font-bold text-ink/70 hover:text-ink hover:border-pink/60 transition-all shadow-sm",
                  !isPresetColor && "ring-2 ring-ink ring-offset-2 border-ink text-ink"
                )}
              >
                <div
                  className="w-4 h-4 rounded-full border border-ink/20 shadow-xs shrink-0"
                  style={{ backgroundColor: customColor }}
                />
                <span className="uppercase text-[9px] font-mono">Custom</span>
                <input
                  type="color"
                  value={customColor}
                  onChange={handleCustomColorChange}
                  disabled={isSaving}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Position Selector */}
          <div className="space-y-2">
            <label className="font-headline font-bold text-[10px] uppercase tracking-widest text-ink">
              Position
            </label>

            <div className="grid grid-cols-3 gap-1.5 md:gap-2">
              {/* Top Row: TL, Top, TR */}
              <button
                type="button"
                onClick={() => setPosition("north_west")}
                disabled={isSaving}
                className={cn(
                  "p-2 rounded-xl text-[9px] md:text-[10px] font-bold uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-1.5",
                  position === "north_west"
                    ? "bg-ink text-chalk border-ink shadow-sm"
                    : "bg-white text-ink/70 border-pink/30 hover:border-pink/60 hover:text-ink"
                )}
              >
                <AlignLeft className="w-3.5 h-3.5" />
                TOP LEFT
              </button>

              <button
                type="button"
                onClick={() => setPosition("north")}
                disabled={isSaving}
                className={cn(
                  "p-2 rounded-xl text-[9px] md:text-[10px] font-bold uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-1.5",
                  position === "north"
                    ? "bg-ink text-chalk border-ink shadow-sm"
                    : "bg-white text-ink/70 border-pink/30 hover:border-pink/60 hover:text-ink"
                )}
              >
                <AlignCenter className="w-3.5 h-3.5" />
                TOP (DEFAULT)
              </button>

              <button
                type="button"
                onClick={() => setPosition("north_east")}
                disabled={isSaving}
                className={cn(
                  "p-2 rounded-xl text-[9px] md:text-[10px] font-bold uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-1.5",
                  position === "north_east"
                    ? "bg-ink text-chalk border-ink shadow-sm"
                    : "bg-white text-ink/70 border-pink/30 hover:border-pink/60 hover:text-ink"
                )}
              >
                <AlignRight className="w-3.5 h-3.5" />
                TOP RIGHT
              </button>

              {/* Middle Row: Center (spans all 3) */}
              <button
                type="button"
                onClick={() => setPosition("center")}
                disabled={isSaving}
                className={cn(
                  "col-span-3 p-2 rounded-xl text-[9px] md:text-[10px] font-bold uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-1.5",
                  position === "center"
                    ? "bg-ink text-chalk border-ink shadow-sm"
                    : "bg-white text-ink/70 border-pink/30 hover:border-pink/60 hover:text-ink"
                )}
              >
                <AlignCenter className="w-3.5 h-3.5" />
                CENTER
              </button>

              {/* Bottom Row: BL, Bottom, BR */}
              <button
                type="button"
                onClick={() => setPosition("south_west")}
                disabled={isSaving}
                className={cn(
                  "p-2 rounded-xl text-[9px] md:text-[10px] font-bold uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-1.5",
                  position === "south_west"
                    ? "bg-ink text-chalk border-ink shadow-sm"
                    : "bg-white text-ink/70 border-pink/30 hover:border-pink/60 hover:text-ink"
                )}
              >
                <AlignLeft className="w-3.5 h-3.5" />
                BOTTOM LEFT
              </button>

              <button
                type="button"
                onClick={() => setPosition("south")}
                disabled={isSaving}
                className={cn(
                  "p-2 rounded-xl text-[9px] md:text-[10px] font-bold uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-1.5",
                  position === "south"
                    ? "bg-ink text-chalk border-ink shadow-sm"
                    : "bg-white text-ink/70 border-pink/30 hover:border-pink/60 hover:text-ink"
                )}
              >
                <AlignCenter className="w-3.5 h-3.5" />
                BOTTOM
              </button>

              <button
                type="button"
                onClick={() => setPosition("south_east")}
                disabled={isSaving}
                className={cn(
                  "p-2 rounded-xl text-[9px] md:text-[10px] font-bold uppercase tracking-wider border-2 transition-all flex items-center justify-center gap-1.5",
                  position === "south_east"
                    ? "bg-ink text-chalk border-ink shadow-sm"
                    : "bg-white text-ink/70 border-pink/30 hover:border-pink/60 hover:text-ink"
                )}
              >
                <AlignRight className="w-3.5 h-3.5" />
                BOTTOM RIGHT
              </button>
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="p-4 md:p-6 pt-3 border-t border-pink/10 flex items-center justify-between gap-2 shrink-0 bg-chalk/80">
          <div>
            {Boolean(currentHeadline) && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleClear}
                disabled={isSaving}
                className="h-10 px-3 text-[10px] font-bold text-pink hover:bg-pink/10 gap-1.5 rounded-xl border border-pink/30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                REMOVE TEXT
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSaving}
              className="h-10 md:h-11 px-4 text-[10px] font-bold uppercase tracking-wider rounded-xl"
            >
              CANCEL
            </Button>

            <Button
              type="button"
              variant="action"
              onClick={() => handleSubmit()}
              disabled={isSaving}
              className="h-10 md:h-11 px-5 md:px-6 text-[10px] font-bold uppercase tracking-widest rounded-xl gap-2 shadow-glow-lime"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  SAVING...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  APPLY HEADLINE
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
