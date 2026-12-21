import { ComingSoon } from '@/components/navigation/ComingSoon';
import { ICONS } from '@/navigation/items';

export default function Screen() {
  return <ComingSoon icon={ICONS['calendar-month']} title="Ayın kelimeleri" phase={4} />;
}
