const {
  withAndroidManifest,
  withDangerousMod,
} = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const withManifest = (config) => {
  config = withAndroidManifest(config, (config) => {
    const app = config.modResults.manifest.application[0];
    const packageName = config.android?.package ?? "com.focuslock";

    app.activity = [
      ...(app.activity ?? []),
      {
        $: {
          "android:name": `${packageName}.BlockOverlayActivity`,
          "android:theme": "@style/Theme.AppCompat.NoActionBar",
          "android:excludeFromRecents": "true",
          "android:launchMode": "singleTop",
        },
      },
    ];

    app.service = [
      ...(app.service ?? []),
      {
        $: {
          "android:name": `${packageName}.FocusLockAccessibilityService`,
          "android:permission": "android.permission.BIND_ACCESSIBILITY_SERVICE",
          "android:exported": "true",
        },
        "intent-filter": [
          {
            action: [
              {
                $: {
                  "android:name":
                    "android.accessibilityservice.AccessibilityService",
                },
              },
            ],
          },
        ],
        "meta-data": [
          {
            $: {
              "android:name": "android.accessibilityservice",
              "android:resource": "@xml/accessibility_service_config",
            },
          },
        ],
      },
    ];

    const permissions = [
      "android.permission.BIND_ACCESSIBILITY_SERVICE",
      "android.permission.SYSTEM_ALERT_WINDOW",
      "android.permission.FOREGROUND_SERVICE",
    ];
    config.modResults.manifest["uses-permission"] = [
      ...(config.modResults.manifest["uses-permission"] ?? []),
      ...permissions.map((p) => ({ $: { "android:name": p } })),
    ];

    return config;
  });

  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const xmlDir = path.join(
        config.modRequest.platformProjectRoot,
        "app/src/main/res/xml",
      );
      fs.mkdirSync(xmlDir, { recursive: true });

      const xmlContent = `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault"
    android:canRetrieveWindowContent="false"
    android:description="@string/accessibility_description"
    android:notificationTimeout="100" />`;

      fs.writeFileSync(
        path.join(xmlDir, "accessibility_service_config.xml"),
        xmlContent,
      );
      return config;
    },
  ]);

  return config;
};

module.exports = { withManifest };
