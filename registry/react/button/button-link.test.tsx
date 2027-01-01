import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";

import { ButtonLink } from "./button-link";

describe("Pimolu ButtonLink", () => {
  it("renders an anchor with the Button classes and defaults", () => {
    const ref = createRef<HTMLAnchorElement>();
    render(<ButtonLink ref={ref} href="/plans">See plans</ButtonLink>);

    const link = screen.getByRole("link", { name: "See plans" });
    expect(link).toBe(ref.current);
    expect(link).toHaveAttribute("href", "/plans");
    expect(link).toHaveClass("pimolu-button", "pimolu-button--anchor", "pimolu-button--primary", "pimolu-button--solid", "pimolu-button--md");
    expect(link).not.toHaveAttribute("type");
  });

  it("applies the variant axes, width and named parts", () => {
    render(
      <ButtonLink href="/plans" variant="danger" appearance="outline" size="lg" radius="full" fullWidth className="mine" classNames={{ root: "root", label: "label" }}>
        See plans
      </ButtonLink>
    );

    expect(screen.getByRole("link")).toHaveClass("pimolu-button--danger", "pimolu-button--outline", "pimolu-button--lg", "pimolu-button--radius-full", "pimolu-button--full-width", "mine", "root");
    expect(screen.getByText("See plans")).toHaveClass("pimolu-button__label", "label");
  });

  it("names an icon-only link from its children", () => {
    render(<ButtonLink href="/cart" iconOnly startIcon={<svg data-testid="icon" />}>Cart</ButtonLink>);

    expect(screen.getByRole("link", { name: "Cart" })).toHaveClass("pimolu-button--icon-only");
    expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
  });

  it("opens external links safely", () => {
    render(<ButtonLink href="https://example.com" external>Example</ButtonLink>);

    expect(screen.getByRole("link")).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link")).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("does not navigate when disabled", () => {
    const onClick = vi.fn();
    render(<ButtonLink href="/plans" disabled onClick={onClick}>See plans</ButtonLink>);

    const link = screen.getByRole("link", { name: "See plans" });
    fireEvent.click(link);

    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    expect(onClick).not.toHaveBeenCalled();
  });
});
