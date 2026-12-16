import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'eg.teamtracker.location',
  appName: 'منظومة متابعة الفريق',
  webDir: 'www',
  server: {
    url: 'https://location-active-a34b.vercel.app',
    cleartext: false,
    allowNavigation: ['location-active-a34b.vercel.app']
  },
  ios: {
    contentInset: 'automatic'
  },
  android: {
    allowMixedContent: false
  }
};

export default config;
