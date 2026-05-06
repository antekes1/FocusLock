const { withKotlinFiles } = require("./withKotlinFiles");
const { withManifest } = require("./withManifest");

const withAppBlocker = (config) => {
  config = withKotlinFiles(config);
  config = withManifest(config);
  return config;
};

module.exports = withAppBlocker;
