import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/backend-api',
  reportsDirectory: '../../coverage/libs/backend-api',
});
