import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/auth-api',
  reportsDirectory: '../../coverage/libs/auth-api',
});
