import { EmbedButton } from '../components/EmbedButton';
import { TaskButton } from '../components/TaskButton';

import { L } from '../lib/i18n';

import { embeddable } from '../lib/rules';

import { CopyLink } from './SetupParts';

import type { SetupState } from './setupState';
import { SetupOptionsWhat } from './SetupOptionsWhat';
import { SetupOptionsPlay } from './SetupOptionsPlay';
import { SetupOptionsToggles } from './SetupOptionsToggles';

/** The options of the game chosen: the step that asks what to tune, and the link to share the game as it is set. */
export function SetupOptions({ s }: { s: SetupState }) {
    const { active, anyOption, chosen, def, format, isPhys, mapLink, mapUrl, meta, multi, mute, noun, opts, problem, section, show, summary, world } = s;
  return (
          <section className="step">
            <h2>
              <span className="step-n">03</span> {L('Ajustes', 'Settings')}
            </h2>
            {!anyOption && !(section === 'regions' && multi.length > 0) && <p className="tip-line">{L(`«${def.name}» no necesita ajustes.`, `“${def.name}” needs no settings.`)}</p>}
            {def.id === 'listen' && !mute && (
              <p className="tip-line">
                {L(
                  'Los nombres los dice la voz de tu dispositivo: no se descarga ni se envía nada. Si no se oye, sube el volumen; «Ver el nombre» lo escribe, y cuenta como ayuda.',
                  'The names are said by the voice of your device: nothing is downloaded or sent. If you hear nothing, turn the volume up; “Show the name” writes it, and counts as help.',
                )}
              </p>
            )}
            <div className="options">
              <SetupOptionsWhat s={s} />
      <SetupOptionsPlay s={s} />
      <SetupOptionsToggles s={s} />
            </div>
            {!active && (isPhys || chosen.length > 0) && (
              <CopyLink
                url={mapUrl}
                what={`${meta.name} · ${summary} · ${def.name}`}
                // What cannot be played (too few countries for the game) is not offered for another page; nor is a sheet to print.
                more={embeddable(def.id) && !problem ? <EmbedButton small source={{ section, link: mapLink }} opts={opts} what={`${section === 'regions' ? `${summary} · ${noun[1]}` : summary} · ${def.name}`} /> : undefined}
                // Homework is a game of questions that one player does (lib/task.ts).
                task={show.format && format !== 'duo' && !problem ? <TaskButton small source={{ section, link: mapLink }} opts={opts} world={world} /> : undefined}
              />
            )}
          </section>
  );
}
