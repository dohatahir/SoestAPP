import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/app',
  reportsDirectory: '../../coverage/apps/app',
});
