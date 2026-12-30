// Lingua dell'interfaccia. I testi stanno in lingue/interfaccia/<lingua>.json: nel codice ci sono solo le chiavi.
// All'avvio vale la lingua del computer, altrimenti l'inglese; la scelta fatta nel programma resta in localStorage.
import it from "../lingue/interfaccia/it.json";
import en from "../lingue/interfaccia/en.json";
import fr from "../lingue/interfaccia/fr.json";
import pt from "../lingue/interfaccia/pt.json";
import es from "../lingue/interfaccia/es.json";

export type Chiave = keyof typeof it;
type Testi = Record<Chiave, string>;

/** Per aggiungere una lingua: i file in lingue/, una riga qui e una in motore/src/lingua.rs. */
export const LINGUE = {
  it: { nome: "Italiano", locale: "it-IT", pagina: "it/universal-backup", testi: it as Testi },
  en: { nome: "English", locale: "en-GB", pagina: "en/universal-backup-en", testi: en as Testi },
  fr: { nome: "Français", locale: "fr-FR", pagina: "fr/universal-backup-fr", testi: fr as Testi },
  pt: { nome: "Português", locale: "pt-PT", pagina: "pt/universal-backup-pt", testi: pt as Testi },
  es: { nome: "Español", locale: "es-ES", pagina: "es/universal-backup-es", testi: es as Testi },
};
export type Lang = keyof typeof LINGUE;

const KEY = "lingua";
const valida = (l: string | null | undefined): Lang | undefined => (l && l in LINGUE ? (l as Lang) : undefined);

export function systemLang(preferite: readonly string[] = navigator.languages ?? [navigator.language]): Lang {
  return valida(preferite[0]?.toLowerCase().split("-")[0]) ?? "en";
}

function iniziale(): Lang {
  // La demo sul sito e il manuale chiedono una lingua precisa con ?lingua=fr.
  const chiesta = valida(new URLSearchParams(location.search).get("lingua"));
  if (chiesta) return chiesta;
  try {
    return valida(localStorage.getItem(KEY)) ?? systemLang();
  } catch {
    return systemLang();
  }
}

const corrente: Lang = iniziale();
document.documentElement.lang = corrente;

export const lang = () => corrente;

/** Sostituisce {0}, {1}… con i valori, in un solo passaggio. */
export const riempi = (testo: string, valori: unknown[]) => testo.replace(/\{(\d+)\}/g, (x, n) => (n in valori ? String(valori[+n]) : x));

/** Testo nella lingua attiva: t("comune.versione", "1.0"). */
export const t = (chiave: Chiave, ...valori: unknown[]) => riempi(LINGUE[corrente].testi[chiave], valori);

/** Cambia lingua e ricarica l'interfaccia. */
export function setLang(l: Lang) {
  localStorage.setItem(KEY, l);
  const u = new URL(location.href);
  if (u.searchParams.has("lingua")) {
    u.searchParams.set("lingua", l);
    history.replaceState(null, "", u);
  }
  location.reload();
}

/** Locale per numeri e date. */
export const locale = () => LINGUE[corrente].locale;
export const paginaSito = () => `https://wolmuti.com/${LINGUE[corrente].pagina}/`;
