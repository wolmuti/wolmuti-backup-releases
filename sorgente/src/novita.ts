import { lang } from "./i18n";
import it from "../lingue/novita/it.json";
import en from "../lingue/novita/en.json";
import fr from "../lingue/novita/fr.json";
import pt from "../lingue/novita/pt.json";
import es from "../lingue/novita/es.json";

type Novita = { versione: string; aggiunto: string[]; modificato: string[]; risolto: string[] };
/** Novità di questa versione: le stesse che vanno sul sito. */
export const novita = (): Novita => ({ it, en, fr, pt, es })[lang()];
