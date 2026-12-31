import { useState } from "react";
import { t } from "../i18n";
import { api, type Esecuzione } from "../lib/api";
import { ErrorBox, EsitoBadge, TipoBadge, dataOra, dim, durata, num, useLoad } from "../components/ui";

const nomeOp = (o: Esecuzione["operazione"]) => ({ backup: t("disaster.backup"), ripristino: t("comune.ripristino"), verifica: t("cronologia.verifica"), clonazione: t("cronologia.clonazione") })[o];

export default function Cronologia() {
  const [righe, , error] = useLoad(api.cronologia, []);
  const [aperta, setAperta] = useState("");
  return (
    <>
      <div className="head"><h1>{t("comune.registro")}</h1></div>
      <ErrorBox error={error} />
      {righe && (
        <div className="panel">
          <table>
            <thead><tr><th>{t("cronologia.quando")}</th><th>{t("cronologia.operazione")}</th><th>{t("cronologia.esito")}</th><th className="num">{t("cronologia.file_copiati")}</th><th className="num">{t("cronologia.scritti")}</th><th className="num">{t("cronologia.durata")}</th></tr></thead>
            <tbody>
              {righe.map((e) => (
                <tr key={e.id}>
                  <td>{dataOra(e.inizio)}</td>
                  <td>{nomeOp(e.operazione)} · {e.nome} <TipoBadge tipo={e.tipo} />
                    {aperta === e.id && <pre className="log">{e.messaggi.join("\n")}</pre>}
                  </td>
                  <td><EsitoBadge esito={e.esito} />{e.messaggi.length > 0 && <div><button className="link small" onClick={() => setAperta(aperta === e.id ? "" : e.id)}>{t("cronologia.dettagli")}</button></div>}</td>
                  <td className="num">{num(e.file_copiati)}</td><td className="num">{dim(e.byte_scritti)}</td><td className="num">{durata(e.inizio, e.fine)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!righe.length && <div className="empty">{t("cronologia.qui_compariranno_backup_verifiche_e")}</div>}
        </div>
      )}
    </>
  );
}
