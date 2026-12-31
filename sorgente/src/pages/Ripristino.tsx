import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { t } from "../i18n";
import { conferma } from "../components/conferma";
import { DENTRO, api, errMsg, scegliCartella, type Archivio, type Disco, type LavoroStato, type Partizione, type Voce } from "../lib/api";
import { InCorso } from "../components/InCorso";
import { ErrorBox, Notice, TipoBadge, dataOra, dim, num, quando } from "../components/ui";

/** Percorso da mostrare: dentro un disco si toglie il numero interno della partizione. */
const leggibile = (p: string) => (p.includes(DENTRO) ? p.split(DENTRO)[1].replace(/^\d+/, "") : p);

export default function Ripristino() {
  const [q, setQ] = useSearchParams();
  const percorso = q.get("archivio") ?? "";
  const [lavori, setLavori] = useState<LavoroStato[]>([]);
  const [arch, setArch] = useState<Archivio>();
  const [pw, setPw] = useState("");
  const [punto, setPunto] = useState("");
  const [dir, setDir] = useState<{ percorso: string; nome: string }[]>([]);
  const [voci, setVoci] = useState<Voce[]>([]);
  const [testo, setTesto] = useState("");
  const [parziale, setParziale] = useState(false);
  const [cerco, setCerco] = useState(false);
  const [sel, setSel] = useState<Voce[]>([]);
  const [dest, setDest] = useState("");
  const [conflitto, setConflitto] = useState("rinomina");
  const [dischi, setDischi] = useState<Disco[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => { api.lavori().then(setLavori).catch((e) => setError(errMsg(e))); }, []);
  const apri = useCallback((p: string, password: string) => {
    setError("");
    api.archivio(p, password).then((a) => { setArch(a); if (!a.bloccato) setPunto(a.punti[0]?.id ?? ""); }).catch((e) => setError(errMsg(e)));
  }, []);
  useEffect(() => { setArch(undefined); setSel([]); setDir([]); setPunto(""); setVoci([]); setTesto(""); if (percorso) apri(percorso, ""); }, [percorso, apri]);
  useEffect(() => {
    if (!punto) return;
    // Dentro un disco una ricerca può durare diversi secondi: la risposta di una ricerca superata si scarta.
    let vale = true;
    const i = setTimeout(() => {
      const qui = dir[dir.length - 1]?.percorso ?? "", cerca = testo.trim();
      const r = cerca.length > 1 ? api.cerca(percorso, punto, qui, cerca) : api.elenca(percorso, punto, qui).then((v): [Voce[], boolean] => [v, true]);
      setCerco(true); setError("");
      r.then(([v, tutto]) => { if (vale) { setVoci(v); setParziale(!tutto); } }).catch((e) => { if (vale) { setVoci([]); setError(errMsg(e)); } }).finally(() => { if (vale) setCerco(false); });
    }, testo ? 400 : 0);
    return () => { vale = false; clearTimeout(i); };
  }, [percorso, punto, dir, testo]);

  const disco = arch?.origine === "disco";
  // Dentro un disco si scelgono file e cartelle; fuori, il disco intero da riscrivere.
  const dentro = disco && (dir.length > 0 || testo.trim().length > 1);
  const immagine = disco && !dentro;
  useEffect(() => { setSel([]); }, [dentro]);
  useEffect(() => { if (disco) api.dischi(percorso).then(setDischi).catch(() => {}); }, [disco, percorso]);
  const daScrivere = sel.length === 1 ? sel[0] : voci.length === 1 ? voci[0] : undefined;
  // Un disco si scrive su un disco, una partizione su una partizione.
  const bersagli: Partizione[] = !daScrivere ? [] : daScrivere.immagine === "partizione" ? dischi.flatMap((d) => d.partizioni.map((p) => ({ ...p, nome: `${d.nome}, ${p.nome}` }))) : dischi;
  const scriviSu = async (d: Partizione) => {
    if (!daScrivere) return;
    setError(""); setNotice("");
    if (await conferma(t("ripristino.tutto_il_contenuto_di_verra", d.nome, dim(d.byte), daScrivere.nome), t("ripristino.cancella_e_scrivi_qui")))
      api.scriviImmagine(percorso, punto, daScrivere.percorso, d.percorso).then(() => setNotice(t("ripristino.scrittura_avviata_non_spegnere_il"))).catch((e) => setError(errMsg(e)));
  };
  const scelto = arch?.punti.find((p) => p.id === punto);
  const tutto = !sel.length;
  const ripristina = async () => {
    setError(""); setNotice("");
    let dove = dest;
    if (dentro && !dove) {
      dove = (await scegliCartella(t("ripristino.dove_ripristinare"))) ?? "";
      if (!dove) return;
      setDest(dove);
    }
    if (!dove && conflitto === "sovrascrivi" && !(await conferma(t("ripristino.i_file_attuali_verranno_sostituiti"), t("lavori.ripristina")))) return;
    api.ripristina({ percorso, punto, selezione: sel.map((v) => v.percorso), destinazione: dove, conflitto })
      .then(() => setNotice(t("ripristino.ripristino_avviato_l_esito_compare"))).catch((e) => setError(errMsg(e)));
  };
  const cambia = (v: Voce) => setSel((s) => (s.some((x) => x.percorso === v.percorso) ? s.filter((x) => x.percorso !== v.percorso) : [...s, v]));

  return (
    <>
      <div className="head">
        <h1>{t("comune.ripristino")}</h1><span className="spacer" />
        <select aria-label={t("ripristino.archivio")} style={{ width: 260 }} value={lavori.some((l) => l.archivio === percorso) ? percorso : ""} onChange={(e) => setQ(e.target.value ? { archivio: e.target.value } : {})}>
          <option value="">{percorso && !lavori.some((l) => l.archivio === percorso) ? percorso : t("ripristino.scegli_un_backup")}</option>
          {lavori.map((l) => <option key={l.archivio} value={l.archivio}>{l.lavoro.nome}</option>)}
        </select>
        <button onClick={async () => { const c = await scegliCartella(t("ripristino.cartella_del_backup")); if (c) setQ({ archivio: c }); }}>{t("ripristino.apri_da_disco")}</button>
      </div>
      <ErrorBox error={error} /><Notice>{notice}</Notice><InCorso />
      {!percorso && <div className="panel empty">{t("ripristino.scegli_un_backup_oppure_apri")}</div>}
      {arch?.bloccato && (
        <div className="panel">
          <h2>{t("ripristino.questo_backup_e_protetto_da")}</h2>
          <form className="row" onSubmit={(e) => { e.preventDefault(); apri(percorso, pw); }}>
            <input type="password" aria-label={t("editorlavoro.password")} autoFocus style={{ maxWidth: 300 }} value={pw} onChange={(e) => setPw(e.target.value)} /><button className="primary">{t("impostazioni.apri")}</button>
          </form>
        </div>
      )}
      {arch && !arch.bloccato && (
        <div className="restore">
          <div className="panel" style={{ padding: 10 }}>
            <ul className="points">
              {arch.punti.map((p) => (
                <li key={p.id} className={p.tipo}><button className={p.id === punto ? "on" : ""} onClick={() => { setPunto(p.id); setSel([]); setDir([]); }}>
                  <strong>{quando(p.data)}</strong><br /><TipoBadge tipo={p.tipo} /> <span className="small muted">{dim(p.byte_scritti)}</span>
                </button></li>
              ))}
              {!arch.punti.length && <li className="empty">{t("ripristino.nessun_backup_in_questa_cartella")}</li>}
            </ul>
          </div>
          {scelto && (
            <div>
              <div className="panel">
                <div className="row">
                  <div><h2 style={{ margin: 0 }}>{disco ? t("ripristino.dischi_al") : t("ripristino.file_al")} {dataOra(scelto.data)}</h2><span className="small muted">{!disco && <>{num(scelto.file)} {t("ripristino.file")}, </>}{dim(scelto.byte)} · {scelto.computer}{scelto.protetto_fino && new Date(scelto.protetto_fino) > new Date() && t("ripristino.immutabile_fino_al", dataOra(scelto.protetto_fino))}</span></div>
                  <span className="spacer" />
                  {<input aria-label={t("ripristino.cerca_un_file")} style={{ width: 200 }} placeholder={t("ripristino.cerca_un_file_2")} value={testo} onChange={(e) => setTesto(e.target.value)} />}
                </div>
                {!testo && <div className="crumbs small">
                  <button className="link" onClick={() => setDir([])}>{t("ripristino.tutto_il_backup")}</button>
                  {dir.map((d, i) => <span key={d.percorso}>› <button className="link" onClick={() => setDir(dir.slice(0, i + 1))}>{d.nome}</button></span>)}
                </div>}
                <table style={{ marginTop: testo ? 10 : 0 }}>
                  <tbody>
                    {voci.map((v) => (
                      <tr key={v.percorso}>
                        <td style={{ width: 30 }}><input type="checkbox" aria-label={v.nome} checked={sel.some((s) => s.percorso === v.percorso)} onChange={() => cambia(v)} /></td>
                        <td className="path">{v.cartella || v.immagine ? <button className="link" onClick={() => { setTesto(""); setDir([...dir, { percorso: v.percorso, nome: v.nome }]); }}>{v.immagine ? "💽" : "📁"} {v.nome}</button> : v.nome}{testo && <div className="small muted">{leggibile(v.percorso)}</div>}</td>
                        <td className="num">{v.cartella ? "" : dataOra(v.modificato)}</td><td className="num">{disco && v.cartella && !v.byte ? "" : dim(v.byte)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {cerco && testo && <div className="small muted" role="status">{t("ripristino.ricerca_in_corso")}</div>}
                {!voci.length && !cerco && <div className="empty">{t("ripristino.nessun_file_trovato")}</div>}
                {parziale && !cerco && <p className="small muted">{t("ripristino.ci_sono_altri_file_scrivi")}</p>}
                {immagine && voci.length > 0 && <p className="small muted" style={{ marginBottom: 0 }}>{t("ripristino.apri_un_disco_per_recuperare")}</p>}
              </div>
              <div className="panel">
                {immagine && (
                  <>
                    <h2>{daScrivere ? t("ripristino.rimetti_su", daScrivere.nome) : t("ripristino.rimetti_su_un_disco")}</h2>
                    <p className="small muted" style={{ marginTop: 0 }}>{daScrivere
                      ? t("ripristino.deve_essere_grande_almeno_quanto")
                      : t("ripristino.spunta_qui_sopra_il_disco")}</p>
                    <ul className="disks" style={{ marginBottom: 20 }}>
                      {bersagli.map((d) => {
                        const no = d.archivio ? t("sceltadischi.contiene_i_backup") : d.sistema ? t("clona.in_uso") : d.byte < daScrivere!.byte ? t("ripristino.troppo_piccolo") : "";
                        return (
                          <li key={d.percorso} className={`disk ${no ? "off" : ""}`}><div className="riga"><span className="nome"><strong>{d.nome}</strong> <span className="small muted">{dim(d.byte)}</span></span>
                            {no ? <span className="badge">{no}</span> : <button className="elimina" onClick={() => scriviSu(d)}>{t("ripristino.cancella_e_scrivi_qui")}</button>}</div></li>
                        );
                      })}
                    </ul>
                    {bersagli.some((d) => d.sistema) && <p className="small muted">{t("ripristino.per_il_disco_del_sistema")}</p>}
                  </>
                )}
                <h2>{immagine ? t("ripristino.oppure_salva_come_file_immagine") : dentro && tutto ? t("ripristino.spunta_i_file_e_le") : tutto ? t("ripristino.ripristina_tutto_il_backup") : sel.length === 1 ? t("ripristino.ripristina_l_elemento_scelto") : t("ripristino.ripristina_elementi_scelti", sel.length)}</h2>
                <div className="grid">
                  <div className="field s2"><span className="small muted">{t("ripristino.dove")}</span>
                    {!disco && <label className="check"><input type="radio" checked={!dest} onChange={() => setDest("")} />{t("ripristino.nella_posizione_originale")}</label>}
                    <label className="check"><input type="radio" checked={!!dest} onChange={async () => { const c = await scegliCartella(t("ripristino.dove_ripristinare")); if (c) setDest(c); }} /><span className="path">{dest || t("ripristino.in_un_altra_cartella")}</span></label>
                  </div>
                  <label className="field s2">{t("ripristino.se_un_file_esiste_gia")}
                    <select value={conflitto} onChange={(e) => setConflitto(e.target.value)}>
                      <option value="rinomina">{t("ripristino.tieni_entrambi")}</option><option value="salta">{t("ripristino.lascia_quello_attuale")}</option><option value="sovrascrivi">{t("ripristino.sostituisci_con_quello_del_backup")}</option>
                    </select>
                  </label>
                </div>
                <div className="row" style={{ marginTop: 8 }}>
                  <button className="primary" disabled={dentro && tutto} onClick={ripristina}>{t("lavori.ripristina")}</button>
                  <button onClick={() => { setNotice(""); api.verifica(percorso, punto).then(() => setNotice(t("ripristino.verifica_avviata_l_esito_compare"))).catch((e) => setError(errMsg(e))); }}>{t("ripristino.verifica_che_sia_integro")}</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
