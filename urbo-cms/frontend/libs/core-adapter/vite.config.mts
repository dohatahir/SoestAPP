import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/core-adapter',
  reportsDirectory: '../../coverage/libs/core-adapter',
});
