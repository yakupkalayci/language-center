import { isValidEmail, isValidPassword, rules } from '../validation';

describe('validation (web ile ortak kurallar)', () => {
  it('e-postayı baştaki/sondaki boşluklarla da kabul eder', () => {
    expect(isValidEmail(' ali@ornek.com ')).toBe(true);
    expect(isValidEmail('ali@ornek')).toBe(false);
  });

  it('kayıt şifresi sunucunun kuralına uyar', () => {
    expect(isValidPassword('Parola1!')).toBe(true);
    expect(isValidPassword('parola1!')).toBe(false); // büyük harf yok
    expect(isValidPassword('Parola!!')).toBe(false); // rakam yok
    expect(isValidPassword('Pa1!')).toBe(false); // kısa
  });

  it('yalnızca boşluktan oluşan adı reddeder', () => {
    expect(rules.name.validate('   ')).not.toBe(true);
    expect(rules.name.validate('Ayşe')).toBe(true);
  });
});
