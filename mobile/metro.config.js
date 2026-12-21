const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Tasarım token'ları ve form kuralları (regex + mesajlar) web istemcisinde duruyor.
// Kopyalamak yerine bu klasörleri Metro'ya izletip doğrudan içe aktarıyoruz.
// Hepsi bağımlılıksız düz JS olduğu için node_modules çözümlemesi gerekmez.
config.watchFolders = [
  ...(config.watchFolders || []),
  path.resolve(__dirname, '../client/src/theme'),
  path.resolve(__dirname, '../client/src/common/constants'),
];

module.exports = config;
