import { accountItems, ICONS, navItems, routeName, tabItems, toMobileItem } from '../items';

describe('navigation items (shared with the web menu)', () => {
  it('maps the web dashboard path to the root route', () => {
    expect(navItems[0].href).toBe('/');
    expect(routeName('/')).toBe('index');
    expect(routeName('/kelime-listesi')).toBe('kelime-listesi');
  });

  it('has four tabs with short labels', () => {
    expect(tabItems.map((t) => t.short)).toEqual(['Ana sayfa', 'Kelimeler', 'İlerleme', 'Oyunlar']);
  });

  it('has a MaterialIcons icon for every web icon', () => {
    for (const item of [...navItems, ...accountItems]) {
      expect(item.icon).not.toBe('circle');
    }
  });

  it('falls back to a neutral icon for unknown names', () => {
    expect(toMobileItem({ label: 'X', href: '/x', icon: 'unknown' }).icon).toBe('circle');
    expect(ICONS.trophy).toBe('emoji-events');
  });
});
