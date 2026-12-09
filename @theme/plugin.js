// @ts-check
// XRPL content plugin: page data the custom pages and Markdoc components read
// through `usePageSharedData`.

import { createBlogPosts } from './plugins/blog-posts.js';
import { createCodeSamples } from './plugins/code-samples.js';
import { createIndexPages } from './plugins/index-pages.js';
import { extractFirstHeading } from './plugins/markdoc-text.js';
import { detectLanguageFromPathAndTitle, extractLanguagesFromAst } from './plugins/tutorial-languages.js';
import { createTutorialMetadata } from './plugins/tutorial-metadata.js';

// Tutorial pages and their translations under @l10n
const TUTORIAL_RE = /^(?:@l10n\/[^/]+\/)?docs\/tutorials\/.*\.md$/;

const tutorialKey = (path) => `xrpl:tutorial:${path}`;

/** @type {import('@redocly/framework/plugin').RedoclyPluginFactory} */
export default () => ({
  id: 'xrpl',
  framework(plugin) {
    /** Per tutorial file: its title, languages and git last-modified date. */
    const tutorialLoader = plugin.createLoader('tutorial', async (ctx) => {
      const ast = ctx.markdown.parseCached(await ctx.io.readFile(ctx.file.path));
      const title = extractFirstHeading(ast) || '';
      let languages = extractLanguagesFromAst(ast);
      if (languages.length === 0) {
        const fallback = detectLanguageFromPathAndTitle(ctx.file.path, title);
        languages = fallback ? [fallback] : [];
      }
      return { value: { title, languages, lastModified: ctx.file.lastModifiedAt } };
    });

    const blogPosts = createBlogPosts(plugin);
    const codeSamples = createCodeSamples(plugin);
    const indexPages = createIndexPages(plugin);
    const tutorialMetadata = createTutorialMetadata(plugin);

    return {
      version: '1.2.0',
      content: {
        filter: { extensions: ['.md'] },
        extractFile(file) {
          if (!TUTORIAL_RE.test(file.path)) return null;
          return {
            routes: [],
            entities: [tutorialLoader.withArgs(undefined, { key: tutorialKey(file.path) })],
          };
        },
      },
      async finalize(ctx) {
        const tutorials = ctx.files
          .filter((file) => TUTORIAL_RE.test(file.path))
          .map((file) => ({ path: file.path, key: tutorialKey(file.path), frontmatter: file.manifest }));

        const parts = [
          blogPosts(ctx),
          await codeSamples(ctx),
          await indexPages(ctx),
          await tutorialMetadata(ctx, tutorials),
        ];
        return {
          entities: parts.flatMap((part) => part.entities),
          attach: parts.flatMap((part) => part.attach),
        };
      },
    };
  },
});
