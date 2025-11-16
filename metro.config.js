// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Reduce file watcher load by excluding unnecessary directories
config.watchFolders = [__dirname];
config.resolver.blockList = [
  /.*\/node_modules\/.*\/node_modules\/.*/,
];

module.exports = withNativeWind(config, { input: './global.css' });

