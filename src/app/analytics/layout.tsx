import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Analytics | Vish vs Nithin",
  description: "Head-to-head statistics, Elo trends, opening matchups, and move quality analysis",
};

export default function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
