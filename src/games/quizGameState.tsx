/**
 * The state of a question game: its rules, the deal, the answers, the hints and the clock. The screen is in QuizGame.tsx.
 */
import type { GameProps } from './common';
import type { Places } from '../lib/sets';
import { useQuizAnswerEffects } from './quizGameAnswerEffects';
import { useQuizAnswers } from './quizGameAnswers';
import { useQuizDeal } from './quizGameDeal';
import { useQuizDealState } from './quizGameDealState';
import { useQuizHandlers } from './quizGameHandlers';
import { useQuizShow } from './quizGameShow';

export function useQuizGame(props: GameProps & { places?: Places }) {
  const partDeal = useQuizDeal(props);
  const partDealState = useQuizDealState({ ...partDeal });
  const prevDeal = { ...partDeal, ...partDealState };
  const partAnswers = useQuizAnswers(prevDeal);
  const prevAnswers = { ...prevDeal, ...partAnswers };
  const partEffects = useQuizAnswerEffects(prevAnswers);
  const prevEffects = { ...prevAnswers, ...partEffects };
  const partHandlers = useQuizHandlers(prevEffects);
  const prevHandlers = { ...prevEffects, ...partHandlers };
  const partShow = useQuizShow(prevHandlers);
  return { ...partDeal, ...partDealState, ...partAnswers, ...partEffects, ...partHandlers, ...partShow };
}
