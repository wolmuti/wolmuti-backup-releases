import { useMemo } from "react";
import { Link } from "react-router-dom";
import { t } from "../i18n";
import { api } from "../lib/api";
import { InCorso } from "../components/InCorso";
import { ErrorBox, dim, quando, useLoad } from "../components/ui";
import { RiquadroVideo } from "../components/RiquadroVideo";
import { VIDEO } from "../lib/video";
import { RigaLavoro } from "./Lavori";

export default function Panoramica() {
  const [lavori, ricarica, error] = useLoad(api.lavori, []);
  const [cron, ricaricaCron] = useLoad(api.cronologia, []);
  const fine = useMemo(() => () => { ricarica(); ricaricaCron(); }, [ricarica, ricaricaCron]);
  if (!lavori) return <ErrorBox error={error} />;
  const ko = lavori.filter((l) => l.ultimo?.esito === "errore").length;
  const attesa = lavori.filter((l) => l.in_ritardo || !l.ultimo).length;
  const avvisi = lavori.filter((l) => l.ultimo?.esito === "avvisi").length;
  const classe = !lavori.length || attesa || avvisi ? "warn" : "";
  const titolo = !lavori.length ? t("panoramica.nessun_backup_configurato")
    : ko ? (ko === 1 ? t("panoramica.un_backup_non_e_riuscito") : t("panoramica.backup_non_sono_riusciti", ko))
    : attesa ? t("panoramica.ci_sono_backup_ancora_da")
    : avvisi ? t("panoramica.backup_riusciti_con_avvisi_da") : t("panoramica.i_tuoi_dati_sono_protetti");
  const prossimo = lavori.map((l) => l.prossimo).filter(Boolean).sort()[0];
  const mese = (cron ?? []).filter((e) => e.operazione === "backup" && Date.now() - +new Date(e.inizio) < 30 * 864e5);
  return (
    <>
      <div className="head"><h1>{t("comune.inizio")}</h1><span className="spacer" /><Link to="/lavori/nuovo"><button className="primary">{t("editorlavoro.nuovo_backup")}</button></Link></div>
      <ErrorBox error={error} />
      <div className={`health ${ko ? "danger" : classe}`}>
        <div className="dot" aria-hidden>{ko || classe ? "!" : "✓"}</div>
        <div><strong>{titolo}</strong><span>{prossimo ? t("panoramica.prossimo_backup", quando(prossimo)) : t("panoramica.nessun_backup_pianificato")}</span></div>
        {mese.length > 0 && (
          <dl>
            <div><dt>{t("panoramica.backup_in_30_giorni")}</dt><dd>{mese.length}</dd></div>
            <div><dt>{t("panoramica.dati_scritti")}</dt><dd>{dim(mese.reduce((s, e) => s + e.byte_scritti, 0))}</dd></div>
          </dl>
        )}
      </div>
      {!lavori.length && <RiquadroVideo video={VIDEO[0]} guida />}
      <InCorso onFine={fine} />
      <div className="panel">
        {lavori.map((l) => <RigaLavoro key={l.lavoro.id} l={l} cron={cron ?? []} onChange={fine} />)}
        {!lavori.length && <div className="empty">{t("panoramica.scegli_cosa_salvare_e_dove")}</div>}
      </div>
      <p className="muted small">{t("comune.versione_di_prova_gratuita_puo")} <Link to="/assistenza">{t("comune.invia_feedback")}</Link></p>
    </>
  );
}
