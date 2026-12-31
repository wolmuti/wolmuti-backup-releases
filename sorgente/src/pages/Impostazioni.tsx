import { useState } from "react";
import { t } from "../i18n";
import { novita } from "../novita";
import { setTema, tema, type Tema } from "../tema";
import { conferma } from "../components/conferma";
import Notifiche from "./Notifiche";
import { api, apriCartella, errMsg, type Aggiornamento } from "../lib/api";
import { AggiornaButton } from "../components/AggiornaButton";
import { AccessoDisco } from "../components/AccessoDisco";
import { ErrorBox } from "../components/ui";
import { SceltaLingua, testoCondizioni, useStato } from "../session";

export default function Impostazioni() {
  const { stato, ricarica } = useStato();
  const [agg, setAgg] = useState<Aggiornamento | null>();
  const [error, setError] = useState("");
  const [cond, setCond] = useState(false);
  const [attesa, setAttesa] = useState(false);
  const [aspetto, setAspetto] = useState(tema());
  const [cancella, setCancella] = useState(false);
  const nuovo = novita();
  const dove = stato.os === "windows" ? t("impostazioni.vicino_all_ora") : stato.os === "macos" ? t("impostazioni.nella_barra_dei_menu") : t("impostazioni.nel_pannello");
  const fai = (p: Promise<unknown>) => { setError(""); p.then(ricarica).catch((e) => setError(errMsg(e))); };
  const disinstalla = async () => {
    if (await conferma(t(cancella ? "impostazioni.confermi_cancellazione" : "impostazioni.confermi_disinstallazione"), t("impostazioni.prepara_disinstallazione")))
      fai(api.preparaDisinstallazione(cancella));
  };
  return (
    <>
      <div className="head"><h1>{t("comune.impostazioni")}</h1></div>
      <ErrorBox error={error} />
      <AccessoDisco />
      <div className="panel">
        <h2>{t("impostazioni.aggiornamenti")}</h2>
        <div className="row">
          <span>{t("impostazioni.versione_installata")}: <strong>{stato.versione}</strong>{stato.portatile ? t("impostazioni.portatile") : ""}</span>
          {agg ? <><span>{t("impostazioni.disponibile")}: <strong>{agg.versione}</strong></span><AggiornaButton agg={agg} /></>
            : <button onClick={() => { setError(""); api.cercaAggiornamento().then(setAgg).catch((e) => setError(errMsg(e))); }}>{t("impostazioni.cerca_aggiornamenti")}</button>}
          {agg === null && <span className="muted">{t("impostazioni.hai_gia_la_versione_piu")}</span>}
        </div>
        <details style={{ marginTop: 12 }}>
          <summary>{t("impostazioni.novita")}: {nuovo.versione}</summary>
          {(["aggiunto", "modificato", "risolto"] as const).filter((k) => nuovo[k].length).map((k) => <div key={k}><h3>{t(`impostazioni.${k}`)}</h3><ul>{nuovo[k].map((x) => <li key={x}>{x}</li>)}</ul></div>)}
        </details>
      </div>
      <div className="panel">
        <h2>{t("impostazioni.generali")}</h2>
        <div className="grid">
          <label className="field s2">{t("impostazioni.lingua")}<SceltaLingua /></label>
          <label className="field s2">{t("impostazioni.aspetto")}
            <select value={aspetto} onChange={(e) => { const x = e.target.value as Tema; setTema(x); setAspetto(x); }}>
              <option value="sistema">{t("impostazioni.tema_sistema")}</option><option value="chiaro">{t("impostazioni.tema_chiaro")}</option><option value="scuro">{t("impostazioni.tema_scuro")}</option>
            </select></label>
        </div>
        <div className="row small muted path" style={{ marginTop: 8 }}>{t("impostazioni.dati_del_programma")}: {stato.cartella_dati} <button className="link" onClick={() => apriCartella(stato.cartella_dati)}>{t("impostazioni.apri")}</button></div>
      </div>
      <div className="panel">
        <h2>{t("impostazioni.backup_automatici")}</h2>
        {stato.portatile ? <p style={{ margin: 0 }} className="muted">{t("impostazioni.la_versione_portatile_esegue_i")}</p> : <>
          <label className="check"><input type="checkbox" checked={stato.servizio !== "no"} disabled={attesa} onChange={(e) => { setAttesa(true); fai(api.servizio(e.target.checked).finally(() => setAttesa(false))); }} />
            <span>{t("impostazioni.servizio_sempre_attivo")}<br /><span className="small muted">{attesa ? t("impostazioni.un_momento")
              : stato.servizio === "attivo" ? t("impostazioni.attivo_i_backup_partono_da")
              : stato.servizio === "accesso" ? t("impostazioni.attivo_dopo_l_accesso_al")
              : t("impostazioni.non_attivo_i_backup_pianificati")}</span></span></label>
          {stato.servizio !== "no" && stato.solo_con_accesso.length > 0 && <p className="small muted" style={{ margin: "0 0 10px 24px" }}>{t("impostazioni.partono_solo_dopo_l_accesso")}: {stato.solo_con_accesso.join(", ")}. {t("impostazioni.riaprili_con_modifica_e_salvali")}</p>}
          <label className="check"><input type="checkbox" checked={stato.avvio_automatico} onChange={(e) => fai(api.avvioAutomatico(e.target.checked))} />
            {t("impostazioni.mostra_l_icona_appena_accedo", dove)}</label>
        </>}
      </div>
      <div className="panel">
        <h2>{t("impostazioni.quando_chiudi_la_finestra_con")}</h2>
        <label className="check"><input type="radio" name="chiusura" checked={!stato.chiudi_esce} onChange={() => fai(api.chiusura(false))} />{t("impostazioni.il_programma_resta_attivo_con", dove)}</label>
        <label className="check"><input type="radio" name="chiusura" checked={stato.chiudi_esce} onChange={() => fai(api.chiusura(true))} />{t("impostazioni.il_programma_si_chiude")}</label>
        <button style={{ marginTop: 6 }} onClick={() => api.esci()}>{t("impostazioni.esci_adesso")}</button>
      </div>
      <Notifiche />
      <div className="panel">
        <h2>{t("impostazioni.console_centrale")}</h2>
        <p style={{ margin: 0 }} className="muted">{t("impostazioni.in_arrivo_da_una_sola")}</p>
      </div>
      <div className="panel">
        <h2>{t("impostazioni.statistiche")}</h2>
        <label className="check"><input type="checkbox" checked={stato.statistiche_installazione} onChange={(e) => fai(api.statistiche(e.target.checked, stato.statistiche_uso))} />{t("impostazioni.messaggio_anonimo_a_ogni_installazione")}</label>
        <label className="check"><input type="checkbox" checked={stato.statistiche_uso} onChange={(e) => fai(api.statistiche(stato.statistiche_installazione, e.target.checked))} />{t("impostazioni.statistiche_d_uso_giornaliere_con")}</label>
        <p className="small muted" style={{ marginBottom: 0 }}>{t("impostazioni.nomi_percorsi_e_contenuto_dei")}</p>
      </div>
      <div className="panel">
        <h2>{t("impostazioni.licenza_e_condizioni_della_beta")}</h2>
        <button onClick={() => setCond(!cond)}>{cond ? t("impostazioni.nascondi") : t("impostazioni.leggi_le_condizioni")}</button>
        {cond && <div className="eula" tabIndex={0} style={{ marginTop: 12 }}>{testoCondizioni()}</div>}
      </div>
      <div className="panel">
        <h2>{t("impostazioni.disinstallare")}</h2>
        {stato.portatile ? <p>{t("impostazioni.disinstalla_portatile")}</p>
          : stato.os === "windows" ? <p>{t("impostazioni.disinstalla_windows")}</p>
          : <>
            <p>{t("impostazioni.disinstalla_altri")} {stato.os === "macos" ? t("impostazioni.disinstalla_mac") : t("impostazioni.disinstalla_linux", "sudo apt remove wolmuti-backup")}</p>
            <label className="check"><input type="checkbox" checked={cancella} onChange={(e) => setCancella(e.target.checked)} />{t("impostazioni.cancella_dati")}</label>
            <button className="danger" onClick={disinstalla}>{t("impostazioni.prepara_disinstallazione")}</button>
          </>}
        <p className="small muted" style={{ marginBottom: 0 }}>{t("impostazioni.backup_restano")}</p>
      </div>
    </>
  );
}
