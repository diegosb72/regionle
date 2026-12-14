/**
 * The switches of the game: the suggestions, the turns, the labels, the blind game and the wiki.
 */

import { Toggle } from '../components/ui';

import { L } from '../lib/i18n';

import type { SetupState } from './setupState';

export function SetupOptionsToggles({ s }: { s: SetupState }) {
  const { def, opts, set, show } = s;
  return (
    <>
      {show.suggest && (
                <Toggle checked={opts.suggest} onChange={(suggest) => set({ suggest })} hint={L('Más fácil: eliges de una lista mientras escribes.', 'Easier: you pick from a list while typing.')}>
                  {L('Sugerencias al escribir', 'Suggestions while typing')}
                </Toggle>
              )}
      {show.turned && (
                <Toggle checked={!!opts.turned} onChange={(turned) => set({ turned })} hint={L('Más difícil: cada silueta sale girada, sin el norte arriba.', 'Harder: every outline comes turned, without north at the top.')}>
                  {L('Siluetas giradas', 'Turned outlines')}
                </Toggle>
              )}
      {show.labels && (
                <Toggle checked={opts.labels} onChange={(v) => set({ labels: v })} hint={L('Lo que vas resolviendo queda rotulado en el mapa.', 'What you solve stays labelled on the map.')}>
                  {L('Dejar los nombres en el mapa', 'Keep the names on the map')}
                </Toggle>
              )}
      {show.blind && (
                <Toggle checked={opts.blind} onChange={(blind) => set({ blind })} hint={L('Sin fronteras interiores hasta que aciertas: solo para valientes.', 'No inner borders until you get them right: for the brave only.')}>
                  {L('Mapa sin fronteras', 'Map without borders')}
                </Toggle>
              )}
      {show.wiki && (
                <Toggle
                  checked={opts.wiki}
                  onChange={(wiki) => set({ wiki })}
                  hint={
                    def.id === 'explore'
                      ? L('Dos líneas y una foto de Wikipedia de lo que toques. Necesita conexión.', 'Two lines and a picture from Wikipedia about whatever you tap. Needs a connection.')
                      : L('Al fallar, dos líneas y una foto de Wikipedia sobre la respuesta. Necesita conexión.', 'After a miss, two lines and a picture from Wikipedia about the answer. Needs a connection.')
                  }
                >
                  {def.id === 'explore' ? L('Ficha de Wikipedia', 'Wikipedia card') : L('Ficha de Wikipedia al fallar', 'Wikipedia card after a miss')}
                </Toggle>
              )}
    </>
  );
}
