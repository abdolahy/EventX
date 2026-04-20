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

// Unsplash image URLs keyed by tag keyword. Used as the event-card
// background when the event has no custom imageUrl. Keys match the
// keywords used in INTEREST_EMOJI_MAP so lookup/fallback is consistent.
const INTEREST_IMAGE_MAP: Record<string, string> = {
  // Food & Drink
  food: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop",
  cooking: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop",
  baking: "https://images.unsplash.com/photo-1568254183919-78a4f43a2877?w=800&h=600&fit=crop",
  dining: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&h=600&fit=crop",
  wine: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&h=600&fit=crop",
  coffee: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&h=600&fit=crop",
  craftbeer: "https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=800&h=600&fit=crop",
  mixology: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&h=600&fit=crop",

  // Technology
  technology: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=600&fit=crop",
  tech: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=600&fit=crop",
  programming: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=600&fit=crop",
  coding: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=600&fit=crop",
  ai: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=600&fit=crop",
  blockchain: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=600&fit=crop",
  crypto: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=600&fit=crop",
  cybersecurity: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&h=600&fit=crop",

  // Sports & Fitness
  sports: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=600&fit=crop",
  football: "https://images.unsplash.com/photo-1486286701208-1d58e9338013?w=800&h=600&fit=crop",
  basketball: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&h=600&fit=crop",
  tennis: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800&h=600&fit=crop",
  running: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&h=600&fit=crop",
  fitness: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=600&fit=crop",
  gym: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=600&fit=crop",
  yoga: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&h=600&fit=crop",
  hiking: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&h=600&fit=crop",
  outdoors: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&h=600&fit=crop",
  cycling: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&h=600&fit=crop",
  swimming: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&h=600&fit=crop",

  // Arts & Entertainment
  music: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&h=600&fit=crop",
  concert: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800&h=600&fit=crop",
  art: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&h=600&fit=crop",
  painting: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&h=600&fit=crop",
  photography: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&h=600&fit=crop",
  design: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=800&h=600&fit=crop",
  movies: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=600&fit=crop",
  cinema: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=600&fit=crop",
  theater: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=800&h=600&fit=crop",
  dance: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&h=600&fit=crop",
  books: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&h=600&fit=crop",
  literature: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&h=600&fit=crop",

  // Science & Learning
  science: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=800&h=600&fit=crop",
  education: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop",
  learning: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop",
  workshop: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&h=600&fit=crop",
  seminar: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&h=600&fit=crop",
  astronomy: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=800&h=600&fit=crop",

  // Business
  business: "https://images.unsplash.com/photo-1664575602276-acd073f104c1?w=800&h=600&fit=crop",
  startup: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&h=600&fit=crop",
  entrepreneurship: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&h=600&fit=crop",
  finance: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=600&fit=crop",
  investing: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&h=600&fit=crop",
  marketing: "https://images.unsplash.com/photo-1533750516457-a7f992034fec?w=800&h=600&fit=crop",
  networking: "https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800&h=600&fit=crop",

  // Health & Wellness
  health: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=800&h=600&fit=crop",
  wellness: "https://images.unsplash.com/photo-1545389336-cf090694435e?w=800&h=600&fit=crop",
  meditation: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=600&fit=crop",
  mindfulness: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=600&fit=crop",
  nutrition: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&h=600&fit=crop",

  // Travel
  travel: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop",
  adventure: "https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=800&h=600&fit=crop",
  exploration: "https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=800&h=600&fit=crop",

  // Gaming
  gaming: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=600&fit=crop",
  esports: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&h=600&fit=crop",
  boardgames: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=800&h=600&fit=crop",
  anime: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&h=600&fit=crop",

  // Lifestyle
  fashion: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&h=600&fit=crop",
  beauty: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&h=600&fit=crop",
  sustainability: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&h=600&fit=crop",
  environment: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop",
  volunteering: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&h=600&fit=crop",
  charity: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&h=600&fit=crop",
  community: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800&h=600&fit=crop",

  // Automotive
  automotive: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&h=600&fit=crop",
  cars: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&h=600&fit=crop",

  // Pets
  pets: "https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=800&h=600&fit=crop",
  dogs: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&h=600&fit=crop",
  cats: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&h=600&fit=crop",
};

const DEFAULT_INTEREST_IMAGE =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop";

/**
 * Get a background image URL for an interest/tag name.
 * Uses the same keyword lookup strategy as getInterestEmoji so tags
 * like "Food & Drink" or "music festival" still resolve correctly.
 */
export function getInterestImage(name: string): string {
  const normalized = name.toLowerCase().trim();

  if (INTEREST_IMAGE_MAP[normalized]) {
    return INTEREST_IMAGE_MAP[normalized];
  }

  for (const [key, url] of Object.entries(INTEREST_IMAGE_MAP)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return url;
    }
  }

  return DEFAULT_INTEREST_IMAGE;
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
