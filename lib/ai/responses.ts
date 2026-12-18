import { GenerationType } from "@/lib/data/credits";

/**
 * Generates a conversational Assistant response based on the user's prompt.
 * In a real app, this might call an LLM, but for now we use a heuristic 
 * to match the design's "voice".
 */
export function getAssistantResponse(prompt: string, type: GenerationType = "generate"): string {
  const p = prompt.toLowerCase();
  const timeInfo = " This usually takes 20–40 seconds.";
  
  if (type === "background") return "I'll swap that background for you. Generating a new scene now." + timeInfo;
  if (type === "remove") return "Removing that for you. I'll clean up the composition." + timeInfo;
  if (type === "edit") return "Applying those edits now. Let's see how it transforms the ad." + timeInfo;
  if (type === "fill") return "Extending your ad to 16:9 with Generative Fill. Expanding the background seamlessly." + timeInfo;
  
  if (type === "refine") {
    if (p.includes("headline") || p.includes("text")) return "I've added that headline. How does the balance look now?";
    if (p.includes("color") || p.includes("light")) return "Adjusting the mood now. I'll bring out those tones for you." + timeInfo;
    return "Perfect. I'm applying those refinements to your ad concept." + timeInfo;
  }

  if (p.includes("sneaker")) return "I'm working on that neon city look for your sneakers." + timeInfo;
  if (p.includes("perfume") || p.includes("fragrance")) return "Got it. I'll generate a high-end product ad with a refined, editorial look. Prefer any specific style or mood?" + timeInfo;
  if (p.includes("watch")) return "Understood. I'll create a luxury watch ad with elegant lighting and a premium feel." + timeInfo;
  if (p.includes("coffee") || p.includes("mug")) return "I'll brew up some cozy, professional concepts for your coffee product." + timeInfo;
  
  // Generic responses
  const fallbacks = [
    "Got it! I'm crafting some variations based on your request.",
    "Sure thing. I'll generate a few concepts with that vibe.",
    "On it. I'm working on a set of ads that match your description.",
    "Perfect. Let me put together some professional variations for you."
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)] + timeInfo;
}
