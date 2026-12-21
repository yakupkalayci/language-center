import { Stack } from 'expo-router';
import type { ComponentType } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { useWordTotal } from '@/api/queries';
import { AppText, Screen } from '@/components/ui';
import { palette, spacing } from '@/theme';

import { findGame, type GameId } from './catalog';
import { LetterGame } from './LetterGame';
import { ListenWriteGame } from './ListenWriteGame';
import { MatchingGame } from './MatchingGame';
import { QuizGame } from './QuizGame';
import { TrueFalseGame } from './TrueFalseGame';
import { NotEnoughWords } from './ui';

const COMPONENTS: Record<GameId, ComponentType> = {
  matching: MatchingGame,
  quiz: QuizGame,
  listen: ListenWriteGame,
  letters: LetterGame,
  truefalse: TrueFalseGame,
};

export function GameScreen({ id }: { id: string | undefined }) {
  const game = findGame(id);
  const total = useWordTotal();

  if (!game) {
    return (
      <Screen edges={[]}>
        <AppText variant="muted" align="center">
          Oyun bulunamadı.
        </AppText>
      </Screen>
    );
  }

  const Game = COMPONENTS[game.id];
  let body;
  if (total.data == null && total.isLoading) {
    body = <ActivityIndicator color={palette.brand[600]} style={styles.loading} />;
  } else if (total.data != null && total.data < game.minWords) {
    body = <NotEnoughWords game={game} have={total.data} />;
  } else {
    // Sayı alınamadıysa oyun yine açılır; yetersizlik turu başlatırken sunucudan öğrenilir.
    body = <Game />;
  }

  return (
    <Screen scroll edges={[]}>
      <Stack.Screen options={{ title: game.name }} />
      {body}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { paddingVertical: spacing[10] },
});
