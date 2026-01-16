import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-pois-widget',
  reportsDirectory: '../../coverage/libs/feature-pois-widget',
});
