// Chaque plan de plan.json → une vue + un builder (src/shots/carnet.jsx).
import * as C from './carnet.jsx';
export const SHOT_VIEWS = {intro: C.IntroView, hook: C.HookView, today: C.TodayView, agenda: C.AgendaView, notes: C.NotesView,
  conduite: C.ConduiteView, titan: C.TitanView, pro: C.ProView, banque: C.BanqueView, ctrlk: C.CtrlkView, outro: C.OutroView};
export const SHOT_BUILDERS = {bg: C.buildBackdrop, intro: C.buildIntro, hook: C.buildHook, today: C.buildToday, agenda: C.buildAgenda,
  notes: C.buildNotes, conduite: C.buildConduite, titan: C.buildTitan, pro: C.buildPro, banque: C.buildBanque, ctrlk: C.buildCtrlk, outro: C.buildOutro};
