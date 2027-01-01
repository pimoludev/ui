# Pimolu UI

**A design system that keeps its promises.** One source of visual truth, themes and styles you can switch at runtime, and accessible React components — with no styling framework to learn.

[Documentation](https://pimolu.com/docs) · [Components](https://pimolu.com/components) · [Identity Kit](https://pimolu.com/identity-kit) · [Showcase](https://pimolu.com/showcase) · [Repository](https://github.com/pimoludev/ui) · MIT License

**English** · [Français](README.fr.md)

## Why Pimolu UI

Most interfaces drift. A colour is adjusted here, a radius there, and a few months later no two screens quite look like they belong to the same product. Pimolu UI treats that drift as the problem worth solving first: every visual decision lives behind a design token, so consistency becomes the default instead of a constant effort.

The second promise is freedom. Themes and visual styles are applied through data attributes, not through conditional code. Switching from a light to a dark interface, or from a sober look to an expressive one, changes nothing in the components. You design the interface once and dress it however the product needs, today and later.

The third is restraint. There is no CSS-in-JS runtime, no utility-class framework, no build magic to reason about. Styling is plain CSS built from `pimolu-*` classes and `--pimolu-*` variables. You can read it, override it and leave, which is exactly what a foundation should allow.

## What you get

| What | What it means for you |
| --- | --- |
| A single source of truth | Values are authored once as design tokens and compiled for the web and for JavaScript. A change propagates instead of being repeated. |
| Themes without rewrites | Light, dark and system modes, plus seven visual presets, are switched at runtime with an attribute. No component is touched. |
| Accessible components | Keyboard support, visible focus, busy and disabled states, screen-reader labels and reduced-motion handling are built in, not bolted on. |
| No framework to learn | Plain CSS classes and CSS variables. Predictable output, easy overrides, no lock-in. |
| Typed from end to end | Strict TypeScript across components and public APIs, so mistakes are caught before runtime. |
| Automated verification | `pnpm verify` checks the library and playground. The website has separate build, documentation and three-engine browser checks in CI. |

## Themes and presets

The design system has two complementary layers. A colour theme gives meaning to primitives and exists in a light and a dark variant. A style preset reshapes the visual character of the interface, and the two combine freely.

| Preset | Character |
| --- | --- |
| `default` | Slate neutrals with an indigo primary: the committed reference palette, with the current typography and shape |
| `monochrome` | A restrained greyscale palette |
| `cartoon` | Bold outlines and a playful feel |
| `glass` | Translucent surfaces and soft depth |
| `luxury` | Refined typography and warm neutrals |
| `neo-brutalism` | Hard borders, flat shadows and high contrast |
| `adaptive` | An alternative compatible palette, available alongside Default |

Radius (`sharp`, `medium`, `round`), density (`compact`, `comfortable`, `spacious`) and `brandColor` can be configured independently through `PimoluProvider`. Density adjusts box metrics without shrinking text or icons. A custom brand colour does not automatically recalculate the foreground or guarantee contrast: verify the resulting text, hover and focus states.

In the source workspace after beta.12, every preset keeps its standard text roles, primary accent text and functional control borders at WCAG AA contrast. Glass control borders remain translucent by design and are a documented exception; verify them against your own backdrop. Text and icons that use the primary accent read `--pimolu-primary-text` (also exposed as `--pimolu-link`), while `--pimolu-primary` remains the solid fill.

```html
<div data-pimolu-theme="dark" data-pimolu-style="glass">
  <button class="pimolu-button pimolu-button--primary pimolu-button--solid pimolu-button--md">
    Try Pimolu
  </button>
</div>
```

## Foundations

The primitive layer is authored in the Design Tokens Community Group format and lives in one place. Semantics sit on top of it: a component never refers to `indigo-600`, only to `primary`. That indirection is what lets a dark theme or a radical preset exist without duplicating a single component style.

Components consume tokens exclusively through CSS custom properties and data attributes. A provider sets `data-pimolu-theme` and `data-pimolu-style` on a container, and the CSS reacts to those attributes, keeping styling declarative and free of JavaScript side effects. The result is a system that is small to learn and hard to misuse.

## Getting started

Install the recommended release in an existing React 18 or React 19 application:

```bash
npm install @pimolu/react@latest @pimolu/web-styles@latest
# Or with pnpm
pnpm add @pimolu/react@latest @pimolu/web-styles@latest
```

The current release is **0.1.0-beta.15**. Import `@pimolu/web-styles/styles.css` once at your application entry and wrap your interface in `PimoluProvider` (see Usage below). Core, themes and design tokens are installed as dependencies; add them directly only when importing their APIs yourself. The published packages contain compiled ESM, types and CSS: no repository clone, Pimolu build step or Next.js `transpilePackages` setting is required. Tailwind CSS is optional.

`@latest` follows the recommended release channel, which currently contains a beta. For a specific version, replace `@latest` with, for example, `@0.1.0-beta.15` and add `--save-exact`. See [Quick start](https://pimolu.com/docs/quick-start#versions) for npm and pnpm examples. Keep your application's lockfile committed.

To update an existing installation to the recommended release:

```bash
npm install @pimolu/react@latest @pimolu/web-styles@latest
# Or with pnpm
pnpm add @pimolu/react@latest @pimolu/web-styles@latest
```

Update any other directly installed `@pimolu/*` packages to the same version and review the [release notes](https://pimolu.com/releases) before upgrading.

### Contributing and running the Playground

The source repository declares Node.js 20 or newer and pins pnpm in `packageManager`. Use **Node.js 24**, as CI does, for the full workspace; the website declares a minimum of Node.js 22.6. Clone the repository only to contribute or explore the local Playground:

```bash
git clone https://github.com/pimoludev/ui.git
cd ui
pnpm install
pnpm build:all
pnpm "playground dev"
```

| Command | Purpose |
| --- | --- |
| `pnpm build:all` | Generate tokens, themes, presets, visual tokens, component CSS and compiled packages |
| `pnpm build:packages` | Compile `@pimolu/core` and bundle `@pimolu/react` with declarations |
| `pnpm release:plan` | Read-only SemVer analysis from the commit range and audit state |
| `pnpm release:pack-check` | Build every publishable package and validate `npm pack --dry-run` output |
| `pnpm verify` | Full pipeline: build, typecheck, theme audit, tests, lint, playground build |
| `pnpm test:react` | Run the component tests |
| `pnpm audit:themes` | Read-only theme and preset integrity check |
| `pnpm "playground dev"` | Start the playground development server |
| `pnpm dev:website` | Rebuild workspace tokens, themes, CSS and packages, then generate documentation and start the website on port 3001 |
| `pnpm build:website` | Build all workspace assets and the production Next.js website |
| `pnpm start:website` | Serve the production website (`PORT`, default 3000) |

## Use it

On the web, import the generated stylesheet and apply a theme and a style through attributes. Custom styles are written against semantic variables such as `var(--pimolu-primary)` and `var(--pimolu-radius-md)`.

```css
/* globals.css, or your application's global stylesheet */
@import "@pimolu/web-styles/layered.css";
```

`layered.css` declares the order itself: `theme`, `base`, `pimolu.tokens`,
`pimolu.components`, `components`, `utilities`. Tokens and components live in
separate sublayers. **Import it before Tailwind**, or declare the same order
yourself before any import: a framework that has already declared its layers
fixes the order, and CSS cannot reorder it afterwards.

```css
@layer theme, base, pimolu.tokens, pimolu.components, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "@pimolu/web-styles/layered.css";
@import "tailwindcss/utilities.css" layer(utilities);
```

`classNames` adds hooks to named parts; it does not replace component classes, and with the unlayered `styles.css` entry it cannot repaint a declared rule. Use `layered.css` for utility overrides, or change the semantic variables. To ship only what you use, import `tokens.css` (every custom property) or `themes.css` (primitives and light/dark themes) and then individual component sheets such as `carousel.css`.

In React, the provider and components wrap the same foundations, so markup stays stable while the design evolves around it.

```tsx
import { Button, PimoluProvider } from "@pimolu/react";
import "@pimolu/web-styles/styles.css";

export function App() {
  return (
    <PimoluProvider theme="dark" stylePreset="luxury">
      <Button appearance="outline">Explore</Button>
    </PimoluProvider>
  );
}
```

The CSS import in the React example is an alternative to the global CSS `@import`; use one integration point. With Next.js App Router, put `@import` in `app/globals.css`, import that file from the root layout and place `PimoluProvider` in a Client Component. See the [Next.js guide](https://pimolu.com/docs/nextjs).

To navigate without reloading the page, pass your router's link to `linkComponent` in that Client Component. Internal links in `Link`, `ButtonLink`, `Navbar`, `Sidebar`, `Breadcrumbs`, `NavigationMenu`, `Toolbar`, `PageHeader` and `Footer` then use it. This option requires 0.1.0-beta.15 or later.

```tsx
"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { PimoluProvider } from "@pimolu/react";

export function Providers({ children }: { children: ReactNode }) {
  return <PimoluProvider linkComponent={Link}>{children}</PimoluProvider>;
}
```

Tokens are also available as JSON and visual token data as JavaScript. These are foundations for future React Native rendering; Pimolu does not yet provide React Native components. Native will share design data and use its own rendering rather than React DOM components.

The integration guides show how to use Pimolu UI with Next.js. Five independent integrations install the published packages and run outside this monorepo: the [Next.js starter](https://github.com/pimoludev/nextjs-starter), the [React + Vite starter](https://github.com/pimoludev/react-vite-starter), the [dashboard starter](https://github.com/pimoludev/dashboard-starter), [Project Workspace](https://saas-landing.pimolu.com/) and [Pimolu Headset](https://pimolu-headset.pimolu.com/). The [showcase](https://pimolu.com/showcase) also lists MECANES, an agency site built with Pimolu UI.

## Customization

The published beta includes an opt-in `@pimolu/web-styles/layered.css` entry and typed `classNames` part hooks across all 137 component families, including compound descendants and portalled surfaces. Public props, semantic CSS variables and named parts let you refine components without copying their implementation. The existing CSS entry and class targets remain supported.

`styles.css` is the simplest entry. To ship only what a page uses, import `@pimolu/web-styles/tokens.css` plus the per-family sheets you need, for example `@pimolu/web-styles/button.css`. Never load `styles.css` or `layered.css` together with `tokens.css` or `themes.css`.

Choose `styles.css` or `layered.css`, rather than loading both. With Tailwind v4, put Preflight in the `base` layer before `pimolu`; with the unlayered entry, load Pimolu after Preflight. Portal content may sit outside your application wrapper: use its named parts to style the actual panel. See the [customization guide](https://pimolu.com/docs/customization) and [customization contract](docs/CUSTOMIZATION.md) for tested recipes and limits.

## Native CSS motion

The published beta includes sliding indicators for Tabs and SegmentedControl, natural-height Accordion transitions, directional NavbarMenu panels and subtle form-error feedback. These use native CSS without requiring Motion. Supported components expose `animated={false}`; `prefers-reduced-motion` is respected. To disable CSS motion for a subtree, place `data-pimolu-motion="off"` on a wrapper outside `PimoluProvider` so its portal host is included. This CSS switch does not replace each overlay's presence lifecycle. See the [animation guide](https://pimolu.com/docs/animation) and [native motion notes](docs/NATIVE_MOTION.md).

## Responsive navigation

Add `collapsible` and `NavbarToggle` to put links and actions behind a menu when the navbar is narrow. The button uses a hamburger by default; `icon` and `closeIcon` accept custom icons. Set `itemsPosition` to `"center"` or `"right"` to move the navigation cluster while the brand stays at the start and the actions stay at the end; the default is `"left"`.

```tsx
import { Navbar, NavbarBrand, NavbarToggle, NavbarContent, NavbarItem } from "@pimolu/react";

<Navbar collapsible>
  <NavbarBrand href="/">Pimolu</NavbarBrand>
  <NavbarToggle />
  <NavbarContent aria-label="Main navigation">
    <NavbarItem href="/docs">Docs</NavbarItem>
  </NavbarContent>
</Navbar>
```

Navbar and Footer accept `appearance="surface"` (the existing default), `"transparent"` (no surface fill) or `"floating"` (a framed surface using preset radius and raised-shadow tokens). Use `bordered={false}` to remove the horizontal divider; the floating appearance keeps its surrounding frame. For an edge-to-edge site, place a transparent Navbar or Footer inside a full-width section and constrain only its content.

For a modal mobile menu, compose `NavbarMenu` around the content and actions. It supports all four sides, a partial or full-screen panel and optional animation. The original inline menu remains available. See the [Navbar reference](https://pimolu.com/components/navbar) for working examples and focus behavior.

## Quality, automated

Correctness should not rely on memory. `pnpm verify` builds the assets, type-checks the code, audits the theme system, runs library test suites, lints the playground and builds it. GitHub CI runs this verification plus a separate website production build, lint, documentation tests and Chromium/Firefox/WebKit suite. Build the website from the monorepo root with `pnpm build:website`, then run `pnpm start:website`.

A dedicated read-only auditor guards the theme system specifically. It confirms light and dark parity, validates every preset, checks that palettes and their styles stay consistent, verifies the generated types, and reports any place where a theme or preset must still be registered. Git hooks run a quick verification before each commit and the full pipeline before each push, so the repository stays healthy without anyone having to think about it.

## Project status

Pimolu UI is under active development and has published its latest public preview, **`0.1.0-beta.15`**. The token pipeline, two color themes, seven visual presets and 137 React component families are present, with component tests and playground pages. The React registry is the current focus; other platform registries are not implemented yet. The five library packages are available on npm at `0.1.0-beta.15`, with both `latest` and `beta` tags:

```bash
pnpm add @pimolu/react@latest @pimolu/web-styles@latest
```

Browse all five packages in the [Pimolu npm organization](https://www.npmjs.com/org/pimolu).

The [public website](https://pimolu.com) includes guides, 143 live component references, a searchable illustrated catalogue, MDX articles and releases, and a showcase of real projects. Its Next.js App Router source is in `apps/website`.

This is still a beta. APIs and visual tokens may evolve; the human visual review is validated, while complex-component assistive-technology reviews remain open. Automated browser checks do not establish complete accessibility conformance. See the [quality audit](docs/ai/QUALITY_AUDIT.md), [website accessibility audit](apps/website/ACCESSIBILITY_AUDIT.md) and [changelog](CHANGELOG.md) for coverage and limits.

## Design direction and next steps

Since **0.1.0-beta.8**, the published Default uses the **slate/indigo** palette: the earlier background, surface, primary, hover and status colours in both modes, with light secondary text darkened to `#607087` for contrast on muted surfaces. The newer DM Sans / Newsreader / IBM Plex Mono roles, radii, spacing, motion and layouts remain, and the functional `control-border` plus the soft accent roles stay available. **This is the committed Default direction**, not a placeholder: the beta.7 Ink & Signal palette was explored and is not adopted, and no eighth preset is added. When upgrading from beta.7, review colours, radii and typography in your application; the other named presets keep their own character and palette roles, with functional control borders and soft foregrounds corrected for contrast in the source workspace after beta.12.

The **Identity Kit** is now available on the website at [pimolu.com/identity-kit](https://pimolu.com/identity-kit). It starts from a preset, then adjusts the brand colour, radius and density, previews real components and exports CSS variables and JSON. It is a website tool in the source workspace: it generates an override for your application and does not add a second theming API to the published packages.

Playground Design Lab provides real marketing, validated local form and searchable dashboard compositions, with a frozen beta.6 specimen for comparison. The optional local `/design-preview` route is ignored by Git and is not required to build the website. Use `--pimolu-control-border` for essential field boundaries and `--pimolu-border` for decorative separators; `--pimolu-primary-soft` and `--pimolu-primary-soft-foreground` provide a subtle accent surface and its text colour. These roles are available in beta.8. The human visual review is validated; assistive-technology reviews remain open before a stable release.

See the [design specification](docs/ai/pimolu-design-spec-v0.1.md), [design direction](docs/ai/DESIGN_DIRECTION.md) and [platform roadmap](docs/ai/PLATFORM_ROADMAP.md). React, Next.js and Vite are the current focus; Blocks and Electron integration come next, with React Native/Expo, Angular and a standalone HTML/JavaScript layer remaining future work. Shared CSS bundles already exist; they are not a complete framework-independent interaction library.

## Contributing

The reference component to learn the conventions is `registry/react/button`. Development workflows are documented in `AGENTS.md`, with specialized agent skills under `.agents/skills`. Before proposing a change, run `pnpm verify` and keep component tests, themes, documentation and the playground aligned.

## License

Released under the MIT License. See [LICENSE](LICENSE) for details.
