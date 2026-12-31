// Dati inventati: servono alla demo sul sito e alle schermate del manuale. Nel programma installato non vengono mai usati.
import { t } from "../i18n";
import { version } from "../../package.json";
import { DENTRO } from "./api";
import type { Disco, Esecuzione, Lavoro, LavoroStato, Punto, Segnalazione, Tipo, Voce } from "./api";

const DOC = t("demo.c_utenti_ufficio_documenti");
const CONT = t("demo.c_contabilita");
const PC = t("demo.pc_ufficio");
const giorno = (n: number, h = 21, m = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};
const GB = 1e9;

const base: Lavoro = {
  id: "documenti", nome: t("demo.documenti_ufficio"), origine: "file", sorgenti: [DOC, CONT], dischi: [], computer: false, escludi_nuovi: true, esclusioni: ["*.tmp", "node_modules"],
  destinazione: "E:\\Backup", rete_utente: "", tipo: "incrementale", full_ogni: 14, conserva: 3, cifrato: true, immutabile: 30, compressione: 1, verifica: true, vss: true, prima: "", dopo: "", notifica: "sempre",
  pianificazione: { attiva: true, frequenza: "giornaliera", ora: "21:00", giorni: [1, 2, 3, 4, 5], giorno_mese: 1, ogni_ore: 4, ogni_minuti: 0 },
};
const esec = (l: Lavoro, n: number, tipo: Tipo, esito: Esecuzione["esito"], scritti: number, messaggi: string[] = []): Esecuzione => ({
  id: `${l.id}-${n}`, lavoro: l.id, nome: l.nome, operazione: "backup", tipo, punto: `p${n}`, inizio: giorno(n), fine: giorno(n, 21, 6), esito,
  file: 48210, file_copiati: tipo === "full" ? 48210 : 312, byte: 86.4 * GB, byte_scritti: scritti, messaggi,
});
const foto = { ...base, id: "foto", nome: t("demo.foto_e_video"), sorgenti: [t("demo.d_foto")], destinazione: "\\\\NAS\\backup", tipo: "differenziale" as Tipo, cifrato: false, pianificazione: { ...base.pianificazione, frequenza: "settimanale" as const, giorni: [6], ora: "13:00" } };
const pst = { ...base, id: "posta", nome: t("demo.posta_elettronica"), sorgenti: [t("demo.cartella_posta")], tipo: "full" as Tipo };

const parte = (id: string, nome: string, byte: number, sistema = false, archivio = false) => ({ id, percorso: id, nome, byte, sistema, archivio });
const dischi: Disco[] = [
  { ...parte("d0", t("demo.disco_0"), 500e9, true), esterno: false, partizioni: [parte("p1", "EFI", 1e8, true), parte("p2", "C: · Windows", 498e9, true), parte("p3", t("demo.ripristino_di_windows"), 1e9)] },
  { ...parte("d1", t("demo.disco_1"), 1e12), esterno: false, partizioni: [parte("p4", t("demo.d_archivio"), 1e12)] },
  { ...parte("d2", t("demo.disco_2"), 2e12, false, true), esterno: true, partizioni: [parte("p5", "E: · BACKUP", 2e12, false, true)] },
];

let lavori: LavoroStato[] = [
  { lavoro: base, archivio: `E:\\Backup\\${PC}\\${base.nome}`, ultimo: esec(base, 1, "incrementale", "ok", 0.42 * GB), prossimo: giorno(0), in_ritardo: false },
  { lavoro: foto, archivio: `\\\\NAS\\backup\\${PC}\\${foto.nome}`, ultimo: esec(foto, 5, "differenziale", "ok", 6.1 * GB), prossimo: giorno(-2, 13), in_ritardo: false },
  { lavoro: pst, archivio: `E:\\Backup\\${PC}\\${pst.nome}`, ultimo: esec(pst, 1, "full", "avvisi", 11.8 * GB, [t("demo.non_copiato_posta")]), prossimo: giorno(0, 21, 30), in_ritardo: false },
];

const punti: Punto[] = [0, 1, 2, 3, 4, 5, 6].map((i) => ({
  id: `p${i}`, tipo: i === 6 ? "full" : "incrementale", data: giorno(i + 1), file: 48210 - i * 12, byte: 86.4 * GB - i * 1e8,
  byte_scritti: i === 6 ? 61.2 * GB : (0.42 + i * 0.13) * GB, dipende: i === 6 ? [] : Array.from({ length: 6 - i }, (_, k) => `p${i + k + 1}`), computer: PC, protetto_fino: giorno(i - 29),
}));

const albero: Record<string, Voce[]> = {
  "": [[DOC, true, 71e9], [CONT, true, 15e9]].map(([p, c, b]) => ({ percorso: p as string, nome: p as string, cartella: c as boolean, byte: b as number, modificato: giorno(1), immagine: "" as const })),
  [DOC]: [[t("demo.clienti"), true, 41e9], [t("demo.contratti"), true, 2.1e9], [t("demo.listini"), true, 0.8e9], [t("demo.preventivo"), false, 184320], [t("demo.bilancio_2026_xlsx"), false, 942080], [t("demo.planimetria_sede_pdf"), false, 7340032]].map(([n, c, b]) => ({ percorso: `${DOC}\\${n}`, nome: n as string, cartella: c as boolean, byte: b as number, modificato: giorno(3, 10, 24), immagine: "" as const })),
};

// Schermata del manuale: "?dentro=1" apre da solo le cartelle fino ai documenti.
if (new URLSearchParams(location.search).has("dentro")) {
  [0, 1, 1, 0].forEach((n, i) => setTimeout(() => document.querySelectorAll<HTMLElement>("td.path .link")[n]?.click(), 600 * (i + 1)));
  setTimeout(() => document.querySelectorAll<HTMLElement>("td input").forEach((x, i) => i && x.click()), 3000);
}

// "?clona=1" sceglie da solo i due dischi.
if (new URLSearchParams(location.search).has("clona")) {
  setTimeout(() => document.querySelector<HTMLElement>("input[name=da]")?.click(), 700);
  setTimeout(() => document.querySelectorAll<HTMLElement>("input[name=a]")[1]?.click(), 1200);
}

/** Contenuto di un disco salvato, per le schermate del manuale. */
function dentro(dove: string): Voce[] {
  const v = (nome: string, cartella: boolean, byte: number): Voce => ({ percorso: `${dove}${dove.includes(DENTRO) ? "/" : DENTRO}${nome}`, nome, cartella, byte, modificato: giorno(3, 10, 24), immagine: "" });
  if (!dove.includes(DENTRO)) return [v(t("demo.partizione_1_fat"), true, 0.1 * GB), v(t("demo.partizione_2_windows_ntfs"), true, 475 * GB)];
  if (!dove.includes("/")) return [v("Program Files", true, 0), v("Users", true, 0), v("Windows", true, 0)];
  if (dove.endsWith("Users")) return [v("Office", true, 0), v("Public", true, 0)];
  return [v(t("demo.contratti"), true, 0), v(t("demo.bilancio_2026_xlsx"), false, 942080), v(t("demo.preventivo"), false, 184320)];
}

// Nella demo i pulsanti funzionano davvero, ma solo in memoria: nessun file viene letto o scritto.
const nuove: Esecuzione[] = [];
let corsa: { e: Esecuzione; da: number } | null = null;
let accettate = !new URLSearchParams(location.search).has("condizioni");
const DURATA = 6000;
const avvia = (e: Esecuzione) => { corsa = { e: { ...e, id: `d${Date.now()}`, inizio: new Date().toISOString() }, da: Date.now() }; };
function avanza() {
  if (!corsa) return { attivo: false };
  const { e, da } = corsa;
  const k = (Date.now() - da) / DURATA;
  if (k < 1) return { attivo: true, lavoro: e.lavoro, nome: e.nome, operazione: e.operazione, fase: e.operazione === "verifica" ? "verifica" : e.operazione === "ripristino" ? "ripristino" : "copia", file_corrente: `${DOC}\\${t("demo.bilancio_2026_xlsx")}`, file: Math.round(312 * k), file_totali: 312, byte: 0.42 * GB * k, byte_totali: 0.42 * GB };
  const fatto = { ...e, fine: new Date().toISOString() };
  nuove.unshift(fatto);
  if (e.operazione === "backup") lavori = lavori.map((l) => (l.lavoro.id === e.lavoro ? { ...l, ultimo: fatto, in_ritardo: false } : l));
  corsa = null;
  return { attivo: false };
}

export function demo(cmd: string, a: Record<string, unknown>): unknown {
  const q = new URLSearchParams(location.search);
  switch (cmd) {
    case "stato":
      return { versione: version, os: q.has("mac") ? "macos" : "windows", accesso_disco: !q.has("mac"), portatile: false, amministratore: true, condizioni_accettate: accettate, condizioni_cambiate: q.get("condizioni") === "2", statistiche_uso: false, statistiche_installazione: true, cartella_dati: "C:\\ProgramData\\Universal Backup", registro: "C:\\ProgramData\\Universal Backup\\universal-backup.log", computer: PC, servizio: "attivo", solo_con_accesso: [], avvio_automatico: true, chiudi_esce: false };
    case "lavori": return lavori;
    case "cronologia": return [...nuove, ...[1, 2, 3, 4, 5, 6, 7].flatMap((n) => [esec(base, n, n === 7 ? "full" : "incrementale", n === 4 ? "errore" : "ok", n === 7 ? 61 * GB : n * 0.2 * GB, n === 4 ? [t("demo.destinazione_e_backup_non_raggiungibile")] : [])]).concat(lavori.filter((l) => l.lavoro.id === "foto" || l.lavoro.id === "posta").map((l) => l.ultimo!))];
    case "progresso":
      return !q.has("corsa") ? avanza() : { attivo: true, lavoro: "foto", nome: t("demo.foto_e_video"), operazione: "backup", fase: "copia", file_corrente: t("demo.d_foto_2026_estate_img"), file: 1284, file_totali: 2010, byte: 3.9 * GB, byte_totali: 6.1 * GB };
    case "apri_archivio": if (String(a.percorso).includes("Computer")) return { percorso: a.percorso, nome: t("demo.intero_computer"), origine: "disco", cifrato: true, bloccato: false, punti };
      return { percorso: a.percorso, nome: t("demo.documenti_ufficio"), origine: "file", cifrato: true, bloccato: false, punti };
    case "accetta_condizioni": accettate = true; return null;
    case "avvia_backup": { const l = lavori.find((x) => x.lavoro.id === a.id)!.lavoro; avvia(esec(l, 0, (a.tipo as Tipo) ?? l.tipo, "ok", 0.42 * GB)); return null; }
    case "annulla": corsa = null; return null;
    case "ripristina": case "scrivi_immagine": avvia({ ...esec(base, 0, "full", "ok", 0), operazione: "ripristino", tipo: "" }); return null;
    case "verifica": avvia({ ...esec(base, 0, "full", "ok", 0), operazione: "verifica", tipo: "" }); return null;
    case "clona": avvia({ ...esec(base, 0, "full", "ok", 500 * GB), nome: t("demo.disco_0"), operazione: "clonazione", tipo: "" }); return null;
    case "elimina_lavoro": lavori = lavori.filter((l) => l.lavoro.id !== a.id); return null;
    case "salva_lavoro": {
      const l = { ...(a.lavoro as Lavoro) };
      l.id ||= `n${Date.now()}`;
      const nuovo: LavoroStato = { lavoro: l, archivio: `${l.destinazione}\\${PC}\\${l.nome}`, ultimo: lavori.find((x) => x.lavoro.id === l.id)?.ultimo ?? null, prossimo: l.pianificazione.attiva ? giorno(0) : null, in_ritardo: false };
      lavori = [...lavori.filter((x) => x.lavoro.id !== l.id), nuovo];
      return l.id;
    }
    case "crea_kit": return `${a.cartella}\\Wolmuti Backup kit - ${PC}`;
    case "feedback_testo": { const s = a.segnalazione as Segnalazione; return { oggetto: `[Wolmuti Backup ${version} BETA] ${s.tipo}`, testo: s.messaggio }; }
    case "percorso_rete": return a.percorso;
    case "elenca": if (String(a.percorso).includes("Computer") && a.cartella) return dentro(String(a.cartella));
      if (String(a.percorso).includes("Computer")) return dischi.slice(0, 2).map((d) => ({ percorso: d.percorso, nome: d.nome, cartella: false, byte: d.byte, modificato: giorno(1), immagine: "disco" }));
      return albero[a.cartella as string] ?? [];
    case "cerca": return [Object.values(albero).flat().filter((v) => v.nome.toLowerCase().includes(String(a.testo).toLowerCase())), true];
    case "smtp_leggi": return { attivo: true, server: "smtp.example.com", porta: 587, sicurezza: "starttls", utente: "backup@example.com", password: "", password_salvata: true, mittente: "backup@example.com", destinatari: "office@example.com", notifica_desktop: true };
    case "dischi": return dischi;
    case "feedback_invia": return 1;
    case "registro_leggi": return "";
    case "cerca_aggiornamento": return null;
    default: return null;
  }
}
