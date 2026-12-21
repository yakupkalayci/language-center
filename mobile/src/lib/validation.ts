// Web ile aynı kurallar ve mesajlar: tek kaynak client/src/common/constants (metro.config.js).
import { RULE_MESSAGES } from '../../../client/src/common/constants/form/ruleMessages';
import { emailRegex, passwordRegex } from '../../../client/src/common/constants/regex/regex';

export { RULE_MESSAGES };

export const NAME_MAX_LENGTH = 80; // server/api/routes/users.js

export const rules = {
  required: { required: RULE_MESSAGES.TEXT.REQUIRED },
  // Sunucu metni kırpıyor: yalnızca boşluktan oluşan değer de boş sayılır.
  requiredText: {
    required: RULE_MESSAGES.TEXT.REQUIRED,
    validate: (v: string) => v.trim().length > 0 || RULE_MESSAGES.TEXT.REQUIRED,
  },
  name: {
    required: RULE_MESSAGES.TEXT.REQUIRED,
    maxLength: { value: NAME_MAX_LENGTH, message: `En fazla ${NAME_MAX_LENGTH} karakter olabilir.` },
    validate: (v: string) => v.trim().length > 0 || RULE_MESSAGES.TEXT.REQUIRED,
  },
  email: {
    required: RULE_MESSAGES.EMAIL.REQUIRED,
    // Kullanıcının yanlışlıkla eklediği boşluklar gönderilirken kırpılır.
    validate: (v: string) => emailRegex.test(v.trim()) || RULE_MESSAGES.EMAIL.INVALID,
  },
  passwordLogin: { required: RULE_MESSAGES.PASSWORD.REQUIRED },
  passwordRegister: {
    required: RULE_MESSAGES.PASSWORD.REQUIRED,
    pattern: { value: passwordRegex, message: RULE_MESSAGES.PASSWORD.INVALID },
  },
};

export const isValidEmail = (v: string) => emailRegex.test(v.trim());
export const isValidPassword = (v: string) => passwordRegex.test(v);
