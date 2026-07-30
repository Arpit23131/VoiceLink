const { withInfoPlist, withAndroidManifest } = require("expo/config-plugins");

function withVoiceLinkPermissions(config) {
  config = withInfoPlist(config, (config) => {
    config.modResults.NSMicrophoneUsageDescription =
      "VoiceLink needs microphone access to make calls.";
    config.modResults.UIBackgroundModes = Array.from(
      new Set([...(config.modResults.UIBackgroundModes || []), "voip", "audio"])
    );
    return config;
  });

  config = withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    const requiredPermissions = [
      "android.permission.RECORD_AUDIO",
      "android.permission.MODIFY_AUDIO_SETTINGS",
      "android.permission.INTERNET",
      "android.permission.ACCESS_NETWORK_STATE",
      "android.permission.BLUETOOTH",
      "android.permission.FOREGROUND_SERVICE",
      "android.permission.POST_NOTIFICATIONS",
      "android.permission.FOREGROUND_SERVICE_MICROPHONE",
    ];

    if (!manifest["uses-permission"]) {
      manifest["uses-permission"] = [];
    }

    const existing = manifest["uses-permission"].map((p) => p.$["android:name"]);

    requiredPermissions.forEach((perm) => {
      if (!existing.includes(perm)) {
        manifest["uses-permission"].push({ $: { "android:name": perm } });
      }
    });

    // Patch Notifee's ForegroundService to declare "microphone" type
    const application = manifest.application[0];
    if (!application.service) {
      application.service = [];
    }

    let notifeeService = application.service.find(
      (s) => s.$["android:name"] === "app.notifee.core.ForegroundService"
    );

    if (notifeeService) {
      notifeeService.$["android:foregroundServiceType"] = "microphone";
    } else {
      application.service.push({
        $: {
          "android:name": "app.notifee.core.ForegroundService",
          "android:foregroundServiceType": "microphone",
          "android:exported": "false",
        },
      });
    }

    return config;
  });

  return config;
}

module.exports = withVoiceLinkPermissions;