import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'de.soest.urbo.app',
  appName: 'SoestApp',
  webDir: '../../dist/apps/app/browser',
  server: {
    hostname: 'soestapp.de',
    androidScheme: 'https',
  },
};

export default config;
