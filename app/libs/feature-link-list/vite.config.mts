import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-link-list',
  reportsDirectory: '../../coverage/libs/feature-link-list',
});
