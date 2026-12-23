const { Prisma } = require("@prisma/client");
const Enum = require("../config/Enum");
const CustomError = require("./Error");

const isProduction = process.env.NODE_ENV === "production";

class Response {
  constructor() {}

  static successResponse(data) {
    return {
      status: 'success',
      data,
    };
  }

  static errorResponse(error) {
    if (error instanceof CustomError) {
      return {
        status: 'error',
        code: error.code,
        error: {
          title: error.message,
          description: error.description,
          ...(error.reason ? { reason: error.reason } : {}),
        },
      };
    }

    // Bilinen Prisma hataları anlamlı HTTP kodlarına çevrilir; aksi halde
    // istemci (web / mobil) her şeyi 500 olarak görür.
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return Response.#build(Enum.HTTPS_CODES.NOT_FOUND, "Bulunamadı", "İstenen kayıt bulunamadı.");
      }
      if (error.code === "P2002") {
        return Response.#build(Enum.HTTPS_CODES.CONFLICT, "Zaten var", "Bu kayıt zaten mevcut.");
      }
      if (error.code === "P2003") {
        return Response.#build(Enum.HTTPS_CODES.BAD_REQUEST, "Hatalı istek", "İlişkili kayıt bulunamadı.");
      }
    }

    // Eksik / hatalı tipte alan (ör. geçersiz enum, sayı yerine metin).
    if (error instanceof Prisma.PrismaClientValidationError) {
      return Response.#build(Enum.HTTPS_CODES.BAD_REQUEST, "Hatalı istek", "Gönderilen alanlar geçersiz.");
    }

    console.error(error);
    return Response.#build(
      Enum.HTTPS_CODES.INT_SERVER_ERROR,
      "Bilinmeyen hata",
      // Üretimde iç hata mesajları (SQL, dosya yolu vb.) dışarı sızdırılmaz.
      isProduction ? "Beklenmeyen bir hata oluştu." : error?.message
    );
  }

  static #build(code, title, description) {
    return { status: 'error', code, error: { title, description } };
  }
}

module.exports = Response;
