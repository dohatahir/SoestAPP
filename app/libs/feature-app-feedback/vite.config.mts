import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-app-feedback',
  coverageDir: '../../coverage/libs/feature-app-feedback',
});
