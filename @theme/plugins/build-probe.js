// @ts-check
// Temporary build-order probe for a preview build. Don't merge.

import { mkdir, writeFile } from 'fs/promises';
import { dirname, resolve } from 'path';

const SHARED_DATA_KEY = 'build-probe';
const PAGE = 'resources/build-probe.md';
const GENERATED_FILE = '@theme/data/build-probe.generated.json';

export function buildProbe() {
  /** @type {import('@redocly/realm/dist/server/types').ExternalPlugin} */
  const instance = {
    id: 'build-probe',
    processContent: async (actions, { logger }) => {
      logger.info(`[build-probe] processContent ${new Date().toISOString()}`);
    },
    afterRoutesCreated: async (actions, { logger }) => {
      const stamp = new Date().toISOString();
      logger.info(`[build-probe] afterRoutesCreated ${stamp}`);

      const filePath = resolve(actions.contentDir, GENERATED_FILE);
      await mkdir(dirname(filePath), { recursive: true });
      await writeFile(filePath, JSON.stringify({ stamp }) + '\n', 'utf8');

      const dataId = await actions.createSharedData(SHARED_DATA_KEY, { stamp });
      const route = actions.getRouteByFsPath(PAGE);
      if (route) {
        actions.addRouteSharedData(route.slug, SHARED_DATA_KEY, dataId);
      } else {
        logger.warn(`[build-probe] route not found for ${PAGE}`);
      }
    },
  };
  return instance;
}
