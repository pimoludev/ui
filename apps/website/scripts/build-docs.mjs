import { componentFingerprint, componentStatus } from "./component-status.mjs";
import { chartReferences } from "../content/chart-references.ts";
import { formReferences } from "../content/form-references.ts";
import { blocks, blockClassification } from "../content/blocks.ts";
import { normalizeDemoAssets } from "./website-demo-assets.mjs";
import { readFile, writeFile, mkdir, readdir, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { components, guides, docNavigation } from "../content/docs.ts";
import { componentSetups } from "../content/component-setups.ts";
import { journalPosts } from "../content/journal.ts";
import { releaseNotes } from "../content/releases.ts";
import { extendedComponents } from "../content/extended-components.ts";
import { extractExample } from "./extract-example.mjs";
import { buildAdditionalExamples } from "./build-additional-examples.mjs";
import { buildSetupExamples } from "./build-setup-examples.mjs";
import { createExampleSimplifier } from "./simplify-example.mjs";
import { pimoluPresets } from "@pimolu/themes/presets";

const website = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = path.resolve(website, "../..");
const output = path.join(website, "content/generated");
const providerPath = path.join(root, "registry/react/provider/pimolu-provider.tsx");
const provider = ts.createSourceFile(providerPath, await readFile(providerPath, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
function unionValues(name) {
  const declaration = provider.statements.find((node) => ts.isTypeAliasDeclaration(node) && node.name.text === name);
  if (!declaration || !ts.isUnionTypeNode(declaration.type)) throw new Error(`Missing provider axis ${name}`);
  return declaration.type.types.map((type) => { if (!ts.isLiteralTypeNode(type) || !ts.isStringLiteral(type.literal)) throw new Error(`Non-literal axis ${name}`); return type.literal.text; });
}
const previewOptions = { presets: ["default", ...Object.keys(pimoluPresets)], radii: unionValues("PimoluRadius"), densities: unionValues("PimoluDensity") };
const registryPath = path.join(root, "registry/react/index.ts");
const registry = ts.createSourceFile(registryPath, await readFile(registryPath, "utf8"), ts.ScriptTarget.Latest, true);
const exportedFamilies = new Map();
const publicTypes = new Set();
for (const declaration of registry.statements) {
  if (!ts.isExportDeclaration(declaration) || !declaration.moduleSpecifier || !declaration.exportClause || !ts.isNamedExports(declaration.exportClause)) continue;
  const family = declaration.moduleSpecifier.text.split("/")[1];
  const names = declaration.exportClause.elements;
  names.forEach((name) => publicTypes.add((name.propertyName ?? name.name).text));
  if (declaration.isTypeOnly) continue;
  const values = names.filter((name) => !name.isTypeOnly).map((name) => name.name.text);
  exportedFamilies.set(family, [...(exportedFamilies.get(family) ?? []), ...values]);
}
const routerPath = path.join(root, "apps/playground/src/router.ts");
const router = ts.createSourceFile(routerPath, await readFile(routerPath, "utf8"), ts.ScriptTarget.Latest, true);
const inventory = await readFile(path.join(root, "docs/ai/COMPONENT_INVENTORY.md"), "utf8");
const catalog = [];
function readPages(node) {
  if (ts.isObjectLiteralExpression(node)) {
    const data = Object.fromEntries(node.properties.filter((prop) => ts.isPropertyAssignment(prop) && ts.isStringLiteral(prop.initializer)).map((prop) => [prop.name.getText(router), prop.initializer.text]));
    if (data.id && data.label && data.group && !["overview", "design-lab"].includes(data.id)) {
      const exports = [...new Set(exportedFamilies.get(data.id) ?? [])];
      if (!exports.length) throw new Error(`Playground family has no public export: ${data.id}`);
      if (data.id === "chart") {
        for (const chart of chartReferences) {
          const apiTypes = [
            ...(["BarChart", "DonutChart"].includes(chart.title) ? ["PimoluChartDatum"] : []),
            ...(["BarChart", "LineChart", "AreaChart"].includes(chart.title) ? ["PimoluChartSeries"] : []),
            `Pimolu${chart.title}Props`,
          ];
          catalog.push({ family: chart.family, title: chart.title, group: "Charts", description: chart.description,
            exports: [chart.title], source: "registry/react/chart", playgroundFamily: "chart", apiTypes,
            stylesheet: "packages/web-styles/src/chart.css", documented: true, href: `/components/${chart.family}` });
        }
        return;
      }
      const documented = components.find((component) => component.family === data.id);
      if (!documented) throw new Error(`Add an authored website guide/example for the new family ${data.id}`);
      const role = inventory.split("\n").find((line) => line.includes(`\`registry/react/${data.id}/\``))?.split("|")[3]?.trim();
      catalog.push({ family: data.id, title: data.label, group: documented?.group ?? data.group, description: documented?.description ?? role ?? `${data.label} primitives for ${data.group.toLowerCase()}.`, exports, source: `registry/react/${data.id}`, stylesheet: `packages/web-styles/src/${data.id}.css`, documented: Boolean(documented), href: `/components/${data.id}` });
    }
  }
  ts.forEachChild(node, readPages);
}
readPages(router);
// Document existing Form exports independently without inventing library families.
const formEntry = catalog.find((entry) => entry.family === "form");
formEntry.apiTypes = ["UseFormOptions", "PimoluFormRegistration", "UseFormReturn", "PimoluFormProps"];
catalog.splice(catalog.indexOf(formEntry) + 1, 0, ...formReferences.map((reference) => ({
  family: reference.family, title: reference.title, group: "Forms", description: reference.description,
  exports: [reference.title], source: "registry/react/form", playgroundFamily: "form",
  apiTypes: [`Pimolu${reference.title}Props`],
  stylesheet: reference.family === "form-submit" ? "packages/web-styles/src/button.css" : "packages/web-styles/src/form.css",
  documented: true, href: `/components/${reference.family}`,
})));
const baseline = JSON.parse(await readFile(path.join(website, "content/component-baseline.json"), "utf8"));
const statusOverrides = JSON.parse(await readFile(path.join(website, "content/component-status-overrides.json"), "utf8"));
for (const entry of catalog) entry.status = componentStatus(entry, await componentFingerprint(root, entry.source, entry.stylesheet), baseline, statusOverrides);

if (new Set(catalog.map((entry) => entry.family)).size !== catalog.length) throw new Error("Duplicate catalog family");
const sourceFiles = [];
for (const component of catalog) {
  const directory = path.join(root, component.source);
  for (const name of await readdir(directory)) {
    if (/\.(tsx?|mts)$/.test(name) && !name.includes(".test.")) sourceFiles.push(path.join(directory, name));
  }
}
const demoFiles = catalog.map((entry) => path.join(root, `apps/playground/src/pages/${entry.playgroundFamily ?? entry.family}-page.tsx`));
// The package export now points at dist, so keep the source variant maps in the
// demo program: simplify-example expands them into readable literal examples.
const variantFiles = ts.sys.readDirectory(path.join(root, "registry/react"), [".ts"], undefined, ["**/*.variants.ts"]);
const demoProgram = ts.createProgram([...demoFiles, ...variantFiles], { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.ReactJSX, strict: true });
const simplifyExample = createExampleSimplifier(demoProgram);
const demoOutput = path.join(output, "demos");
await mkdir(demoOutput, { recursive: true });
await buildAdditionalExamples({ catalog, extendedComponents, program: demoProgram, root, website, output, simplifyExample });
await buildSetupExamples(output);
const extendedSources = new Map();
for (const entry of extendedComponents) {
  const filename = path.join(root, `apps/playground/src/pages/${entry.playgroundFamily ?? entry.family}-page.tsx`);
  const source = (await readFile(path.join(website, `components/docs/examples/${entry.family}.tsx`), "utf8").catch((error) => { if (error.code !== "ENOENT") throw error; return null; })) ?? extractExample(demoProgram, filename, entry.selection, "DemoExample").replaceAll('"/product.svg"', '"/demos/product.svg"').replaceAll('"/media/', '"/demos/media/').replaceAll('"/documents/', '"/demos/documents/').replaceAll('"/avatars/', '"/demos/avatars/').replace(/"#\/([a-z-]+)"/g, '"/components/$1"').replaceAll('"/components/overview"', '"/docs"');
  const readableSource = simplifyExample(normalizeDemoAssets(source));
  extendedSources.set(entry.family, readableSource);
  await writeFile(path.join(demoOutput, `${entry.family}.tsx`), readableSource);
}
const loaders = extendedComponents.map(({ family }) => `  "${family}": dynamic(() => import("./demos/${family}").then((module) => readyExample(module.DemoExample))),`).join("\n");
await writeFile(path.join(output, "example-loaders.tsx"), `"use client";\nimport dynamic from "next/dynamic";\nimport { readyExample } from "../../components/docs/example-ready";\nexport const extendedExamples = {\n${loaders}\n};\n`);
// Only local demo assets already present in the repository are copied.
for (const asset of ["product.svg", "avatars", "documents", "media"]) await cp(path.join(root, "apps/playground/public", asset), path.join(website, "public/demos", asset), { recursive: true });
const config = ts.readConfigFile(path.join(website, "tsconfig.json"), ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, "\n"));
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, website);
const program = ts.createProgram(sourceFiles, parsed.options);
const checker = program.getTypeChecker();
const nativeProps = new Set(["children", "className", "style", "disabled", "required", "name", "type", "value", "defaultValue", "onChange", "onClick", "aria-label"]);
const api = {};
const catalogApi = {};
const partsByFamily = {};
const examples = {};
const index = [];
const descriptions = {
  autoComplete: "Native browser hint: off requests no saved suggestions; email, name and current-password identify field purpose. Browsers and password managers may override this hint.",
  variant: "Variant exposed by this component.", appearance: "Visual treatment of the control or surface.",
  size: "Component size.", radius: "Corner-radius treatment.",
  loading: "Show the busy state and prevent activation.", fullWidth: "Use the available width of the parent.",
  startIcon: "Decorative content before the label or input.", endIcon: "Decorative content after the label or input.",
  iconOnly: "Render an icon-only action. Provide an accessible name with aria-label.",
  helperText: "Supporting text below the field.", errorMessage: "Error feedback replacing helper text and marking the field invalid.",
  invalid: "Explicit invalid state.", as: "Underlying element or component.",
  label: "Visible label associated with the control.",
};

function literal(node) {
  return node && (ts.isStringLiteral(node) || ts.isNumericLiteral(node) || ts.isArrayLiteralExpression(node) || node.kind === ts.SyntaxKind.TrueKeyword || node.kind === ts.SyntaxKind.FalseKeyword || node.kind === ts.SyntaxKind.NullKeyword);
}

for (const component of catalog) {
  const prefix = path.join(root, component.source).replaceAll("\\", "/") + "/";
  const files = program.getSourceFiles().filter((file) => file.fileName.replaceAll("\\", "/").startsWith(prefix));
  const defaults = new Map();
  const ambiguous = new Set();
  function collect(node) {
    if (ts.isBindingElement(node) && literal(node.initializer)) {
      const name = (node.propertyName ?? node.name).getText();
      const value = node.initializer.getText();
      if (defaults.has(name) && defaults.get(name) !== value) ambiguous.add(name);
      else defaults.set(name, value);
    }
    if (ts.isPropertyAssignment(node) && node.name.getText() === "defaultVariants" && ts.isObjectLiteralExpression(node.initializer)) {
      for (const prop of node.initializer.properties) {
        if (ts.isPropertyAssignment(prop) && literal(prop.initializer)) defaults.set(prop.name.getText(), prop.initializer.getText());
      }
    }
    ts.forEachChild(node, collect);
  }
  files.forEach((file) => collect(file));
  const groups = [];
  for (const file of files) {
    for (const declaration of file.statements) {
      if ((!ts.isInterfaceDeclaration(declaration) && !ts.isTypeAliasDeclaration(declaration)) || !publicTypes.has(declaration.name.text) || (component.apiTypes && !component.apiTypes.includes(declaration.name.text)) || !declaration.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
      const type = checker.getTypeAtLocation(declaration);
      const rows = [];
      for (const property of type.getProperties()) {
        const name = property.getName();
        const local = property.declarations?.some((node) => node.getSourceFile().fileName.replaceAll("\\", "/").startsWith(path.join(root, "registry/react").replaceAll("\\", "/") + "/"));
        const documentAutocomplete = name === "autoComplete" && ["input", "form", "password-input", "search-input", "input-group"].includes(component.family);
        if (!local && !nativeProps.has(name) && !documentAutocomplete) continue;
        let description = ts.displayPartsToString(property.getDocumentationComment(checker)).replace(/\s+/g, " ").trim();
        const declaredDefault = description.match(/Defaults? to (.+?)\.(?:\s|$)/i)?.[1];
        const valueType = checker.getTypeOfSymbolAtLocation(property, declaration);
        if (name === "classNames") {
          const parts = checker.getNonNullableType(valueType).getProperties().map((part) => part.getName()).sort();
          if (parts.length) {
            description = `${description} Named parts are listed in the Class names table.`.trim();
            partsByFamily[component.family] = [...new Set([...(partsByFamily[component.family] ?? []), ...parts])].sort();
          }
        }
        rows.push({
          name,
          type: checker.typeToString(valueType, declaration, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope),
          required: !(property.flags & ts.SymbolFlags.Optional),
          description: description || descriptions[name] || (local ? "Public Pimolu prop; see the source declaration for details." : "Standard React/HTML attribute."),
          ...(declaredDefault || (!ambiguous.has(name) && defaults.has(name)) ? { default: declaredDefault ?? defaults.get(name) } : {}),
        });
      }
      if (rows.length) groups.push({ name: declaration.name.text, source: path.relative(root, file.fileName).replaceAll(path.sep, "/"), rows });
    }
  }
  catalogApi[component.family] = groups;
  if (!component.documented) continue;
  if (!groups.length) throw new Error(`No public API found for ${component.family}`);
  api[component.family] = groups;

  if (extendedSources.has(component.family)) { examples[component.family] = extendedSources.get(component.family); continue; }
  const exampleName = components.find((entry) => entry.family === component.family).example;
  const examplePath = path.join(website, `components/docs/examples/${component.family}.tsx`);
  const exampleSource = ts.createSourceFile(examplePath, await readFile(examplePath, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const fn = exampleSource.statements.find((node) => ts.isFunctionDeclaration(node) && node.name?.text === exampleName);
  if (!fn) throw new Error(`Missing example ${exampleName}`);
  const identifiers = new Set();
  function visit(node) { if (ts.isIdentifier(node)) identifiers.add(node.text); ts.forEachChild(node, visit); }
  visit(fn);
  const imports = [];
  for (const statement of exampleSource.statements) {
    if (!ts.isImportDeclaration(statement) || !statement.importClause?.namedBindings || !ts.isNamedImports(statement.importClause.namedBindings)) continue;
    const names = statement.importClause.namedBindings.elements.filter((item) => identifiers.has(item.name.text)).map((item) => item.getText());
    if (names.length) imports.push(`import { ${names.join(", ")} } from ${statement.moduleSpecifier.getText()};`);
  }
  examples[component.family] = simplifyExample(`"use client";\n\n${imports.join("\n")}\n\n${fn.getText(exampleSource)}\n`);
}

for (const component of catalog) {
  try { await readFile(path.join(root, component.stylesheet), "utf8"); }
  catch (error) { if (error.code === "ENOENT") component.stylesheet = null; else throw error; }
  const files = await readdir(path.join(root, component.source));
  component.tests = files.filter((name) => name.includes(".test.")).map((name) => `${component.source}/${name}`);
  if (component.family.endsWith("-carousel")) {
    const sharedTest = "registry/react/internal/carousel/carousel-families.test.tsx";
    if (!component.tests.includes(sharedTest) && existsSync(path.join(root, sharedTest))) {
      component.tests.push(sharedTest);
    }
  }
}

for (const entry of docNavigation) {
  const component = components.find((item) => `components/${item.family}` === entry.slug);
  const guide = guides.find((item) => item.slug === entry.slug);
  const setup = component && componentSetups[component.family];
  index.push({
    ...entry, href: entry.slug.startsWith("components/") ? `/${entry.slug}` : entry.slug ? `/docs/${entry.slug}` : "/docs",
    keywords: component
      ? [...component.usage, ...component.accessibility, ...(setup ? [setup.title, ...setup.paragraphs, ...setup.examples.flatMap((example) => [example.title ?? "", ...(example.paragraphs ?? [])]), ...(setup.notes ?? [])] : []), ...api[component.family].flatMap((group) => group.rows.map((row) => `${row.name} ${row.description}`))]
      : guide.sections.flatMap((section) => [section.title, ...section.paragraphs, ...(section.links?.flatMap((link) => [link.label, link.description ?? ""]) ?? [])]),
  });
}

for (const post of journalPosts) index.push({ slug: `blog/${post.slug}`, href: `/blog/${post.slug}`, title: post.title, description: post.description, group: "Journal", keywords: [post.category, ...post.sections.flatMap((section) => [section.title, ...section.paragraphs])] });
for (const release of releaseNotes) index.push({ slug: `releases/${release.slug}`, href: `/releases/${release.slug}`, title: `${release.title} release notes`, description: release.summary, group: "Releases", keywords: release.sections.flatMap((section) => [section.title, ...section.items]) });

for (const entry of catalog.filter((entry) => !entry.documented)) {
  index.push({ slug: `catalog/${entry.family}`, href: entry.href, title: entry.title, description: entry.description, group: "Source references", keywords: [...entry.exports, ...catalogApi[entry.family].flatMap((group) => group.rows.map((row) => row.name))] });
}

index.push({ slug: "site/blocks", href: "/blocks", title: "Free Pimolu Blocks", description: "Real React compositions with interactive previews and copyable source.", group: "Blocks", keywords: ["blocks", "compositions", "free"] });
index.push({ slug: "site/identity-kit", href: "/identity-kit", title: "Identity Kit", description: "Preview a Pimolu preset with a brand colour, radius and density, then export CSS variables or JSON.", group: "Identity", keywords: ["identity", "brand colour", "brand color", "preset", "radius", "density", "export", "css variables", "json", "theme builder"] });
for (const block of blocks) {
  const labels = blockClassification(block);
  index.push({ slug: `blocks/${block.slug}`, href: `/blocks/${block.slug}`, title: block.title, description: block.description, group: "Blocks", keywords: [labels.category.label, labels.subcategory.label, ...block.components] });
}

// Named parts and consumed custom properties are derived from the public types
// and the shared stylesheet, so a new part or token shows up without a second
// hand-maintained list. Relative @imports are followed: a family that shares
// carousel-base.css must document the variables it actually consumes.
const variablePattern = /var\(\s*(--pimolu-[a-z0-9-]+)/g;

async function readStylesheetWithImports(file, seen = new Set()) {
  if (seen.has(file)) return "";
  seen.add(file);
  let css = "";
  try { css = await readFile(path.join(root, file), "utf8"); } catch { return ""; }
  const directory = path.posix.dirname(file.replaceAll("\\", "/"));
  const imports = [...css.matchAll(/@import\s+["']\.\/([^"']+)["']/g)].map((match) => path.posix.join(directory, match[1]));
  const nested = await Promise.all(imports.map((item) => readStylesheetWithImports(item, seen)));
  return [css, ...nested].join("\n");
}

for (const entry of catalog) {
  entry.parts = partsByFamily[entry.family] ?? [];
  entry.cssVariables = [];
  if (!entry.stylesheet) continue;
  const css = await readStylesheetWithImports(entry.stylesheet);
  // Two base-sheet variables only apply to their own family even though the
  // shared file declares them for every carousel.
  const familyOnly = {
    "--pimolu-peek-slide-width": "peek-carousel",
    "--pimolu-carousel-thumbnail-aspect-ratio": "thumbnail-carousel",
  };
  entry.cssVariables = [...new Set([...css.matchAll(variablePattern)].map((match) => match[1]))]
    .filter((name) => !familyOnly[name] || familyOnly[name] === entry.family)
    .sort();
}

await mkdir(output, { recursive: true });
for (const [filename, content] of Object.entries({ "api.json": api, "catalog-api.json": catalogApi, "catalog.json": catalog, "preview-options.json": previewOptions, "navigation.json": docNavigation, "examples.json": examples, "search.json": index, "layout-styles.json": (await readFile(path.join(website, "components/docs/demo-compositions.css"), "utf8")).replaceAll(":is(.docs-preview, .demo-composition) ", "") })) {
  const target = path.join(output, filename);
  const data = JSON.stringify(content, null, 2) + "\n";
  let previous;
  try { previous = await readFile(target, "utf8"); } catch { /* First generation. */ }
  if (previous !== data) await writeFile(target, data);
}
console.log(`Docs generated: ${catalog.length} catalog references, ${Object.keys(examples).length} live examples, ${index.length} searchable references.`);
