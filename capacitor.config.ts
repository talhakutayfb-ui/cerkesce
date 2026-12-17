import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.adigece.sozluk',
  appName: 'Çerkesce Sözlük',
  webDir: 'out',
  server: {
    url: 'https://cerkesce.org',
    cleartext: false,
    androidScheme: 'https',
  },
};

export default config;