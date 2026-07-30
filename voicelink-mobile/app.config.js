export default {
  expo: {
    name: "VoiceLink",
    slug: "voicelink-mobile",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "voicelink",
    userInterfaceStyle: "automatic",
    plugins: [
      "./plugins/withVoiceLinkPermissions.js",
    ],
    ios: {
      bundleIdentifier: "com.yourname.voicelink",
    },
    android: {
      package: "com.yourname.voicelink",
    },
  },
};