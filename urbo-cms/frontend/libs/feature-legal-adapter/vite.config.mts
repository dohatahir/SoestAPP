import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-legal-adapter',
  reportsDirectory: '../../coverage/libs/feature-legal-adapter',
});
