import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { journalPosts, readingMinutes } from "../content/journal.ts";
import { blocks } from "../content/blocks.ts";
import { releaseNotes } from "../content/releases.ts";
import { guides } from "../content/docs.ts";
import { documentationMap, escapeXML, journalFeed } from "../lib/text-resources.ts";
import { paletteFor, paletteTokens } from "../lib/palettes.ts";
import { presetNames } from "../lib/preferences.ts";
import { lastModifiedFor } from "../lib/site.ts";

test("journal articles and releases have unique routes, section anchors and honest distribution status", () => {
  assert.ok(journalPosts.length > 0);
  assert.equal(new Set(journalPosts.map((post) => post.slug)).size, journalPosts.length);
  for (const post of journalPosts) {
    assert.match(post.slug, /^[a-z0-9-]+$/);
    assert.ok(Number.isFinite(Date.parse(post.date)));
    assert.ok(readingMinutes(post) >= 1);
    assert.equal(new Set(post.sections.map((section) => section.id)).size, post.sections.length);
    assert.ok(post.sections.length > 0);
    assert.ok(post.sections.every((section) => section.paragraphs.length > 0));
  }
  assert.deepEqual(releaseNotes.map((entry) => entry.slug), ["0.1.0-beta.15", "0.1.0-beta.14", "0.1.0-beta.13", "0.1.0-beta.12", "0.1.0-beta.11", "0.1.0-beta.10", "0.1.0-beta.9", "0.1.0-beta.8", "0.1.0-beta.7", "0.1.0-beta.6", "0.1.0-beta.5", "0.1.0-beta.4", "0.1.0-beta.3.1", "0.1.0-beta.3", "0.1.0-beta.2", "0.1.0-beta.1", "unreleased"]);
  const current = releaseNotes[0];
  assert.equal(current.tag, "v0.1.0-beta.15");
  assert.equal(current.status, "Preview");
  assert.ok(current.sections.some((section) => section.items.some((item) => item.includes("published on npm"))));
  assert.equal(releaseNotes[1].tag, "v0.1.0-beta.14");
  assert.equal(releaseNotes[2].tag, "v0.1.0-beta.13");
  assert.equal(releaseNotes[3].tag, "v0.1.0-beta.12");
  assert.equal(releaseNotes[4].tag, "v0.1.0-beta.11");
  assert.equal(releaseNotes[5].tag, "v0.1.0-beta.10");
  assert.equal(releaseNotes[6].tag, "v0.1.0-beta.9");
  assert.equal(releaseNotes[7].tag, "v0.1.0-beta.8");
  assert.equal(releaseNotes[8].tag, "v0.1.0-beta.7");
  assert.equal(releaseNotes[9].tag, "v0.1.0-beta.6");
  assert.equal(releaseNotes[10].tag, "v0.1.0-beta.5");
  assert.equal(releaseNotes[11].tag, "v0.1.0-beta.4");
  assert.equal(releaseNotes[12].tag, "v0.1.0-beta.3.1");
  assert.ok(releaseNotes.at(-1).sections.some((section) => section.items.some((item) => item.includes("0.1.0-beta.15"))));
  assert.ok(guides.find((guide) => guide.slug === "agents").sections.some((section) => section.paragraphs.some((text) => text.includes("no distributed Pimolu MCP server"))));
});

test("sitemap freshness follows authored release and article dates", () => {
  const release = releaseNotes[0];
  assert.equal(
    lastModifiedFor(`/releases/${release.slug}`).toISOString().slice(0, 10),
    release.date,
  );
  const post = journalPosts[0];
  assert.equal(
    lastModifiedFor(`/blog/${post.slug}`).toISOString().slice(0, 10),
    post.date,
  );
  const fallback = lastModifiedFor("/components/button");
  assert.ok(fallback instanceof Date);
  assert.equal(
    fallback.toISOString().slice(0, 10),
    new Date(release.date).toISOString().slice(0, 10),
  );
  assert.equal(
    lastModifiedFor("/releases/not-a-release").toISOString().slice(0, 10),
    new Date(release.date).toISOString().slice(0, 10),
  );
});

test("RSS and llms.txt cover real content and escape XML metacharacters", async () => {
  const catalog = JSON.parse(await readFile(new URL("../content/generated/catalog.json", import.meta.url), "utf8"));
  const feed = journalFeed();
  assert.equal((feed.match(/<item>/g) ?? []).length, journalPosts.length);
  assert.equal(escapeXML(`<&>"'`), "&lt;&amp;&gt;&quot;&apos;");
  const map = documentationMap(guides, catalog);
  for (const post of journalPosts) {
    assert.ok(feed.includes(`/blog/${post.slug}</link>`));
    assert.ok(map.includes(`/blog/${post.slug}`));
  }
  for (const entry of catalog) assert.ok(map.includes(entry.href));
  for (const block of blocks) assert.ok(map.includes(`/blocks/${block.slug}`));
  for (const guide of guides) assert.ok(map.includes(`/docs${guide.slug ? `/${guide.slug}` : ""}`));
  assert.match(map, /0\.1\.0-beta\.15/);
  assert.ok(map.includes("/identity-kit"));
  assert.ok(map.includes("/releases/0.1.0-beta.15"));
  assert.match(map, /published on npm/);
  assert.ok(!map.includes("npx @pimolu"));
});

test("palette exploration uses complete generated colors for every preset and mode", () => {
  assert.equal(presetNames.length, 7);
  for (const preset of presetNames) for (const mode of ["light", "dark"]) {
    const palette = paletteFor(preset, mode);
    for (const token of paletteTokens) assert.ok(typeof palette[token] === "string" && palette[token].length, `${preset}/${mode}/${token}`);
  }
  assert.notEqual(paletteFor("default", "light").background, paletteFor("default", "dark").background);
  assert.equal(paletteFor("adaptive", "light").success, paletteFor("default", "light").success);
  assert.ok(paletteFor("adaptive", "dark")["primary-foreground"]);
});
