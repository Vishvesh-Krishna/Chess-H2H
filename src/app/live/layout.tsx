import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Game | Vish vs Nithin",
  description: "Watch the live chess game between Vish and Nithin with real-time engine analysis",
};

export default function LiveLayout({ children }: { children: React.ReactNode }) {
  return children;
}
