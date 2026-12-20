// Yazılı cevap karşılaştırması: büyük/küçük harf, fazla boşluk ve kesme işareti farkı önemsenmez.
export function normalizeAnswer(text) {
  return String(text || "")
    .toLocaleLowerCase("en-US")
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

// İki anlam aynı mı? (dağıtıcı şık seçerken aynı anlamı iki kez göstermemek için)
export function sameMeaning(a, b) {
  return normalizeAnswer(a) === normalizeAnswer(b);
}
