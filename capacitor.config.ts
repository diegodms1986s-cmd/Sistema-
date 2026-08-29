import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.agendabuddy.app",
  appName: "Agenda Buddy",
  webDir: "dist",
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 200,
      launchAutoHide: true,
    },
  },
};

export default config;
