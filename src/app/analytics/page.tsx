"use client";

import { useDemo } from "@/components/providers/DemoProvider";
import AnalyticsPage from "@/components/pages/AnalyticsPage";

export default function Analytics() {
  const { games } = useDemo();
  return <AnalyticsPage games={games} />;
}
