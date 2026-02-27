import { Theme, ClassConfig, ClassificationType } from "@/types";

export const darkTheme: Theme = {
  bg: "#272522",
  bgCard: "#312e2b",
  bgDark: "#21201d",
  bgHover: "#3a3733",
  border: "#3d3a36",
  borderLight: "#4a4540",
  textPrimary: "#fff",
  textSecondary: "#b0a99f",
  textMuted: "#8b8480",
  sqLight: "#ebecd0",
  sqDark: "#739552",
  green: "#81b64c",
  accent: "#e8a83e",
  vishColor: "#81b64c",
  nithinColor: "#e8a83e",
  bgDarkest: "#1a1917",
  evalWhite: "#fff",
  evalBlack: "#383734",
};

export const lightTheme: Theme = {
  bg: "#f5f5f5",
  bgCard: "#fff",
  bgDark: "#e8e8e8",
  bgHover: "#f0f0f0",
  border: "#ddd",
  borderLight: "#ccc",
  textPrimary: "#1a1a1a",
  textSecondary: "#555",
  textMuted: "#999",
  sqLight: "#ebecd0",
  sqDark: "#739552",
  green: "#629924",
  accent: "#e8a83e",
  vishColor: "#629924",
  nithinColor: "#e8a83e",
  bgDarkest: "#ddd",
  evalWhite: "#fff",
  evalBlack: "#555",
};

export const CLASS_CFG: Record<ClassificationType, ClassConfig> = {
  brilliant: { color: "#26c2a3", icon: "\u203C", label: "Brilliant", bg: "rgba(38,194,163,0.12)" },
  great: { color: "#5c97bf", icon: "!", label: "Great Find", bg: "rgba(92,151,191,0.12)" },
  best: { color: "#96bc4b", icon: "\u2605", label: "Best", bg: "rgba(150,188,75,0.12)" },
  excellent: { color: "#96bc4b", icon: "\u2726", label: "Excellent", bg: "rgba(150,188,75,0.08)" },
  good: { color: "#95af3c", icon: "\u25CF", label: "Good", bg: "rgba(149,175,60,0.08)" },
  book: { color: "#a88865", icon: "\uD83D\uDCD6", label: "Book", bg: "rgba(168,136,101,0.08)" },
  inaccuracy: { color: "#f7c631", icon: "?!", label: "Inaccuracy", bg: "rgba(247,198,49,0.1)" },
  mistake: { color: "#e6912c", icon: "?", label: "Mistake", bg: "rgba(230,145,44,0.1)" },
  blunder: { color: "#ca3431", icon: "??", label: "Blunder", bg: "rgba(202,52,49,0.12)" },
  miss: { color: "#dc9a76", icon: "\u25CB", label: "Missed Win", bg: "rgba(220,154,118,0.1)" },
};

export const CLASS_LIST: ClassificationType[] = [
  "brilliant",
  "great",
  "best",
  "excellent",
  "good",
  "book",
  "inaccuracy",
  "mistake",
  "blunder",
  "miss",
];
