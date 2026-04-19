// Shared interest utilities for consistent emoji mapping
// Used by onboarding, event creation, and profile displays

export const INTEREST_EMOJI_MAP: Record<string, string> = {
  // Technology & Development
  technology: "💻",
  tech: "💻",
  programming: "👨‍💻",
  coding: "👨‍💻",
  software: "🖥️",
  ai: "🤖",
  "artificial intelligence": "🤖",
  machinelearning: "🧠",
  datascience: "📊",
  blockchain: "🔗",
  crypto: "₿",
  cybersecurity: "🔒",
  webdevelopment: "🌐",
  mobile: "📱",
  cloud: "☁️",
  devops: "⚙️",
  iot: "📡",

  // Sports & Fitness
  sports: "⚽",
  football: "⚽",
  basketball: "🏀",
  tennis: "🎾",
  cricket: "🏏",
  running: "🏃",
  fitness: "🏋️",
  gym: "🏋️",
  yoga: "🧘",
  swimming: "🏊",
  cycling: "🚴",
  hiking: "🥾",
  outdoors: "🌲",

  // Arts & Entertainment
  music: "🎵",
  concert: "🎤",
  art: "🎨",
  painting: "🖼️",
  photography: "📷",
  design: "✨",
  graphicdesign: "🎨",
  movies: "🎬",
  cinema: "🎥",
  theater: "🎭",
  dance: "💃",
  literature: "📖",
  books: "📚",
  writing: "✍️",
  poetry: "📜",

  // Science & Learning
  science: "🔬",
  physics: "⚛️",
  chemistry: "🧪",
  biology: "🧬",
  astronomy: "🔭",
  mathematics: "🔢",
  engineering: "⚙️",
  research: "🔍",
  education: "📚",
  learning: "🎓",
  workshop: "🔧",
  seminar: "📢",

  // Business & Finance
  business: "💼",
  startup: "🚀",
  entrepreneurship: "🚀",
  finance: "💰",
  investing: "📈",
  marketing: "📊",
  sales: "🤝",
  networking: "🌐",
  leadership: "👑",
  management: "📋",

  // Health & Wellness
  health: "💪",
  wellness: "🌱",
  nutrition: "🥗",
  "mental health": "🧠",
  meditation: "🧘‍♀️",
  mindfulness: "🪷",
  healthcare: "🏥",
  selfcare: "💆",

  // Food & Drink
  food: "🍕",
  cooking: "👨‍🍳",
  baking: "🥖",
  dining: "🍽️",
  wine: "🍷",
  coffee: "☕",
  craftbeer: "🍺",
  mixology: "🍸",

  // Travel & Places
  travel: "✈️",
  adventure: "🎒",
  exploration: "🗺️",
  backpacking: "🎒",
  luxury: "✨",
  cruises: "🚢",

  // Gaming & Entertainment
  gaming: "🎮",
  esports: "🏆",
  boardgames: "🎲",
  puzzles: "🧩",
  comics: "💥",
  anime: "🇯🇵",
  cosplay: "👘",

  // Lifestyle & Culture
  fashion: "👗",
  beauty: "💄",
  lifestyle: "🌟",
  sustainability: "♻️",
  environment: "🌱",
  volunteering: "🤲",
  charity: "💝",
  community: "🤝",

  // Automotive & Transport
  automotive: "🚗",
  cars: "🚗",
  motorsports: "🏎️",
  aviation: "✈️",

  // Pets & Animals
  pets: "🐾",
  dogs: "🐕",
  cats: "🐈",
  animals: "🦁",

  // Music Genres & More
  pop: "🎵",
  rock: "🎸",
  jazz: "🎷",
  classical: "🎻",
  electronic: "🎹",
  hiphop: "🎤",
  rap: "🎤",
  indie: "🎧",
  folk: "🪕",

  // Social & Relationships
  dating: "❤️",
  relationships: "💕",
  parenting: "👶",
  family: "👨‍👩‍👧‍👦",
  singles: "🙋",

  // Media & Content
  podcast: "🎙️",
  streaming: "📺",
  youtubers: "▶️",
  content: "📱",
  blogging: "✍️",

  // Causes & Movements
  socialjustice: "⚖️",
  politics: "🏛️",
  activism: "✊",
  humanrights: "🕊️",
  climate: "🌍",
};

const LETTER_EMOJIS: Record<string, string> = {
  a: "🅰️",
  b: "🅱️",
  c: "©️",
  d: "🅳️",
  e: "📧",
  f: "🎏",
  g: "🌀",
  h: "♓",
  i: "ℹ️",
  j: "🎷",
  k: "🎋",
  l: "🕒",
  m: "Ⓜ️",
  n: "🆖",
  o: "🅾️",
  p: "🅿️",
  q: "🍳",
  r: "®️",
  s: "💲",
  t: "🌴",
  u: "⛎",
  v: "✅",
  w: "🔱",
  x: "❎",
  y: "🌱",
  z: "💤",
};

/**
 * Get an emoji for an interest name
 * Falls back to letter emoji or star if no match found
 */
export function getInterestEmoji(name: string): string {
  const normalized = name.toLowerCase().trim();

  // Try exact match first
  if (INTEREST_EMOJI_MAP[normalized]) {
    return INTEREST_EMOJI_MAP[normalized];
  }

  // Try partial match - check if any key is contained in the name
  for (const [key, emoji] of Object.entries(INTEREST_EMOJI_MAP)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return emoji;
    }
  }

  // Fallback to letter emoji
  const firstLetter = normalized.charAt(0);
  if (LETTER_EMOJIS[firstLetter]) {
    return LETTER_EMOJIS[firstLetter];
  }

  // Ultimate fallback
  return "⭐";
}

/**
 * Get all available interest categories
 * Used for organizing interests in the UI
 */
export const INTEREST_CATEGORIES = [
  { id: "tech", name: "Technology", emoji: "💻" },
  { id: "sports", name: "Sports & Fitness", emoji: "⚽" },
  { id: "arts", name: "Arts & Entertainment", emoji: "🎨" },
  { id: "science", name: "Science & Learning", emoji: "🔬" },
  { id: "business", name: "Business & Finance", emoji: "💼" },
  { id: "health", name: "Health & Wellness", emoji: "💪" },
  { id: "food", name: "Food & Drink", emoji: "🍕" },
  { id: "travel", name: "Travel & Adventure", emoji: "✈️" },
  { id: "gaming", name: "Gaming", emoji: "🎮" },
  { id: "lifestyle", name: "Lifestyle & Culture", emoji: "🌟" },
];
