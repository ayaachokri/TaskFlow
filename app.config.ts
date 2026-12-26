import 'dotenv/config';
import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  icon: './assets/icon1.png',           // 1024x1024
  splash: {
    image: './assets/splash.png',
    backgroundColor: '#F5F0E5',
  },
  name: 'TaskFlow',
  slug: 'task-flow',
  ios: {
    bundleIdentifier: 'com.ayaa.taskflow',
  },
  android: {
    adaptiveIcon: { foregroundImage: './assets/adaptive-icon.png', backgroundColor: '#F5F0E5' },
    package: 'com.ayaa.taskflow',
  },
  plugins: [
    [
      'expo-notifications',
      {
        icon: './src/assets/notification-icon.png',
        color: '#526B50',
      },
    ],
  ],
  extra: {
    firebaseApiKey: "AIzaSyAa0YdHb3r-9CEnm5jFFATq2Lf1S_i-k0I",
    firebaseAuthDomain: "taskflow-f5479.firebaseapp.com",
    firebaseProjectId: "taskflow-f5479",
    firebaseStorageBucket: "taskflow-f5479.firebasestorage.app",
    firebaseMessagingSenderId: "601114907511",
    firebaseAppId: "1:601114907511:web:3f0ccacfc59c01d0188772",
    eas: {
      projectId: 'c7a69c5c-36e4-41cd-b2f1-4f13a8f4d56b',   // ← add this
    },
  },

});