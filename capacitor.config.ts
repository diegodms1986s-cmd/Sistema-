import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.agendabuddy.app",
  appName: "Agenda Buddy",
  webDir: "dist",
  android: {
    allowMixedContent: false,
  },
};

export default config;
