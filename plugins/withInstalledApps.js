const { withAndroidManifest } = require("@expo/config-plugins");

module.exports = function withInstalledApps(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;

    const permissions = manifest["uses-permission"] ?? [];

    const alreadyAdded = permissions.some(
      (p) => p.$?.["android:name"] === "android.permission.QUERY_ALL_PACKAGES",
    );

    if (!alreadyAdded) {
      permissions.push({
        $: { "android:name": "android.permission.QUERY_ALL_PACKAGES" },
      });
      manifest["uses-permission"] = permissions;
    }

    return cfg;
  });
};
