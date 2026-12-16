
import {
  afterEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import App from "../../../apps/playground/src/App";
import { pages } from "../../../apps/playground/src/router";

afterEach(() => {
  window.location.hash = "";
});

/**
 * Every entry in the playground router must render a real page and be
 * highlighted in the sidebar. A route added without its page, or a page
 * missing from `pageComponents`, fails here instead of showing a blank
 * screen.
 */
describe("playground routes", () => {
  it.each(
    pages.map((page) => [page.id, page.label])
  )(
    "#/%s renders a page and marks it current",
    async (id, label) => {
      window.location.hash = `#/${id}`;

      render(<App />);

      expect(
        await screen.findByRole(
          "heading",
          { level: 1 },
          { timeout: 10000 }
        )
      ).toBeInTheDocument();

      const current = screen
        .getAllByRole("link", { current: "page" })
        .find((link) =>
          link.classList.contains("pg-sidebar__link")
        );

      expect(current).toBeDefined();
      expect(current).toHaveTextContent(label);
    },
    15000
  );

  it("says so when the hash names no page", () => {
    window.location.hash = "#/does-not-exist";

    render(<App />);

    expect(
      screen
        .getAllByRole("status")
        .find((status) =>
          status.classList.contains("pg-notice")
        )
    ).toHaveTextContent("#/does-not-exist");
  });
});
