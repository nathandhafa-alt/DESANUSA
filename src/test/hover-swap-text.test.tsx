import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HoverSwapText } from "@/components/common/HoverSwapText";

function dispatchPointerEvent(target: Element, type: string, pointerType: string) {
  const event = new Event(type, { bubbles: true });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  target.dispatchEvent(event);
}

describe("HoverSwapText", () => {
  it("shows the translation on mouse hover and restores the original on leave", () => {
    const defaultText = "ꦢꦺꦱ ꦕꦼꦂꦢꦱ꧀";
    const hoverText = "Desa Cerdas — Smart Village";
    const { container } = render(<HoverSwapText defaultText={defaultText} hoverText={hoverText} />);

    const hoverTarget = container.firstElementChild!;
    const defaultLabel = screen.getByText(defaultText);
    const translatedLabel = screen.getByText(hoverText);

    expect(defaultLabel).toHaveClass("opacity-100");
    expect(translatedLabel).toHaveClass("opacity-0");

    act(() => dispatchPointerEvent(hoverTarget, "pointerover", "mouse"));
    expect(defaultLabel).toHaveClass("opacity-0");
    expect(translatedLabel).toHaveClass("opacity-100");

    act(() => dispatchPointerEvent(hoverTarget, "pointerout", "mouse"));
    expect(defaultLabel).toHaveClass("opacity-100");
    expect(translatedLabel).toHaveClass("opacity-0");
  });
});
