/**
 * The state of a question game: its rules, the deal, the answers, the hints and the clock. The screen is in QuizGame.tsx.
 */
import type { GameProps } from './common';
import type { Places } from '../lib/sets';
import { useQuizAnswers } from './quizGameAnswers';
import { useQuizDeal } from './quizGameDeal';
import { useQuizHandlers } from './quizGameHandlers';

export function useQuizGame(props: GameProps & { places?: Places }) {
  const partDeal = useQuizDeal(props);
  const partAnswers = useQuizAnswers({ ...partDeal });
  const partHandlers = useQuizHandlers({ ...partDeal, ...partAnswers });
  return { ...partDeal, ...partAnswers, ...partHandlers };
}
