import { type World } from '../lib/data';
import { type MapLink } from '../lib/maplink';
import type { Section } from '../lib/types';
import { useSetupChoice } from './setupChoice';
import { useSetupDetails } from './setupDetails';
import { useSetupSummary } from './setupSummary';

/**
 * Everything the setup screen works out from the section, the store and the game files, in three steps: the choice, the details of it, and the summary.
 */
export function useSetupState({ section, world, link }: { section: Section; world: World; link?: MapLink }) {
  const partChoice = useSetupChoice({ section, world, link });
  const partDetails = useSetupDetails({ section, world, link }, { ...partChoice });
  const partSummary = useSetupSummary({ section, world, link }, { ...partChoice, ...partDetails });
  const { active, book, byWorld, capitals, chosen, cities, cityCountOf, def, fact, factAsked, facts, grouped, groups, hasCities, isPhys, kept, landed, levels, lists, meta, mine, mode, modeRef, modes, multi, opened, opts, physical, removeList, selected, setLevel, setListOn, setMode, setOpened, setSel, spec, start } = partChoice;
  const { boards, cardAsk, cardAsks, duoOn, duoUi, exam, figured, finite, ghosts, initials, initialsSample, listed, metric, mute, need, noMap, noun, paced, problem, show, typed, typeinsHref, units } = partDetails;
  const { anyOption, asked, begin, canPeople, chosenGame, current, custom, editList, endless, estimate, flags, format, lengths, letters, mapLink, mapUrl, newList, pace, pairSize, peopleYears, questions, race, regionFig, routeRule, ruled, rules, set, summary, unpeopled, upTo } = partSummary;

  return { active, anyOption, asked, begin, boards, book, byWorld, canPeople, capitals, cardAsk, cardAsks, chosen, chosenGame, cities, cityCountOf, current, custom, def, duoOn, duoUi, editList, endless, estimate, exam, fact, factAsked, facts, figured, finite, flags, format, ghosts, grouped, groups, hasCities, initials, initialsSample, isPhys, kept, landed, lengths, letters, levels, link, listed, lists, mapLink, mapUrl, meta, metric, mine, mode, modeRef, modes, multi, mute, need, newList, noMap, noun, opened, opts, pace, paced, pairSize, peopleYears, physical, problem, questions, race, regionFig, removeList, routeRule, ruled, rules, section, selected, set, setLevel, setListOn, setMode, setOpened, setSel, show, spec, start, summary, typed, typeinsHref, units, unpeopled, upTo, world };
}

export type SetupState = ReturnType<typeof useSetupState>;
