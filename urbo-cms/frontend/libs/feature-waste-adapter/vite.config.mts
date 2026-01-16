import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-waste-adapter',
  reportsDirectory: '../../coverage/libs/feature-waste-adapter',
});
