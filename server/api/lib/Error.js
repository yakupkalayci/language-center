class CustomError extends Error {
  // reason: istemcinin metne bakmadan ayırt edebilmesi için isteğe bağlı sabit kod.
  constructor(code, message, description, reason) {
    super(
      `{"code": "${code}", "message": "${message}", "description":"${description}"}`
    );
    this.code = code;
    this.message = message;
    this.description = description;
    this.reason = reason;
  }
}

module.exports = CustomError;
