import { ComingSoon } from '@/components/navigation/ComingSoon';
import { ICONS } from '@/navigation/items';

export default function Screen() {
  return <ComingSoon icon={ICONS.videogame} title="Kelime oyunları" phase={6} inTabs />;
}
