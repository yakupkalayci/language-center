// Tek kaynak: web istemcisinin oyun yardımcıları (metro.config.js watchFolders).
import { normalizeAnswer as webNormalizeAnswer, sameMeaning as webSameMeaning } from '../../../../client/src/components/games/answerUtils';
import { shuffle as webShuffle } from '../../../../client/src/utils/shuffle';

export const shuffle = webShuffle as <T>(items: readonly T[]) => T[];
export const normalizeAnswer = webNormalizeAnswer as (text: string | null | undefined) => string;
export const sameMeaning = webSameMeaning as (a: string | null | undefined, b: string | null | undefined) => boolean;
