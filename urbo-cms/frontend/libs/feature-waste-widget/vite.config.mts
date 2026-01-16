import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-waste-widget',
  reportsDirectory: '../../coverage/libs/feature-waste-widget',
});
