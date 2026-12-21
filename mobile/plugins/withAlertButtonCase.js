// Android'in Material onay penceresi düğme metnini cihaz diline göre büyük
// harfe çeviriyor; Türkçe olmayan cihazlarda "Sil" → "SIL" oluyor. Düğme
// metinlerini yazıldığı gibi göstermek için AlertDialog temasında
// textAllCaps kapatılır. android/ klasörü prebuild ile üretildiği için
// değişiklik burada, config plugin olarak yapılır.
const { withAndroidStyles, AndroidConfig } = require('expo/config-plugins');

const DIALOG_THEME = 'AppAlertDialog';
const BUTTON_STYLE = 'AppAlertDialogButton';
// client/src/theme/tokens.js → palette.brand[600] (semantic.primary). Plugin
// Node'da CommonJS olarak çalıştığı için ESM token dosyası içe aktarılamıyor.
const PRIMARY = '#5845DE';

function setStyle(styles, name, parent, items) {
  const resources = styles.resources;
  resources.style = (resources.style ?? []).filter((s) => s.$.name !== name);
  resources.style.push({
    $: { name, parent },
    item: Object.entries(items).map(([key, value]) => ({ $: { name: key }, _: value })),
  });
}

module.exports = function withAlertButtonCase(config) {
  return withAndroidStyles(config, (cfg) => {
    const styles = cfg.modResults;
    setStyle(styles, BUTTON_STYLE, 'Widget.AppCompat.Button.ButtonBar.AlertDialog', {
      'android:textAllCaps': 'false',
    });
    setStyle(styles, DIALOG_THEME, 'ThemeOverlay.AppCompat.Dialog.Alert', {
      buttonBarPositiveButtonStyle: `@style/${BUTTON_STYLE}`,
      buttonBarNegativeButtonStyle: `@style/${BUTTON_STYLE}`,
      buttonBarNeutralButtonStyle: `@style/${BUTTON_STYLE}`,
      colorAccent: PRIMARY,
    });
    cfg.modResults = AndroidConfig.Styles.assignStylesValue(styles, {
      add: true,
      parent: AndroidConfig.Styles.getAppThemeGroup(),
      name: 'alertDialogTheme',
      value: `@style/${DIALOG_THEME}`,
    });
    return cfg;
  });
};
