// Route'larda ortak kullanılan küçük yardımcılar.
const Response = require("./Response");

const MAX_PAGE_SIZE = 100;

// ?pageIndex / ?pageSize değerlerini güvenli sayılara çevirir.
// Negatif, sıfır ya da sayı olmayan değerler varsayılana döner; pageSize üstten sınırlıdır.
const parsePagination = (query, { defaultSize = 10, maxSize = MAX_PAGE_SIZE } = {}) => {
  const rawPage = Number.parseInt(query?.pageIndex, 10);
  const rawSize = Number.parseInt(query?.pageSize, 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const pageSize = Number.isFinite(rawSize) && rawSize > 0 ? Math.min(rawSize, maxSize) : defaultSize;
  return { page, pageSize, skip: (page - 1) * pageSize };
};

// Gövdeden yalnızca izin verilen alanları alır (toplu atama / mass assignment'a karşı).
// undefined olan alanlar atlanır, böylece kısmi güncellemeler çalışır.
const pick = (source, keys) => {
  const result = {};
  if (!source || typeof source !== "object") return result;
  for (const key of keys) {
    if (source[key] !== undefined) result[key] = source[key];
  }
  return result;
};

const sendError = (res, err) => {
  if (res.headersSent) return;
  const errorResponse = Response.errorResponse(err);
  res.status(errorResponse.code).json(errorResponse);
};

module.exports = { parsePagination, pick, sendError, MAX_PAGE_SIZE };
