"use client";

import { TechLogo } from "@/components/TechLogo";

/** Compact overlapping logo row — names via title / aria, no chip labels. */
export function StackLogoRow({
  stack,
  size = "sm",
}: {
  stack: readonly string[];
  size?: "sm" | "md";
}) {
  return (
    <ul
      className="flex items-center"
      aria-label={stack.join(", ")}
    >
      {stack.map((name, i) => (
        <li
          key={name}
          title={name}
          className="relative rounded-lg ring-2 ring-card transition-transform hover:z-20 hover:-translate-y-0.5"
          style={{
            marginLeft: i === 0 ? 0 : size === "sm" ? -6 : -8,
            zIndex: stack.length - i,
          }}
        >
          <TechLogo name={name} size={size} />
          <span className="sr-only">{name}</span>
        </li>
      ))}
    </ul>
  );
}
