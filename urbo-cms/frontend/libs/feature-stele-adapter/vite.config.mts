import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-stele-adapter',
  reportsDirectory: '../../coverage/libs/feature-stele-adapter',
});
