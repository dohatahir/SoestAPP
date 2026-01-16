import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-citizen-services-adapter',
  reportsDirectory: '../../coverage/libs/feature-citizen-services-adapter',
});
