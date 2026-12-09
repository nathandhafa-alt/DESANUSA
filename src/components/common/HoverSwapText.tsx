import { useState } from "react";
import { cn } from "@/lib/utils";

export function HoverSwapText({
  defaultText,
  hoverText,
  className,
}: {
  defaultText: string;
  hoverText: string;
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <span
      className={cn("grid w-fit max-w-full cursor-default", className)}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setHovered(false);
      }}
    >
      <span
        aria-hidden="true"
        className={cn(
          "col-start-1 row-start-1 transition-opacity duration-200",
          hovered ? "opacity-0" : "opacity-100",
        )}
      >
        {defaultText}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "col-start-1 row-start-1 transition-opacity duration-200",
          hovered ? "opacity-100" : "opacity-0",
        )}
      >
        {hoverText}
      </span>
      <span className="sr-only">
        {defaultText}. {hoverText}
      </span>
    </span>
  );
}
