# Quality audit in progress

This is an evidence log for stabilising the existing Playground and React
components before adding more families. The human visual review is validated
with no visual issue reported; the assistive-technology review remains in
progress.

## Playground and visual coverage

- The router currently has **139 pages** (137 component families plus Overview
  and Design Lab). The generated CSS and presets expose
  **seven** styles: default, adaptive, cartoon, glass, luxury, monochrome and
  neo-brutalism.
- A Chromium smoke scan mounted the **113 routes present at the time** and
  performed **2,147 layout checks**: every style in light/dark at 1440 px, plus
  default forced colors, reduced motion and RTL at 1440 px, and default
  light/dark at 390 px. It found no page load error, runtime exception or
  page-level horizontal overflow. The 18 documentation, action and marketing
  components added afterwards still need the same Playground scan; the website
  preset matrix below now includes all 143 references. This scan did **not**
  judge contrast, spacing, motion, keyboard behavior or individual component
  overflow.
- `e2e/preset-parity.spec.ts` mounts all 143 component references in seven
  presets × light/dark at 1440 px and 390 px in Chromium, and
  `pnpm --dir apps/website audit:presets` records the complete matrix on demand.
  The latest complete run inspected **4,004 observations** (143 references ×
  7 presets × light/dark × 1440/390) with **0 failures and 0 page errors**. It
  checks page-level overflow, hydration errors and runtime exceptions only;
  per-component overflow, contrast, spacing, motion and keyboard behavior
  remain manual.
- The human visual review of the 139 Playground pages across seven presets and
  both modes is validated with no visual issue reported. The DashboardLayout
  collapsed sidebar was inspected at desktop and mobile widths and a contact
  sheet covers its seven presets in light/dark; the rail keeps navigable
  shortcuts visible at desktop width and mobile uses an opening bar. The
  automated matrix below complements that review.
- The Playground loads its pages lazily. The largest minified JavaScript chunk
  is **777.7 kB (215.4 kB gzip, 171.7 kB brotli)**; the largest lazy page chunk
  is 28.1 kB. It contains React DOM, PimoluProvider and class tokens from the
  full component catalog, so reducing it requires per-family entry points or
  manual chunks rather than a local import change. Vite warns above 500 kB.

## Browser media and generated output

- VideoPlayer uses an original 4.1-second WebM and captions. The video is
  silent. Playback, seekable duration and the timeline were exercised in
  Chromium. AudioPlayer uses three original local narrated WAV samples;
  playback and duration were checked. Both players now synchronise duration
  when metadata is already cached before React receives its event.
- PDFViewer uses a real two-page local PDF; Chromium displayed page 2 via the
  viewer and both pages from the PDF itself.
- ImageCropper produced a PNG Blob from its crop button. The Playground's
  initial crop readout was aligned with the component's `defaultCrop`.
- QRCode was exercised in Chromium; changing the input changed the rendered
  SVG path.
- `e2e/media.spec.ts` now makes these four checks repeatable. The full run
  passed **19 tests** in Chromium, Firefox and WebKit, with **2 WebKit skips**
  because WebKit does not decode the WebM tour. It covers VideoPlayer playback,
  duration and captions; AudioPlayer load, playback and timeline; the PDF
  page-2 embed and the two-page local file; the ImageCropper bitmap result; and
  the QRCode SVG redraw. It does not replace real iPhone/Safari hardware
  validation.

## Complex-component accessibility review

The seven components have unit tests and CSS sections for visible focus,
forced colors and reduced motion. `apps/website/e2e/accessibility.spec.ts`
also exercises their keyboard, RTL and focus paths in Chromium, Firefox and
WebKit: **30 tests passed**. `pnpm --dir apps/website audit:a11y` inspected
143 references in Default light with **0 unnamed controls, duplicate IDs or
missing ARIA references**. These are automated structural checks, not a
screen-reader review; the table below keeps the remaining assistive-technology
and contrast judgment.

| Component | Evidence checked | Remaining focused review |
| --- | --- | --- |
| DataGrid | Sort, filter, selection, grouping, resize and visibility tests; named resize separator with value and keyboard handler. | Screen-reader table navigation, large-data focus behavior, RTL resizing and contrast across presets. |
| Scheduler | Named grid, cells, event buttons and navigation tests. | Full keyboard traversal of dense time slots and events, overlapping event reading order, RTL and localized announcements. |
| Gantt | Semantic table rows, named task actions and navigation/zoom tests. | Screen-reader timeline comprehension and keyboard navigation through many bars. |
| Kanban | Keyboard/menu card moves, announcements and drag tests. | RTL horizontal move direction, focus after drag and high-density board navigation. |
| Tour | Dialog semantics, focus trap, Escape and focus-return tests. | Real-browser focus loop, spotlight contrast and RTL arrow direction. |
| Menubar | Roving focus, portal focus return, disabled-item skip and Escape tests. RTL horizontal trigger navigation is now covered. | Browser keyboard pass and contrast in every preset. |
| FileManager | List/grid modes, selection, file actions and keyboard handlers tested. The visual tile view now exposes listbox/options, matching its sequential keyboard model rather than claiming a single-row ARIA grid. | Screen-reader check of tile selection and navigation at narrow widths. |

## Next work, in order

1. Keep the validated visual review current as pages change, adding targeted
   RTL, forced-colors and reduced-motion interaction checks.
2. Complete the seven focused assistive-technology and contrast reviews above;
   automated keyboard, RTL and focus coverage is in place.
3. Keep the media/canvas suite green and validate the same paths on real
   iPhone/Safari hardware.
4. Reduce the shared Playground chunk with per-family entry points or manual
   chunks; the current module composition is measured above.
5. Keep the DataTable/DataGrid and AppShell/DashboardLayout use cases distinct
   as documented in `DEVELOPMENT_GUIDE.md`.
6. Only then assess new families such as RichTextEditor, MarkdownEditor, CodeEditor
   and DiffViewer. Chart interactions and DataGrid virtualization, pinning and
   reordering need separate API and accessibility designs.
