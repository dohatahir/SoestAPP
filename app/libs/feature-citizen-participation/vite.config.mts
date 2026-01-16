import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-citizen-participation',
  coverageDir: '../../coverage/libs/feature-citizen-participation',
});
