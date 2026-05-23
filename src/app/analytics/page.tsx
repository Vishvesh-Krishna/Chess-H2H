"use client";

import dynamic from "next/dynamic";
import { useDemo } from "@/components/providers/DemoProvider";

const AnalyticsPage = dynamic(() => import("@/components/pages/AnalyticsPage"), {
  loading: () => <div style={{ padding: 40, textAlign: "center", color: "#8b8480" }}>Loading analytics...</div>,
});

export default function Analytics() {
  const { games } = useDemo();
  return <AnalyticsPage games={games} />;
}
