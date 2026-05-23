import { useTheme } from "@/components/providers/ThemeProvider";

interface WinRatioBarProps {
  vW: number;
  nW: number;
  dr: number;
  total: number;
  height?: number;
  ariaLabel?: string;
}

export default function WinRatioBar({ vW, nW, dr, total, height = 7, ariaLabel }: WinRatioBarProps) {
  const { t } = useTheme();
  if (total === 0) return null;
  return (
    <div
      role="img"
      aria-label={ariaLabel || "Win ratio: Vish " + vW + ", Draws " + dr + ", Nithin " + nW}
      style={{
        display: "flex",
        height,
        borderRadius: "var(--r-sm)",
        overflow: "hidden",
      }}
    >
      <div style={{ width: (vW / total) * 100 + "%", background: t.vishColor, transition: "width 0.5s" }} />
      <div style={{ width: (dr / total) * 100 + "%", background: t.textMuted, transition: "width 0.5s" }} />
      <div style={{ width: (nW / total) * 100 + "%", background: t.nithinColor, transition: "width 0.5s" }} />
    </div>
  );
}
