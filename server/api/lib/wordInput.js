const Enum = require("../config/Enum");
const CustomError = require("./Error");
const { pick } = require("./http");

// İstemcinin yazabileceği kelime alanları (Word ve MediaWord ortak).
// userId, mediaId, reviewStage, packId vb. sunucu tarafından yönetilir.
const WORD_FIELDS = ["word", "type", "description", "examples", "synonyms", "extraNotes"];
const REQUIRED_WORD_FIELDS = ["word", "type", "description"];

const badRequest = (description) => new CustomError(Enum.HTTPS_CODES.BAD_REQUEST, "Hatalı istek", description);

/**
 * Kelime gövdesini doğrular ve yalnızca izinli alanları döner.
 * partial=true (güncelleme) iken gönderilmeyen alanlar sorun değildir.
 */
const parseWordBody = (body, { partial = false } = {}) => {
  const data = pick(body, WORD_FIELDS);
  for (const [key, value] of Object.entries(data)) {
    if (value === null && key === "extraNotes") continue;
    if (typeof value !== "string") throw badRequest(`"${key}" alanı metin olmalıdır.`);
    data[key] = value.trim();
  }
  if (!partial) {
    if (REQUIRED_WORD_FIELDS.some((key) => !data[key])) {
      throw badRequest("Kelime, tür ve anlam alanları zorunludur.");
    }
    // Şemada zorunlu, formda boş bırakılabilir.
    data.examples = data.examples ?? "";
    data.synonyms = data.synonyms ?? "";
  } else if (REQUIRED_WORD_FIELDS.some((key) => key in data && !data[key])) {
    throw badRequest("Kelime, tür ve anlam alanları boş olamaz.");
  }
  return data;
};

module.exports = { parseWordBody, WORD_FIELDS };
