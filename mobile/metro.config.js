const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Tasarım token'larının tek kaynağı web istemcisinde duruyor (DESIGN.md).
// Kopyalamak yerine o klasörü Metro'ya izletip doğrudan içe aktarıyoruz.
// tokens.js bağımlılıksız düz JS olduğu için node_modules çözümlemesi gerekmez.
config.watchFolders = [
  ...(config.watchFolders || []),
  path.resolve(__dirname, '../client/src/theme'),
];

module.exports = config;
