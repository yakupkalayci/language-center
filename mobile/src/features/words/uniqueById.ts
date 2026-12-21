// Sayfalama ofsetle yapılıyor: kaydırırken bir kelime düzenlenirse (updatedAt değişip başa
// geçer) sonraki sayfa önceki bir kelimeyi tekrar getirebilir. Aynı id ikinci kez gösterilmez.
export function uniqueById<T extends { id: string }>(words: T[]): T[] {
  const seen = new Set<string>();
  return words.filter((word) => (seen.has(word.id) ? false : (seen.add(word.id), true)));
}
