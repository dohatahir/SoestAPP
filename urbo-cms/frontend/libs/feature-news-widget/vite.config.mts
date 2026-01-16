import { createViteConfig } from '../../base-config.mjs';

export default createViteConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/feature-news-widget',
  reportsDirectory: '../../coverage/libs/feature-news-widget',
});
