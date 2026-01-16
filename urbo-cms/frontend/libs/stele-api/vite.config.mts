import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/stele-api',
  reportsDirectory: '../../coverage/libs/stele-api',
});
