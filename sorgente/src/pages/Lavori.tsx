import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { t } from "../i18n";
import { conferma } from "../components/conferma";
import { api, errMsg, type Esecuzione, type LavoroStato, type Tipo } from "../lib/api";
import { InCorso } from "../components/InCorso";
import { ErrorBox, EsitoBadge, dim, nomeEsito, nomeTipo, quando, useLoad } from "../components/ui";

export function RigaLavoro({ l, cron, onChange, gestione }: { l: LavoroStato; cron: Esecuzione[]; onChange: () => void; gestione?: boolean }) {
  const [error, setError] = useState("");
  const [tipo, setTipo] = useState<Tipo | "">("");
  const { lavoro, ultimo } = l;
  const storia = cron.filter((e) => e.lavoro === lavoro.id && e.operazione === "backup").slice(0, 14).reverse();
  const avvia = () => api.avvia(lavoro.id, tipo || null).then(() => setTimeout(onChange, 300)).catch((e) => setError(errMsg(e)));
  const elimina = async () => {
    if (await conferma(t("lavori.eliminare_dal_programma_i_backup", lavoro.nome), t("lavori.elimina")))
      api.eliminaLavoro(lavoro.id).then(onChange).catch((e) => setError(errMsg(e)));
  };
  return (
    <div className="job">
      <div>
        <h3>{lavoro.nome} {ultimo ? <EsitoBadge esito={ultimo.esito} /> : <span className="badge">{t("lavori.mai_eseguito")}</span>}{l.in_ritardo && <span className="badge avvisi">{t("lavori.in_ritardo")}</span>}</h3>
        <div className="muted small path" style={{ marginTop: 5 }}>
          {lavoro.computer ? t("demo.intero_computer") : lavoro.sorgenti.join(", ")} → {lavoro.destinazione}
        </div>
        <div className="muted small" style={{ marginTop: 3 }}>
          {nomeTipo(lavoro.tipo)}. {ultimo && t("lavori.ultimo_scritti", quando(ultimo.inizio), dim(ultimo.byte_scritti))}{" "}
          {l.prossimo && t("lavori.prossimo", quando(l.prossimo))}
        </div>
        {storia.length > 1 && <div className="strip" aria-hidden>{storia.map((e) => <i key={e.id} className={e.esito} title={`${quando(e.inizio)}: ${nomeEsito(e.esito)}`} />)}</div>}
        <ErrorBox error={error} />
      </div>
      <div className="row">
        {gestione && (
          <>
            <select aria-label={t("lavori.tipo_di_backup")} style={{ width: "auto" }} value={tipo} onChange={(e) => setTipo(e.target.value as Tipo | "")}>
              <option value="">{t("lavori.tipo_automatico")}</option>
              {(["full", "incrementale", "differenziale"] as Tipo[]).map((x) => <option key={x} value={x}>{nomeTipo(x)}</option>)}
            </select>
            <Link to={`/lavori/${lavoro.id}`}><button>{t("lavori.modifica")}</button></Link>
            <button className="danger" onClick={elimina}>{t("lavori.elimina")}</button>
          </>
        )}
        <Link to={`/ripristino?archivio=${encodeURIComponent(l.archivio)}`}><button>{t("lavori.ripristina")}</button></Link>
        <button className={gestione ? "primary" : ""} onClick={avvia}>{t("lavori.esegui_ora")}</button>
      </div>
    </div>
  );
}

export default function Lavori() {
  const [lavori, ricarica, error] = useLoad(api.lavori, []);
  const [cron, ricaricaCron] = useLoad(api.cronologia, []);
  const fine = useMemo(() => () => { ricarica(); ricaricaCron(); }, [ricarica, ricaricaCron]);
  return (
    <>
      <div className="head"><h1>{t("comune.backup")}</h1><span className="spacer" /><Link to="/lavori/nuovo"><button className="primary">{t("editorlavoro.nuovo_backup")}</button></Link></div>
      <ErrorBox error={error} />
      <InCorso onFine={fine} />
      {lavori && (
        <div className="panel">
          {lavori.map((l) => <RigaLavoro key={l.lavoro.id} l={l} cron={cron ?? []} onChange={fine} gestione />)}
          {!lavori.length && <div className="empty">{t("lavori.non_hai_ancora_creato_backup")}</div>}
        </div>
      )}
    </>
  );
}
