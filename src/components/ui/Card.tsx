"use client";

import { memo, CSSProperties, ReactNode } from "react";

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
          background: "var(--c-bg-card)",
          border: "1px solid var(--c-border)",
          boxShadow: "var(--shadow-sm)",
        },
        style || {},
      )}
    >
      {children}
    </Tag>
  );
});

Card.displayName = "Card";
export default Card;
