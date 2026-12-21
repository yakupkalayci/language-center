const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Tasarım token'ları, form kuralları (regex + mesajlar), menü listesi ve oyun yardımcıları web
// istemcisinde duruyor.
// Kopyalamak yerine bu klasörleri Metro'ya izletip doğrudan içe aktarıyoruz.
// Hepsi bağımlılıksız düz JS olduğu için node_modules çözümlemesi gerekmez.
config.watchFolders = [
  ...(config.watchFolders || []),
  path.resolve(__dirname, '../client/src/theme'),
  path.resolve(__dirname, '../client/src/common/constants'),
  path.resolve(__dirname, '../client/src/layouts/default-layout/nav'),
  // Oyunlar: karıştırma (utils/shuffle.js) ve yazılı cevap karşılaştırması (games/answerUtils.js).
  path.resolve(__dirname, '../client/src/utils'),
  path.resolve(__dirname, '../client/src/components/games'),
];

module.exports = config;
