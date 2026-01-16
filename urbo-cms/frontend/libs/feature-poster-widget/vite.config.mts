import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-poster-widget',
  reportsDirectory: '../../coverage/libs/feature-poster-widget',
});
