const { withDangerousMod } = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const withKotlinFiles = (config) => {
  return withDangerousMod(config, [
    "android",
    async (config) => {
      const packageName = config.android?.package ?? "com.focuslock";
      const packagePath = packageName.replace(/\./g, "/");

      const sourceDir = path.join(__dirname, "kotlin");
      const targetDir = path.join(
        config.modRequest.platformProjectRoot,
        "app/src/main/java",
        packagePath,
      );

      fs.mkdirSync(targetDir, { recursive: true });

      for (const file of fs.readdirSync(sourceDir)) {
        if (!file.endsWith(".kt")) continue;
        let content = fs.readFileSync(path.join(sourceDir, file), "utf8");
        content = content.replace(
          /^package com\.focuslock/m,
          `package ${packageName}`,
        );
        fs.writeFileSync(path.join(targetDir, file), content);
      }

      const mainAppPath = path.join(
        config.modRequest.platformProjectRoot,
        "app/src/main/java",
        packagePath,
        "MainApplication.kt",
      );

      if (fs.existsSync(mainAppPath)) {
        let mainApp = fs.readFileSync(mainAppPath, "utf8");

        if (!mainApp.includes("AppBlockerPackage")) {
          mainApp = mainApp.replace(
            "import com.facebook.react.ReactApplication",
            `import com.facebook.react.ReactApplication\nimport ${packageName}.AppBlockerPackage`,
          );

          mainApp = mainApp.replace(
            "PackageList(this).packages",
            "PackageList(this).packages.apply { add(AppBlockerPackage()) }",
          );

          fs.writeFileSync(mainAppPath, mainApp);
        }
      } else {
        console.warn(
          `[withKotlinFiles] Nie znaleziono MainApplication.kt w: ${mainAppPath}`,
        );
      }

      return config;
    },
  ]);
};

module.exports = { withKotlinFiles };
