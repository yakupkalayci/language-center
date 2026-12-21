import type { IconName } from '@/components/ui';

// Tek kaynak: web istemcisinin menü listesi. Web'de "/panel" olan ana sayfa mobilde "/".
// Diğer adresler mobil rotalarla birebir aynı (src/app/(app)/...).
import { ACCOUNT_ITEMS, NAV_ITEMS } from '../../../client/src/layouts/default-layout/nav/navItems';

// Web'deki icomoon/SVG ikon adlarının MaterialIcons karşılıkları.
export const ICONS: Record<string, IconName> = {
  home: 'home',
  'menu-book': 'menu-book',
  'calendar-day': 'today',
  'calendar-week': 'date-range',
  'calendar-month': 'calendar-month',
  'library-books': 'library-books',
  leaderboard: 'insights',
  trophy: 'emoji-events',
  videogame: 'sports-esports',
  'video-library': 'video-library',
  settings: 'settings',
  profile: 'person',
};

export type NavItem = {
  label: string;
  // Sekme çubuğundaki kısa ad; yalnızca sekmelerde var.
  short?: string;
  href: string;
  icon: IconName;
  tab: boolean;
};

type WebNavItem = { label: string; short?: string; href: string; icon: string; tab?: boolean };

export function toMobileItem(item: WebNavItem): NavItem {
  return {
    label: item.label,
    short: item.short,
    href: item.href === '/panel' ? '/' : item.href,
    icon: ICONS[item.icon] ?? 'circle',
    tab: !!item.tab,
  };
}

export const navItems: NavItem[] = (NAV_ITEMS as WebNavItem[]).map(toMobileItem);
export const accountItems: NavItem[] = (ACCOUNT_ITEMS as WebNavItem[]).map(toMobileItem);
export const tabItems = navItems.filter((item) => item.tab);

// Sekme rotalarının dosya adları: "/" → "index", "/kelime-listesi" → "kelime-listesi".
export function routeName(href: string) {
  return href === '/' ? 'index' : href.slice(1);
}
