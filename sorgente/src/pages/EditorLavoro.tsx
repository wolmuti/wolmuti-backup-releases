import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { t } from "../i18n";
import { api, errMsg, scegliCartella, scegliFile, type Disco, type Frequenza, type Lavoro, type Tipo } from "../lib/api";
import { AccessoDisco } from "../components/AccessoDisco";
import { Icona, type NomeIcona } from "../components/Icona";
import { SceltaDischi } from "../components/SceltaDischi";
import { ErrorBox, nomeTipo } from "../components/ui";
import { useStato } from "../session";

type Origine = "file" | "computer" | "dischi";

const nuovo = (os: string): Lavoro => ({
  id: "", nome: "", origine: "file", sorgenti: [], dischi: [], computer: false, escludi_nuovi: true, esclusioni: ["*.tmp", "~$*", "Thumbs.db", ".DS_Store", "node_modules", ...(os === "macos" ? [".Trash", "Caches"] : [])], destinazione: "", rete_utente: "", tipo: "incrementale",
  full_ogni: 14, conserva: 3, cifrato: false, immutabile: 0, compressione: 1, verifica: true, vss: false, prima: "", dopo: "", notifica: "sempre",
  pianificazione: { attiva: true, frequenza: "giornaliera", ora: "21:00", giorni: [1, 2, 3, 4, 5], giorno_mese: 1, ogni_ore: 4, ogni_minuti: 0 },
});

const durata = (minuti: number) => minuti >= 2880 ? t("editorlavoro.giorni", Math.round(minuti / 1440)) : minuti >= 120 ? t("editorlavoro.ore", Math.round(minuti / 60)) : t("editorlavoro.minuti", minuti);

/** Barre che mostrano quanto occupa ogni backup nel tempo con ciascun metodo. */
const barre: Record<Tipo, number[]> = { full: [30, 30, 30, 30, 30], incrementale: [30, 6, 5, 7, 5], differenziale: [30, 6, 11, 17, 22] };

export default function EditorLavoro() {
  const { id = "nuovo" } = useParams();
  const { stato } = useStato();
  const vai = useNavigate();
  const [q] = useSearchParams();
  const intero = q.get("origine") === "computer";
  const [l, setL] = useState<Lavoro>();
  const [eraCifrato, setEraCifrato] = useState(false);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [pwRete, setPwRete] = useState("");
  const [dischi, setDischi] = useState<Disco[]>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id === "nuovo") setL(intero ? { ...nuovo(stato.os), nome: t("demo.intero_computer"), origine: "disco", computer: true } : nuovo(stato.os));
    else api.lavori().then((v) => { const x = v.find((y) => y.lavoro.id === id)?.lavoro; if (x) { setL(x); setEraCifrato(x.cifrato); } }).catch((e) => setError(errMsg(e)));
  }, [id, intero, stato.os]);
  const suDischi = l?.origine === "disco", destinazione = l?.destinazione ?? "";
  useEffect(() => {
    if (!suDischi) return;
    const i = setTimeout(() => api.dischi(destinazione).then(setDischi).catch((e) => setError(errMsg(e))), 200);
    return () => clearTimeout(i);
  }, [suDischi, destinazione]);
  if (!l) return <ErrorBox error={error} />;

  const set = (x: Partial<Lavoro>) => setL({ ...l, ...x });
  const p = l.pianificazione;
  const setP = (x: Partial<Lavoro["pianificazione"]>) => set({ pianificazione: { ...p, ...x } });
  const minuti = p.frequenza === "oraria" ? p.ogni_minuti || p.ogni_ore * 60 : 0;
  // Con backup fitti un completo ogni 14 sarebbe continuo: in un backup nuovo se ne propone circa uno alla settimana, e un'email solo se qualcosa va storto.
  const setOgni = (x: Partial<Lavoro["pianificazione"]>) => {
    const n = { ...p, ...x }, m = n.frequenza === "oraria" ? n.ogni_minuti || n.ogni_ore * 60 : 0;
    set({ pianificazione: n, ...(l.id ? {} : { full_ogni: m ? Math.min(168, Math.ceil(10080 / m)) : 14, notifica: m ? "problemi" : "sempre" }) });
  };
  const aggiungi = (v: string[]) => set({ sorgenti: [...new Set([...l.sorgenti, ...v])] });

  const origine: Origine = l.origine === "file" ? "file" : l.computer ? "computer" : "dischi";
  const scegliOrigine = (k: Origine) => set({ origine: k === "file" ? "file" : "disco", computer: k === "computer", sorgenti: [], dischi: [] });
  const origini: [Origine, NomeIcona, string, string][] = [
    ["file", "cartella", t("editorlavoro.cartelle_e_file"), t("editorlavoro.scegli_tu_cosa_copiare_recuperi")],
    ["computer", "computer", t("demo.intero_computer"), t("editorlavoro.tutti_i_dischi_sistema_e")],
    ["dischi", "disco", t("editorlavoro.dischi_o_partizioni"), t("editorlavoro.uno_o_piu_dischi_interi")],
  ];

  const salva = async () => {
    setError("");
    if (l.cifrato && !eraCifrato && pw.length < 8) return setError(t("editorlavoro.la_password_deve_avere_almeno"));
    if (l.cifrato && !eraCifrato && pw !== pw2) return setError(t("editorlavoro.le_due_password_non_coincidono"));
    setBusy(true);
    try {
      await api.salvaLavoro({ ...l, esclusioni: l.esclusioni.map((x) => x.trim()).filter(Boolean) }, pw, pwRete);
      vai("/lavori");
    } catch (e) { setError(errMsg(e)); } finally { setBusy(false); }
  };

  const tipi: [Tipo, string][] = [
    ["full", t("editorlavoro.copia_tutto_ogni_volta_il")],
    ["incrementale", t("editorlavoro.copia_solo_cio_che_e")],
    ["differenziale", t("editorlavoro.copia_cio_che_e_cambiato")],
  ];
  const giorni = t("editorlavoro.lun_mar_mer_gio_ven").split(" ");

  return (
    <>
      <div className="head"><h1>{l.id ? t("editorlavoro.modifica_backup") : t("editorlavoro.nuovo_backup")}</h1></div>

      <div className="panel">
        <h2>{t("editorlavoro.cosa_salvare")}</h2>
        <label className="field" style={{ maxWidth: 420 }}>{t("editorlavoro.nome_del_backup")}<input value={l.nome} disabled={!!l.id} onChange={(e) => set({ nome: e.target.value })} placeholder={t("demo.documenti_ufficio")} /></label>
        <div className="types" style={{ margin: "16px 0 14px" }}>
          {origini.map(([k, i, titolo, d]) => (
            <label key={k} className={`type ${origine === k ? "on" : ""} ${(l.id || stato.os === "macos") && origine !== k ? "off" : ""}`}>
              <input type="radio" name="origine" checked={origine === k} disabled={!!l.id || (stato.os === "macos" && k !== "file")} onChange={() => scegliOrigine(k)} />
              <Icona nome={i} /><strong>{titolo}</strong><span className="small muted">{d}</span>
            </label>
          ))}
        </div>
        {stato.os === "macos" && !l.id && <p className="small muted" style={{ marginTop: 0 }}>{t("editorlavoro.su_mac_si_salvano_cartelle")}</p>}
        {l.origine === "file" ? (
          <>
            <ul className="list">
              {l.sorgenti.map((s) => <li key={s}><span className="path">{s}</span><button onClick={() => set({ sorgenti: l.sorgenti.filter((x) => x !== s) })}>{t("sceltadischi.togli")}</button></li>)}
            </ul>
            <div className="row" style={{ marginTop: 10 }}>
              <button onClick={async () => { const c = await scegliCartella(t("editorlavoro.cartella_da_salvare")); if (c) aggiungi([c]); }}>{t("editorlavoro.aggiungi_cartella")}</button>
              <button onClick={async () => aggiungi(await scegliFile(t("editorlavoro.file_da_salvare")))}>{t("editorlavoro.aggiungi_singoli_file")}</button>
            </div>
            <label className="field" style={{ marginTop: 14 }}>{t("editorlavoro.escludi_uno_per_riga_nome")}
              <textarea rows={3} value={l.esclusioni.join("\n")} onChange={(e) => set({ esclusioni: e.target.value.split("\n") })} />
            </label>
            {stato.os === "windows" && (
              <label className="check"><input type="checkbox" checked={l.vss} onChange={(e) => set({ vss: e.target.checked })} />
                {t("editorlavoro.copia_anche_i_file_aperti")}</label>
            )}
          </>
        ) : <SceltaDischi l={l} set={set} dischi={dischi} />}
      </div>

      <AccessoDisco />

      <div className="panel">
        <h2>{t("editorlavoro.dove_e_come")}</h2>
        <label className="field">{t("editorlavoro.destinazione_disco_esterno_nas_o")}
          <span className="row" style={{ flexWrap: "nowrap" }}>
            <input value={l.destinazione} disabled={!!l.id} onChange={(e) => set({ destinazione: e.target.value })} />
            {!l.id && <button onClick={async () => { const c = await scegliCartella(t("editorlavoro.destinazione")); if (c) set({ destinazione: await api.percorsoRete(c) }); }}>{t("editorlavoro.scegli")}</button>}
          </span>
        </label>
        {stato.os === "windows" && !stato.portatile && l.destinazione.startsWith("\\\\") && (
          <>
            <div className="grid" style={{ marginTop: 10 }}>
              <label className="field s2">{t("editorlavoro.utente_del_nas_o_della")}<input autoComplete="off" value={l.rete_utente} onChange={(e) => set({ rete_utente: e.target.value })} /></label>
              <label className="field s2">{t("editorlavoro.password_di_rete")}<input type="password" autoComplete="new-password" value={pwRete} placeholder={l.id && l.rete_utente ? t("editorlavoro.gia_salvata") : ""} onChange={(e) => setPwRete(e.target.value)} /></label>
            </div>
            <p className="small muted" style={{ margin: "6px 0 0" }}>{t("editorlavoro.servono_al_servizio_per_raggiungere")}</p>
          </>
        )}
        <div className="types" style={{ marginTop: 14 }}>
          {tipi.map(([k, d]) => (
            <label key={k} className={`type ${l.tipo === k ? "on" : ""}`}>
              <input type="radio" name="tipo" checked={l.tipo === k} onChange={() => set({ tipo: k })} />
              <span className="blocks" aria-hidden>{barre[k].map((h, i) => <i key={i} style={{ height: h }} />)}</span>
              <strong>{nomeTipo(k)}</strong><span className="small muted">{d}</span>
            </label>
          ))}
        </div>
        <div className="grid" style={{ marginTop: 14 }}>
          {l.tipo !== "full" && <label className="field">{t("editorlavoro.rifai_un_completo_ogni_backup")}<input type="number" min={1} value={l.full_ogni} onChange={(e) => set({ full_ogni: Math.max(1, +e.target.value) })} /></label>}
          <label className="field">{t("editorlavoro.completi_da_tenere_0_tutti")}<input type="number" min={0} value={l.conserva} onChange={(e) => set({ conserva: Math.max(0, +e.target.value) })} /></label>
          <label className="field">{t("editorlavoro.compressione")}
            <select value={l.compressione} onChange={(e) => set({ compressione: +e.target.value })}><option value={0}>{t("editorlavoro.nessuna")}</option><option value={1}>{t("editorlavoro.rapida")}</option><option value={2}>{t("editorlavoro.massima")}</option></select>
          </label>
        </div>
        <label className="check"><input type="checkbox" checked={l.verifica} onChange={(e) => set({ verifica: e.target.checked })} />{t("editorlavoro.rileggi_e_controlla_i_dati")}</label>
        <label className="check"><input type="checkbox" checked={l.immutabile > 0} onChange={(e) => set({ immutabile: e.target.checked ? 30 : 0 })} />
          <span>{t("editorlavoro.backup_immutabili_non_si_possono")}</span></label>
        {l.immutabile > 0 && (
          <div style={{ margin: "4px 0 10px 24px" }}>
            <label className="field" style={{ maxWidth: 220 }}>{t("editorlavoro.protetti_per_giorni")}<input type="number" min={1} max={3650} value={l.immutabile} onChange={(e) => set({ immutabile: Math.min(3650, Math.max(1, +e.target.value)) })} /></label>
            <p className="small muted" style={{ margin: "6px 0 0" }}>{t("editorlavoro.occupano_piu_spazio_un_amministratore")}</p>
          </div>
        )}
        <label className="check"><input type="checkbox" checked={l.cifrato} disabled={!!l.id} onChange={(e) => set({ cifrato: e.target.checked })} />{t("editorlavoro.cripta_il_backup_con_una")}</label>
        {l.cifrato && l.id && (
          <label className="field" style={{ maxWidth: 420 }}>{t("editorlavoro.password_solo_se_il_programma")}<input type="password" autoComplete="off" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        )}
        {l.cifrato && !l.id && (
          <>
            <div className="grid">
              <label className="field s2">{t("editorlavoro.password")}<input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
              <label className="field s2">{t("editorlavoro.ripeti_la_password")}<input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></label>
            </div>
            <p className="small"><strong>{t("editorlavoro.senza_questa_password_nessuno_nemmeno")}</strong></p>
          </>
        )}
      </div>

      <div className="panel">
        <h2>{t("cronologia.quando")}</h2>
        <label className="check"><input type="checkbox" checked={p.attiva} onChange={(e) => setP({ attiva: e.target.checked })} />{t("editorlavoro.esegui_automaticamente_anche_con_il")}</label>
        {p.attiva && (
          <>
            <div className="grid" style={{ marginTop: 8 }}>
              <label className="field">{t("editorlavoro.frequenza")}
                <select value={p.frequenza === "oraria" && p.ogni_minuti ? "minuti" : p.frequenza} onChange={(e) => setOgni(e.target.value === "minuti" ? { frequenza: "oraria", ogni_minuti: 30 } : { frequenza: e.target.value as Frequenza, ogni_minuti: 0 })}>
                  <option value="minuti">{t("editorlavoro.ogni_tot_minuti")}</option><option value="oraria">{t("editorlavoro.ogni_tot_ore")}</option><option value="giornaliera">{t("editorlavoro.ogni_giorno")}</option>
                  <option value="settimanale">{t("editorlavoro.giorni_scelti")}</option><option value="mensile">{t("editorlavoro.ogni_mese")}</option>
                </select>
              </label>
              {p.frequenza === "oraria" && p.ogni_minuti ? <label className="field">{t("editorlavoro.ogni_quanti_minuti_da_5")}<input type="number" min={5} max={1439} step={5} value={p.ogni_minuti} onChange={(e) => setOgni({ ogni_minuti: Math.min(1439, Math.max(1, +e.target.value)) })} onBlur={() => p.ogni_minuti < 5 && setOgni({ ogni_minuti: 5 })} /></label>
                : p.frequenza === "oraria" ? <label className="field">{t("editorlavoro.ogni_quante_ore")}<input type="number" min={1} max={23} value={p.ogni_ore} onChange={(e) => setOgni({ ogni_ore: Math.min(23, Math.max(1, +e.target.value)) })} /></label>
                : <label className="field">{t("editorlavoro.ora")}<input type="time" value={p.ora} onChange={(e) => e.target.value && setP({ ora: e.target.value })} /></label>}
              {p.frequenza === "mensile" && <label className="field">{t("editorlavoro.giorno_del_mese")}<input type="number" min={1} max={28} value={p.giorno_mese} onChange={(e) => setP({ giorno_mese: Math.min(28, Math.max(1, +e.target.value)) })} /></label>}
              {p.frequenza === "settimanale" && (
                <div className="field s2"><span className="small muted">{t("editorlavoro.giorni_2")}</span><div className="days">
                  {giorni.map((g, i) => <button key={g} aria-pressed={p.giorni.includes(i + 1)} className={p.giorni.includes(i + 1) ? "on" : ""} onClick={() => setP({ giorni: p.giorni.includes(i + 1) ? p.giorni.filter((x) => x !== i + 1) : [...p.giorni, i + 1].sort() })}>{g}</button>)}
                </div></div>
              )}
            </div>
            <p className="small muted">{minuti > 0 && l.tipo !== "full" ? t("editorlavoro.con_un_completo_ogni_backup", l.full_ogni, durata(l.full_ogni * minuti))
              : t("editorlavoro.se_a_quell_ora_il")}</p>
          </>
        )}
        <div className="grid" style={{ marginTop: 8 }}>
          <label className="field s2">{t("editorlavoro.avvisami_via_email")}
            <select value={l.notifica} onChange={(e) => set({ notifica: e.target.value as Lavoro["notifica"] })}>
              <option value="sempre">{t("editorlavoro.dopo_ogni_backup")}</option><option value="problemi">{t("editorlavoro.solo_se_c_e_un")}</option><option value="mai">{t("editorlavoro.mai")}</option>
            </select>
          </label>
        </div>
        <details style={{ marginTop: 14 }}>
          <summary>{t("editorlavoro.comandi_prima_e_dopo_il")}</summary>
          <div className="grid" style={{ marginTop: 10 }}>
            <label className="field s2">{t("editorlavoro.prima_es_esporta_un_database")}<input value={l.prima} onChange={(e) => set({ prima: e.target.value })} /></label>
            <label className="field s2">{t("editorlavoro.dopo")}<input value={l.dopo} onChange={(e) => set({ dopo: e.target.value })} /></label>
          </div>
        </details>
      </div>

      <ErrorBox error={error} />
      <div className="row"><button className="primary" disabled={busy || !l.nome.trim() || (origine === "file" ? !l.sorgenti.length : origine === "dischi" && !l.dischi.length) || !l.destinazione} onClick={salva}>{t("editorlavoro.salva_backup")}</button><button onClick={() => vai("/lavori")}>{t("editorlavoro.annulla")}</button></div>
    </>
  );
}
