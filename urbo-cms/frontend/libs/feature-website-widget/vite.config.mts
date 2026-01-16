import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-website-widget',
  reportsDirectory: '../../coverage/libs/feature-website-widget',
});
