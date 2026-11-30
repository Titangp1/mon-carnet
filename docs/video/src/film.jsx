import React from 'react';
import {ShotContext} from './film-store.js';
import {shots} from './engine.js';
import {SHOT_VIEWS} from './shots/index.js';
import {Backdrop} from './shots/carnet.jsx';
export function Film() {
  return <main id="film" className="film-theme">
    <Backdrop />
    {shots.map((s, i) => {
      const View = SHOT_VIEWS[s.id];
      if (!View) throw new Error(`No view for shot "${s.id}" in src/shots/index.js`);
      return <section key={s.id} data-shot={s.id} className={'shot shot-' + s.id} style={{zIndex: i + 1}}>
        <ShotContext.Provider value={s}><View shot={s} /></ShotContext.Provider>
      </section>;
    })}
    <img id="poster" src="poster.png" alt="" onError={e => { e.currentTarget.style.display = "none"; }} />
  </main>;
}
