import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Game Analysis | Vish vs Nithin",
  description: "Deep dive into individual game analysis with engine evaluation and move classifications",
};

export default function AnalysisLayout({ children }: { children: React.ReactNode }) {
  return children;
}
