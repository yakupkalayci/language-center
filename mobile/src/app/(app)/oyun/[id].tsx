import { useLocalSearchParams } from 'expo-router';

import { GameScreen } from '@/features/games/GameScreen';

export default function Screen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GameScreen id={id} />;
}
