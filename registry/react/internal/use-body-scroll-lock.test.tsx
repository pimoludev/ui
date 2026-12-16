import { render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useBodyScrollLock } from "./use-body-scroll-lock";

function Lock({ active }: { active: boolean }) {
  useBodyScrollLock(active);
  return null;
}

afterEach(() => {
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
});

describe("useBodyScrollLock", () => {
  it("locks the root element and body, then restores their previous styles", () => {
    document.documentElement.style.overflow = "auto";
    document.body.style.overflow = "clip";
    document.body.style.paddingRight = "4px";

    const { rerender } = render(<Lock active />);

    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.body.style.overflow).toBe("hidden");

    rerender(<Lock active={false} />);

    expect(document.documentElement.style.overflow).toBe("auto");
    expect(document.body.style.overflow).toBe("clip");
    expect(document.body.style.paddingRight).toBe("4px");
  });

  it("keeps the lock until the last nested surface closes", () => {
    const { rerender } = render(
      <>
        <Lock active />
        <Lock active />
      </>
    );

    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <>
        <Lock active={false} />
        <Lock active />
      </>
    );

    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <>
        <Lock active={false} />
        <Lock active={false} />
      </>
    );

    expect(document.documentElement.style.overflow).toBe("");
    expect(document.body.style.overflow).toBe("");
  });
});
