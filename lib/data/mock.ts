export type Variation = {
  id: string;
  url: string;
  url4x5?: string;
  cloudinaryId?: string;
  parentId?: string | null;
  width?: number;
  height?: number;
  generationType?: string;
  headline?: string;
  versionNumber?: number;
};

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  imageUrl?: string;
  variations?: Variation[];
  status?: "queued" | "running" | "succeeded" | "failed";
  userId?: string;
  senderName?: string;
  senderImageUrl?: string;
};

export type Chat = {
  id: string;
  title: string;
  timestamp: string;
  thumbnail: string;
  headline?: string;
  rootAssetUrl?: string;
  orgId?: string | null;
  messages: Message[];
};

export const MOCK_CHATS: Chat[] = [
  {
    id: "1",
    title: "Perfume Campaign",
    timestamp: "10:24",
    thumbnail: "/samples/1.png",
    messages: [
      {
        id: "m1",
        role: "user",
        content: "Create a luxury perfume campaign for our new fragrance.",
        timestamp: "10:24",
      },
      {
        id: "m2",
        role: "assistant",
        content: "Got it. I'll generate a high-end product ad with a refined, editorial look. Prefer any specific style or mood?",
        timestamp: "10:24",
      },
      {
        id: "m3",
        role: "user",
        content: "Luxurious, modern, minimal. Use soft light, flower elements, and an elegant headline.",
        timestamp: "10:25",
      },
      {
        id: "m4",
        role: "assistant",
        content: "Perfect. Here are 3 ad concepts for your perfume.",
        timestamp: "10:25",
        variations: [
          { id: "v1", url: "/samples/1.png" },
          { id: "v2", url: "/samples/2.png" },
          { id: "v3", url: "/samples/3.png" },
        ],
      },
    ],
  },
  {
    id: "2",
    title: "Sneaker Launch",
    timestamp: "Oct 26",
    thumbnail: "/samples/4.png",
    messages: [
      {
        id: "m5",
        role: "user",
        content: "Generate a futuristic sneaker ad in a neon city.",
        timestamp: "Oct 26",
      },
      {
        id: "m6",
        role: "assistant",
        content: "I'm working on that neon city look for your sneakers.",
        timestamp: "Oct 26",
        status: "running",
      }
    ],
  },
  {
    id: "3",
    title: "Headphone Ad",
    timestamp: "Oct 25",
    thumbnail: "/samples/5.png",
    messages: [
      {
        id: "m7",
        role: "user",
        content: "Minimalist headphone ad on a marble stand.",
        timestamp: "Oct 25",
      },
      {
        id: "m8",
        role: "assistant",
        content: "Something went wrong while generating the concepts. Please try again.",
        timestamp: "Oct 25",
        status: "failed",
      }
    ],
  },
];
