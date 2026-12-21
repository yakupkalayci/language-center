import { ComingSoon } from '@/components/navigation/ComingSoon';
import { ICONS } from '@/navigation/items';

export default function Screen() {
  return <ComingSoon icon={ICONS['menu-book']} title="Tüm kelimeler" phase={4} inTabs />;
}
