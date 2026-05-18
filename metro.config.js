// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Watchman recrawl/issues can yield an incomplete file map so Metro won't see node_modules.
config.resolver = { ...config.resolver, useWatchman: false };

module.exports = withNativeWind(config, { input: './global.css' });
