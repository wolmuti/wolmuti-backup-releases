import { useEffect, useState } from "react";
import { paginaSito, t } from "../i18n";
import { api, apriCartella, apriUrl, errMsg, salvaCome, type Segnalazione } from "../lib/api";
import { ErrorBox, Notice, useLoad } from "../components/ui";
import { testoCondizioni, useStato } from "../session";

const EMAIL = "support@wolmuti.com";

/** Segnalazioni a wolmuti, come in Gestionale Base: invio diretto, programma di posta o file. */
export default function Assistenza() {
  const { stato } = useStato();
  const [f, setF] = useState<Segnalazione>({ tipo: "problema", messaggio: "", nome: "", email: "", includi_log: false });
  const [log, setLog] = useState<string>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [invio, setInvio] = useState("");
  const [busy, setBusy] = useState(false);
  const cambia = (x: Partial<Segnalazione>) => { setF({ ...f, ...x }); setInvio(""); };
  const corto = f.messaggio.trim().length < 5;
  const fai = async (g: () => Promise<string | void>) => {
    setBusy(true); setError(""); setNotice("");
    try { setNotice((await g()) ?? ""); } catch (e) { setError(errMsg(e)); } finally { setBusy(false); }
  };
  const invia = () => fai(async () => {
    const n = await api.segnala(f);
    cambia({ messaggio: "" });
    return n ? t("assistenza.grazie_numero", n) : t("assistenza.grazie");
  });
  const posta = () => fai(async () => {
    const r = await api.testoSegnalazione({ ...f, includi_log: false });
    await apriUrl(`mailto:${EMAIL}?subject=${encodeURIComponent(r.oggetto)}&body=${encodeURIComponent(r.testo.slice(0, 1800))}`);
  });
  const file = () => fai(async () => {
    const p = await salvaCome(t("assistenza.nome_file"));
    if (!p) return;
    const r = await api.testoSegnalazione(f);
    await api.salvaTesto(p, `${r.oggetto}\n\n${r.testo}`);
    return t("assistenza.salvata_in_allegala_a_un", p, EMAIL);
  });
  const vedi = () => fai(async () => { const r = await api.testoSegnalazione(f); setInvio(`${r.oggetto}\n\n${r.testo}`); });
  return (
    <>
      <div className="head"><h1>{t("comune.assistenza")}</h1></div>
      <ErrorBox error={error} /><Notice>{notice}</Notice>
      <div className="panel">
        <h2>{t("assistenza.contatti")}</h2>
        <p>{t("assistenza.scrivici", EMAIL)}</p>
        <p style={{ marginBottom: 0 }}>{t("assistenza.sicurezza", EMAIL)}</p>
      </div>
      <div className="panel">
        <h2>{t("assistenza.scrivi_a_wolmuti")}</h2>
        <p className="muted" style={{ marginTop: 0 }}>{t("assistenza.il_programma_e_in_versione")} <strong>{EMAIL}</strong>.</p>
        <span className="seg" role="group" aria-label={t("assistenza.scrivi_a_wolmuti")}>
          {([["problema", t("assistenza.problema_o_errore")], ["feedback", t("assistenza.opinione")], ["idea", t("assistenza.idea_o_richiesta")]] as const).map(([k, n]) =>
            <button key={k} aria-pressed={f.tipo === k} className={f.tipo === k ? "on" : ""} onClick={() => cambia({ tipo: k })}>{n}</button>)}
        </span>
        <div className="grid" style={{ marginTop: 14 }}>
          <label className="field s4">{f.tipo === "problema" ? t("assistenza.cosa_e_successo_cosa_stavi") : t("assistenza.il_tuo_messaggio")}
            <textarea rows={6} value={f.messaggio} onChange={(e) => cambia({ messaggio: e.target.value })} /></label>
          <label className="field s2">{t("assistenza.il_tuo_nome_facoltativo")}<input value={f.nome} onChange={(e) => cambia({ nome: e.target.value })} /></label>
          <label className="field s2">{t("assistenza.email_per_la_risposta_facoltativa")}<input type="email" value={f.email} onChange={(e) => cambia({ email: e.target.value })} /></label>
        </div>
        <label className="check"><input type="checkbox" checked={f.includi_log} onChange={(e) => cambia({ includi_log: e.target.checked })} />{t("assistenza.allega_il_registro_degli_errori")}</label>
        <div className="row" style={{ marginTop: 10 }}>
          <button className="primary" disabled={busy || corto} onClick={invia}>{busy ? t("assistenza.invio") : t("assistenza.invia_a_wolmuti")}</button>
          <button disabled={busy} onClick={vedi}>{t("assistenza.vedi_che_cosa_invio")}</button>
          <button disabled={busy || corto} onClick={posta}>{t("assistenza.usa_il_mio_programma_di")}</button>
          <button disabled={busy || corto} onClick={file}>{t("assistenza.salva_su_file")}</button>
        </div>
        {invio && <><p>{t("assistenza.ecco_tutto")}</p><pre className="log" tabIndex={0}>{invio}</pre></>}
      </div>
      <div className="panel">
        <h2>{t("assistenza.registro_degli_errori")}</h2>
        <div className="row">
          <button onClick={() => fai(async () => setLog((await api.registro()) || t("assistenza.il_registro_e_vuoto")))}>{t("assistenza.mostra")}</button>
          <button onClick={() => apriCartella(stato.registro)}>{t("assistenza.apri_la_cartella")}</button>
        </div>
        {log !== undefined && <pre className="log" tabIndex={0}>{log}</pre>}
      </div>
      <Informazioni />
    </>
  );
}

/** Versione, titolare, condizioni e componenti di altri autori con le loro licenze. */
function Informazioni() {
  const { stato } = useStato();
  const [aperto, setAperto] = useState<"" | "condizioni" | "componenti" | "testi">("");
  const [componenti] = useLoad(async () => (await import("../componenti.json")).default as Componente[], []);
  const [testi, setTesti] = useState("");
  const pulsante = (k: typeof aperto, nome: string) => <button aria-expanded={aperto === k} onClick={() => setAperto(aperto === k ? "" : k)}>{aperto === k ? t("impostazioni.nascondi") : nome}</button>;
  useEffect(() => { if (aperto === "testi" && !testi) fetch("THIRD-PARTY.txt").then((r) => r.text()).then(setTesti).catch((e) => setTesti(errMsg(e))); }, [aperto, testi]);
  return (
    <div className="panel">
      <h2>{t("assistenza.informazioni")}</h2>
      <p><strong>Wolmuti Backup</strong> <span className="beta">BETA</span> {t("comune.versione", stato.versione)}<br />© 2026 Fly System di Toto Alex – wolmuti<br />
        <button className="link" onClick={() => apriUrl(paginaSito())}>wolmuti.com</button></p>
      <p>{t("assistenza.componenti_testo", componenti?.length ?? "…")}</p>
      <div className="row">
        {pulsante("condizioni", t("impostazioni.leggi_le_condizioni"))}
        {pulsante("componenti", t("impostazioni.leggi_componenti"))}
        {pulsante("testi", t("assistenza.testi_licenze"))}
      </div>
      {aperto === "condizioni" && <div className="eula" tabIndex={0} style={{ marginTop: 12 }}>{testoCondizioni()}</div>}
      {aperto === "testi" && <pre className="log" tabIndex={0}>{testi}</pre>}
      {aperto === "componenti" && (
        <div className="scorri" tabIndex={0} aria-label={t("assistenza.componenti")}>
          <table>
            <thead><tr><th>{t("assistenza.nome")}</th><th>{t("comune.versione", "").trim()}</th><th>{t("assistenza.autori")}</th><th>{t("assistenza.licenza")}</th><th>{t("assistenza.origine")}</th></tr></thead>
            <tbody>{componenti?.map((c) => <tr key={c.n + c.v}><td>{c.n}</td><td>{c.v}</td><td>{c.a}</td><td>{c.l}</td><td>{c.u && <button className="link" onClick={() => apriUrl(c.u)}>{c.u.replace(/^https?:\/\//, "")}</button>}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="small muted" style={{ marginBottom: 0 }}>{t("assistenza.marchi")}</p>
    </div>
  );
}

interface Componente { n: string; v: string; a: string; l: string; u: string }
