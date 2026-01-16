// tools/vite/base-config.mts
/// <reference types="vitest" />
import { defineConfig, type UserConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import { nxCopyAssetsPlugin } from '@nx/vite/plugins/nx-copy-assets.plugin';

export interface ViteConfigOptions {
  root: string;
  cacheDir: string;
  reportsDirectory: string;
}

export function createViteConfig(options: ViteConfigOptions): UserConfig {
  return defineConfig({
    root: options.root,
    cacheDir: options.cacheDir,
    plugins: [angular(), nxViteTsPaths(), nxCopyAssetsPlugin(['*.md'])],
    test: {
      logHeapUsage: true,
      clearMocks: true,
      passWithNoTests: true,
      server: {
        deps: {
          inline: ['@ionic/core', '@ionic/angular'],
        },
      },
      watch: false,
      globals: true,
      environment: 'jsdom',
      include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
      setupFiles: ['src/test-setup.ts'],
      reporters: ['default'],
      coverage: {
        reportsDirectory: options.reportsDirectory,
        provider: 'v8',
        reporter: 'lcov',
      },
    },
  });
}
