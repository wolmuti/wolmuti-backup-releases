import { lang } from "../i18n";
import type { Chiave, Lang } from "../i18n";

/** Video su YouTube con i sottotitoli. Finché manca il codice di un video il programma mostra «Video in arrivo». */
export interface Video { titolo: Chiave; codice: Partial<Record<Lang, string>> }
export const VIDEO: [Video, ...Video[]] = [
  { titolo: "guida.come_iniziare", codice: {} },
  { titolo: "guida.video_ripristino", codice: {} },
  { titolo: "guida.video_emergenza", codice: {} },
  { titolo: "guida.video_clona", codice: {} },
];

/** Codice YouTube nella lingua del programma, altrimenti in inglese o in italiano. */
export const codice = (v: Video) => v.codice[lang()] ?? v.codice.en ?? v.codice.it;
