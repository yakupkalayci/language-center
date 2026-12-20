import { palette, shadows, textVariants } from '@/theme';

describe('theme', () => {
  it('web istemcisinin token dosyasını kullanır', () => {
    expect(palette.brand[600]).toBe('#5845DE');
  });

  it('her yazı stili bir font ailesi ve boyut tanımlar', () => {
    for (const style of Object.values(textVariants)) {
      expect(style.fontFamily).toMatch(/^PlusJakartaSans_/);
      expect(style.fontSize).toBeGreaterThan(0);
    }
  });

  it('gölgeleri CSS boxShadow olarak taşır', () => {
    expect(shadows.sm.boxShadow).toContain('rgba');
  });
});
