import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/stele-search-api',
  reportsDirectory: '../../coverage/libs/stele-search-api',
});
