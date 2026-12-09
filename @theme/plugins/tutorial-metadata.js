// @ts-check
// Tutorial metadata with last-modified dates (git, the same as "Last updated"), read on
// the tutorials landing page as `usePageSharedData('tutorial-metadata')`.
// Only tutorials that appear in the sidebar navigation (sidebars.yaml) are included.
// The same data is written to @theme/data/tutorials-metadata.json for the landing
// tag's renderForLlms, which runs at build time without access to shared data.

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { attachTo } from './blog-posts.js';

const SHARED_DATA_KEY = 'tutorial-metadata';
const LANDING_PAGE = 'docs/tutorials/index.md';
const ROUTES = ['/docs/tutorials', '/ja/docs/tutorials', '/es-es/docs/tutorials'];
const SNAPSHOT_PATH = '@theme/data/tutorials-metadata.json';

/**
 * @typedef {object} Tutorial
 * @property {string} path URL path, such as /docs/tutorials/payments/send-xrp/
 * @property {string} title
 * @property {string} description From the page's seo.description frontmatter
 * @property {string} lastModified ISO date of the last git commit to the page
 * @property {string} category Id of the sidebar group the page sits in
 * @property {string[]} labels Topic labels from the page's frontmatter, matched by the landing page's search
 * @property {string[]} languages Language keys the page has code for, see tutorial-languages.js
 */

/**
 * @typedef {object} TutorialFile A tutorial listed in the sidebar
 * @property {string} path Content-relative path of the file
 * @property {string} slug Route slug of the page
 * @property {string} key Key of the page's per-file entity, see tutorialLoader in plugin.js
 * @property {string} category
 * @property {string} description
 * @property {string[]} labels
 */

/**
 * @typedef {object} TranslatedFile A locale's own copy of a tutorial
 * @property {string} locale
 * @property {string} slug Route slug of the English page, the key the landing page looks up
 * @property {string} key Key of the translated file's per-file entity
 * @property {string} description
 */

/** @param {import('@redocly/framework/plugin').ContentPluginBuilder} plugin */
export function createTutorialMetadata(plugin) {
  const tutorialMetadataLoader = plugin.createLoader('tutorial-metadata', async (ctx) => {
    const { tutorials: files, categories, locales, translated } = ctx.args;
    /** @type {Tutorial[]} */
    const tutorials = [];

    for (const { slug, key, category, description, labels } of files) {
      const { title, languages, lastModified } = await ctx.entities.load(key);
      if (!lastModified || !title) continue;
      tutorials.push({
        path: toUrlPath(slug),
        title,
        description,
        lastModified,
        category,
        labels,
        languages,
      });
    }

    // Newest first, for the landing page's What's New row
    tutorials.sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime());

    // Translated title and description per locale, keyed by the English URL path
    /** @type {Record<string, Record<string, {title: string, description: string}>>} */
    const translations = Object.fromEntries(locales.map((locale) => [locale, {}]));
    for (const { locale, slug, key, description } of translated) {
      const { title } = await ctx.entities.load(key);
      if (!title) continue;
      translations[locale][toUrlPath(slug)] = { title, description };
    }

    const value = { tutorials, categories, translations };
    await writeSnapshot(ctx, SNAPSHOT_PATH, value);
    return { value };
  });

  /**
   * `tutorials`: every tutorial file, translations included, with the key of its
   * per-file entity. Only files listed in the sidebar become tutorials; a locale's
   * file for one of them becomes a translation.
   */
  return async function tutorialMetadata(ctx, tutorials) {
    const { pageCategory, categories } = extractSidebarData(await ctx.io.readFile('sidebars.yaml'));
    const { localeContext } = ctx;

    /** @type {TutorialFile[]} */
    const listed = [];
    /** @type {Map<string, TutorialFile>} */
    const byPath = new Map();
    for (const { path, key, frontmatter } of tutorials) {
      if (localeContext.isL10nPath(path) || !pageCategory.has(path)) continue;
      const slug = ctx.routes.byFilePath(path)?.slug ?? defaultSlug(path);
      const tutorial = {
        path,
        slug,
        key,
        category: pageCategory.get(path),
        description: frontmatter?.seo?.description || '',
        labels: Array.isArray(frontmatter?.labels) ? frontmatter.labels.map(String) : [],
      };
      listed.push(tutorial);
      byPath.set(path, tutorial);
    }

    // A locale with no file of its own serves the English page at its own URL,
    // so only a file under @l10n counts as a translation.
    /** @type {TranslatedFile[]} */
    const translated = [];
    for (const { path, key, frontmatter } of tutorials) {
      if (!localeContext.isL10nPath(path)) continue;
      const { locale, canonicalPath } = localeContext.splitLocaleFromPath(path);
      const tutorial = byPath.get(canonicalPath);
      if (!tutorial) continue;
      translated.push({ locale, slug: tutorial.slug, key, description: frontmatter?.seo?.description || '' });
    }

    const ref = tutorialMetadataLoader.withArgs(
      { tutorials: listed, categories, locales: localeContext.locales, translated },
      { key: 'xrpl:tutorial-metadata' },
    );
    return { entities: [ref], attach: attachTo(ctx, ROUTES, SHARED_DATA_KEY, ref) };
  };
}

/** Route slug to the URL path used in links and sections.config.ts: always with a trailing slash */
function toUrlPath(slug) {
  return slug.endsWith('/') ? slug : `${slug}/`;
}

/** The slug a content path gets when its frontmatter does not override it */
function defaultSlug(path) {
  return '/' + path.replace(/\/index\.md$/, '').replace(/\.md$/, '');
}

/**
 * Write the data to a JSON file for the tutorials landing tag's renderForLlms,
 * which runs at build time without access to shared data. Skips the write when
 * nothing changed so the dev server's file watcher is not retriggered.
 * @param {import('@redocly/framework/plugin').EntityLoaderContext} ctx
 * @param {string} filePath
 * @param {unknown} data
 */
async function writeSnapshot(ctx, filePath, data) {
  const next = JSON.stringify(data, null, 2) + '\n';
  // The plugin file API is read-only, so the snapshot is written with node:fs.
  const absolutePath = join(ctx.contentDir, filePath);
  const current = await readFile(absolutePath, 'utf8').catch(() => null);
  if (current !== next) {
    await writeFile(absolutePath, next);
  }
}

/**
 * Extract tutorial page paths and categories from sidebars.yaml.
 *
 * Returns:
 * - pageCategory: Map of relativePath to category id (slug)
 * - categories: Array of { id, title } in sidebar display order
 *
 * Top-level groups under the tutorials section become categories.
 * Pages not inside a group (e.g. public-servers.md) are skipped.
 */
export function extractSidebarData(content) {
  /** @type {Map<string, string>} */
  const pageCategory = new Map();
  /** @type {Array<{id: string, title: string}>} */
  const categories = [];

  try {
    const lines = content.split('\n');

    let inTutorials = false;
    let entryIndent = -1;       // indent of the tutorials entry itself
    let topItemIndent = -1;     // indent of direct children (groups/pages)
    let currentCategory = null; // current top-level group { id, title }

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const indent = line.search(/\S/);

      // Detect the tutorials section
      if (trimmed.includes(`page: ${LANDING_PAGE}`)) {
        inTutorials = true;
        entryIndent = indent;
        continue;
      }

      if (!inTutorials) continue;

      // Exit tutorials when we reach a sibling entry at the same indent
      if (indent <= entryIndent && trimmed.startsWith('- ')) {
        break;
      }

      // Detect the indent of top-level items (first `- ` under tutorials items)
      if (topItemIndent === -1 && trimmed.startsWith('- ')) {
        topItemIndent = indent;
      }

      // Top-level group - start a new category
      if (indent === topItemIndent && trimmed.startsWith('- group:')) {
        const title = trimmed.replace('- group:', '').trim();
        const id = title.toLowerCase().replace(/\s+/g, '-');
        currentCategory = { id, title };
        categories.push(currentCategory);
        continue;
      }

      // Top-level page (no group, e.g. public-servers.md) - reset current category
      if (indent === topItemIndent && trimmed.startsWith('- page:')) {
        currentCategory = null;
        continue;
      }

      // Nested page under a group - assign to current category
      if (currentCategory) {
        const pageMatch = trimmed.match(/^- page:\s+(docs\/tutorials\/\S+\.md)/);
        if (pageMatch) {
          pageCategory.set(pageMatch[1], currentCategory.id);
        }
      }
    }
  } catch (err) {
    console.log('[tutorial-metadata] Warning: Could not read sidebars.yaml:', String(err));
  }

  return { pageCategory, categories };
}
