import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, forwardRef } from "react";
import { describe, expect, it, vi } from "vitest";

import { BreadcrumbLink, Breadcrumbs } from "../breadcrumbs/breadcrumbs";
import { ButtonLink } from "../button/button-link";
import { Link } from "../link/link";
import { Navbar, NavbarBrand, NavbarContent, NavbarItem } from "../navbar/navbar";
import { PimoluProvider } from "../provider/pimolu-provider";
import { Toolbar, ToolbarLink } from "../toolbar/toolbar";
import { isRoutable, type PimoluLinkComponentProps } from "./link-component";

const RouterLink = forwardRef<HTMLAnchorElement, PimoluLinkComponentProps>(
  function RouterLink(props, ref) {
    return <a {...props} ref={ref} data-router="" />;
  }
);

describe("isRoutable", () => {
  it.each(["/", "/docs", "docs", "../docs", "?page=2", "/docs#install", "/a:b"])(
    "lets the router own %s",
    (href) => expect(isRoutable({ href })).toBe(true)
  );

  it.each([undefined, "", "#install", "https://pimolu.com", "//cdn.test/a", "mailto:a@b.test", "tel:123"])(
    "keeps %s native",
    (href) => expect(isRoutable({ href })).toBe(false)
  );

  it("keeps new tabs and downloads native", () => {
    expect(isRoutable({ href: "/a", target: "_blank" })).toBe(false);
    expect(isRoutable({ href: "/a", target: "_self" })).toBe(true);
    expect(isRoutable({ href: "/a", download: true })).toBe(false);
    expect(isRoutable({ href: "/a", download: "" })).toBe(false);
  });
});

describe("PimoluProvider linkComponent", () => {
  it("renders native anchors by default", () => {
    render(<PimoluProvider><Link href="/docs">Docs</Link></PimoluProvider>);

    expect(screen.getByRole("link")).not.toHaveAttribute("data-router");
  });

  it("routes every component that renders a navigation link", () => {
    render(
      <PimoluProvider linkComponent={RouterLink}>
        <Navbar>
          <NavbarBrand href="/">Brand</NavbarBrand>
          <NavbarContent><NavbarItem href="/item">Item</NavbarItem></NavbarContent>
        </Navbar>
        <Breadcrumbs><BreadcrumbLink href="/crumb">Crumb</BreadcrumbLink></Breadcrumbs>
        <Toolbar aria-label="Tools"><ToolbarLink href="/tool">Tool</ToolbarLink></Toolbar>
        <Link href="/link">Link</Link>
        <ButtonLink href="/button">Button</ButtonLink>
      </PimoluProvider>
    );

    for (const [name, href] of [["Brand", "/"], ["Item", "/item"], ["Crumb", "/crumb"], ["Tool", "/tool"], ["Link", "/link"], ["Button", "/button"]]) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("data-router");
      expect(link).toHaveAttribute("href", href);
    }
  });

  it("keeps external, hash and disabled links native", () => {
    render(
      <PimoluProvider linkComponent={RouterLink}>
        <Link href="/docs" external>External</Link>
        <Link href="#top">Hash</Link>
        <Link href="/docs" disabled>Disabled</Link>
      </PimoluProvider>
    );

    for (const link of screen.getAllByRole("link")) {
      expect(link).not.toHaveAttribute("data-router");
    }
  });

  it("is inherited by nested providers and can be restored to native", () => {
    render(
      <PimoluProvider linkComponent={RouterLink}>
        <PimoluProvider theme="dark"><Link href="/a">Inherited</Link></PimoluProvider>
        <PimoluProvider linkComponent="a"><Link href="/b">Native</Link></PimoluProvider>
      </PimoluProvider>
    );

    expect(screen.getByRole("link", { name: "Inherited" })).toHaveAttribute("data-router");
    expect(screen.getByRole("link", { name: "Native" })).not.toHaveAttribute("data-router");
  });

  it("forwards refs and click handlers to the router link", () => {
    const ref = createRef<HTMLAnchorElement>();
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());

    render(
      <PimoluProvider linkComponent={RouterLink}>
        <Link ref={ref} href="/docs" onClick={onClick}>Docs</Link>
      </PimoluProvider>
    );
    fireEvent.click(screen.getByRole("link"));

    expect(ref.current).toBe(screen.getByRole("link"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
