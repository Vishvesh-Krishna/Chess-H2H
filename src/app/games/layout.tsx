import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Games | Vish vs Nithin",
  description: "Browse, filter, and import chess games between Vish and Nithin",
};

export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
