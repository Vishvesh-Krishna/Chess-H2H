"use client";

import { memo, CSSProperties, ReactNode } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";

interface CardProps {
  children: ReactNode;
  style?: CSSProperties;
  interactive?: boolean;
  hero?: boolean;
  className?: string;
  as?: "section" | "article" | "div";
  ariaLabel?: string;
}

const Card = memo(({ children, style, interactive, hero, className, as, ariaLabel }: CardProps) => {
  const { t } = useTheme();
  const classes = ["card"];
  if (interactive) classes.push("card-interactive");
  if (hero) classes.push("card-hero");
  if (className) classes.push(className);

  const Tag = as || "div";

  return (
    <Tag
      className={classes.join(" ")}
      aria-label={ariaLabel}
      style={Object.assign(
        {
          background: t.bgCard,
          border: "1px solid " + t.border,
          boxShadow: "var(--shadow-sm)",
        },
        style || {},
      )}
    >
      {children}
    </Tag>
  );
});

export default Card;
