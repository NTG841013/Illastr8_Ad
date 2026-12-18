export type HeadlinePosition =
  | "north"
  | "south"
  | "center"
  | "north_west"
  | "north_east"
  | "south_west"
  | "south_east";

export interface FontOption {
  id: string;
  name: string;
  category: string;
  styleName: string;
  fontStack: string;
}

export const FONT_OPTIONS: FontOption[] = [
  { id: "Arial", name: "Arial", category: "Clean Sans", styleName: "Clean & Modern", fontStack: "Arial, Helvetica, sans-serif" },
  { id: "Impact", name: "Impact", category: "Bold Display", styleName: "Bold & Punchy", fontStack: "Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif" },
  { id: "Montserrat", name: "Montserrat", category: "Modern Sans", styleName: "Geometric & Sleek", fontStack: "'Montserrat', sans-serif" },
  { id: "Oswald", name: "Oswald", category: "Condensed", styleName: "Tall & Condensed", fontStack: "'Oswald', sans-serif" },
  { id: "Playfair Display", name: "Playfair", category: "Luxury Serif", styleName: "Luxury & Editorial", fontStack: "'Playfair Display', Georgia, serif" },
  { id: "Georgia", name: "Georgia", category: "Classic Serif", styleName: "Classic Serif", fontStack: "Georgia, serif" },
  { id: "Courier New", name: "Courier", category: "Monospace", styleName: "Retro Monospace", fontStack: "'Courier New', Courier, monospace" },
  { id: "Roboto", name: "Roboto", category: "Neutral Sans", styleName: "Neutral Sans", fontStack: "'Roboto', sans-serif" },
];

export interface HeadlineConfig {
  text: string;
  subtext?: string;
  color?: string;
  position?: HeadlinePosition;
  fontFamily?: string;
  fontSize?: HeadlineFontSize;
}

export type HeadlineFontSize = "small" | "medium" | "large" | "xlarge";

export interface FontSizeOption {
  id: HeadlineFontSize;
  name: string;
  label: string;
  headlineSize: number;
  subtextSize: number;
  previewHeadlineClass: string;
  previewSubtextClass: string;
  description: string;
}

export const FONT_SIZE_OPTIONS: FontSizeOption[] = [
  {
    id: "small",
    name: "Small",
    label: "32px",
    headlineSize: 32,
    subtextSize: 18,
    previewHeadlineClass: "text-xs md:text-sm",
    previewSubtextClass: "text-[9px] md:text-[10px]",
    description: "Compact & Subtle",
  },
  {
    id: "medium",
    name: "Medium",
    label: "44px",
    headlineSize: 44,
    subtextSize: 24,
    previewHeadlineClass: "text-sm md:text-base",
    previewSubtextClass: "text-[10px] md:text-xs",
    description: "Standard (Default)",
  },
  {
    id: "large",
    name: "Large",
    label: "56px",
    headlineSize: 56,
    subtextSize: 28,
    previewHeadlineClass: "text-base md:text-lg",
    previewSubtextClass: "text-xs md:text-sm",
    description: "Bold & Prominent",
  },
  {
    id: "xlarge",
    name: "X-Large",
    label: "72px",
    headlineSize: 72,
    subtextSize: 36,
    previewHeadlineClass: "text-lg md:text-xl",
    previewSubtextClass: "text-xs md:text-sm",
    description: "Maximum Impact",
  },
];

export function parseHeadlineConfig(headline?: string | HeadlineConfig | null): HeadlineConfig | null {
  if (!headline) return null;
  if (typeof headline === "object") {
    if (!headline.text || !headline.text.trim()) return null;
    return {
      text: headline.text.trim(),
      subtext: headline.subtext?.trim() || undefined,
      color: headline.color || "#FFFFFF",
      position: headline.position || "north",
      fontFamily: headline.fontFamily || "Arial",
      fontSize: (headline.fontSize as HeadlineFontSize) || "medium",
    };
  }
  const trimmed = headline.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed.text === "string" && parsed.text.trim()) {
        return {
          text: parsed.text.trim(),
          subtext: typeof parsed.subtext === "string" && parsed.subtext.trim() ? parsed.subtext.trim() : undefined,
          color: typeof parsed.color === "string" && parsed.color ? parsed.color : "#FFFFFF",
          position: typeof parsed.position === "string" ? (parsed.position as HeadlinePosition) : "north",
          fontFamily: typeof parsed.fontFamily === "string" && parsed.fontFamily ? parsed.fontFamily : "Arial",
          fontSize:
            typeof parsed.fontSize === "string" &&
            (parsed.fontSize === "small" ||
              parsed.fontSize === "medium" ||
              parsed.fontSize === "large" ||
              parsed.fontSize === "xlarge")
              ? (parsed.fontSize as HeadlineFontSize)
              : "medium",
        };
      }
    } catch {
      // Fall through to plain text
    }
  }
  return {
    text: trimmed,
    subtext: undefined,
    color: "#FFFFFF",
    position: "north",
    fontFamily: "Arial",
    fontSize: "medium",
  };
}
