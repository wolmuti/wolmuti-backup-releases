import { t } from "../i18n";
import { api, errMsg, type Disco, type DiscoScelto, type Lavoro } from "../lib/api";
import { useState } from "react";
import { ErrorBox, dim } from "./ui";
import { useStato } from "../session";

/** Dischi compresi in un backup dell'intero computer, oppure scelta di dischi e singole partizioni. */
export function SceltaDischi({ l, set, dischi }: { l: Lavoro; set: (x: Partial<Lavoro>) => void; dischi?: Disco[] }) {
  const { stato } = useStato();
  const [error, setError] = useState("");
  const scelto = (d: DiscoScelto) => l.dischi.some((x) => x.id === d.id);
  const metti = ({ id, nome }: DiscoScelto, si: boolean, togli: DiscoScelto[] = []) =>
    set({ dischi: [...l.dischi.filter((x) => x.id !== id && !togli.some((y) => y.id === x.id)), ...(si ? [{ id, nome }] : [])] });
  const presenti = (dischi ?? []).flatMap((d) => [d, ...d.partizioni]);
  const assenti = dischi ? l.dischi.filter((x) => !presenti.some((d) => d.id === x.id)) : [];
  const quiBackup = t("sceltadischi.contiene_i_backup");

  return (
    <>
      {l.computer && (
        <label className="check"><input type="checkbox" checked={l.escludi_nuovi} onChange={(e) => set({ escludi_nuovi: e.target.checked })} />
          <span>{t("sceltadischi.escludi_le_periferiche_collegate_in")}<br />
            <span className="small muted">{t("sceltadischi.chiavette_e_dischi_che_collegherai")}</span></span></label>
      )}
      <ErrorBox error={error} />
      <ul className="disks">
        {(dischi ?? []).map((d) => {
          if (l.computer) {
            const dopo = !!l.id && l.escludi_nuovi && !scelto(d);
            const fuori = d.archivio || dopo;
            return (
              <li key={d.percorso} className={`disk ${fuori ? "off" : ""}`}>
                <div className="riga"><span className="nome"><strong>{d.nome}</strong> <span className="small muted">{dim(d.byte)}</span></span>
                  <span className={`badge ${fuori ? "" : "ok"}`}>{d.archivio ? t("sceltadischi.escluso", quiBackup) : dopo ? t("sceltadischi.escluso_collegato_dopo") : t("sceltadischi.incluso")}</span>
                  {dopo && !d.archivio && <button onClick={() => metti(d, true)}>{t("sceltadischi.includi")}</button>}</div>
                {d.partizioni.length > 0 && <div className="small muted" style={{ marginTop: 4 }}>{d.partizioni.map((p) => p.nome).join(", ")}</div>}
              </li>
            );
          }
          return (
            <li key={d.percorso} className={`disk ${d.archivio && d.partizioni.length < 2 ? "off" : ""}`}>
              <label><input type="checkbox" checked={scelto(d)} disabled={d.archivio && !scelto(d)} onChange={(e) => metti(d, e.target.checked, d.partizioni)} />
                <span className="nome"><strong>{d.nome}</strong> <span className="small muted">{dim(d.byte)}</span></span>
                {d.archivio && <span className="badge">{quiBackup}</span>}{d.esterno && !d.archivio && <span className="badge">{t("sceltadischi.esterno")}</span>}</label>
              {d.partizioni.length > 0 && (
                <ul>{d.partizioni.map((p) => (
                  <li key={p.percorso}><label><input type="checkbox" checked={scelto(d) || scelto(p)} disabled={scelto(d) || (p.archivio && !scelto(p))} onChange={(e) => metti(p, e.target.checked)} />
                    <span className="nome">{p.nome} <span className="small muted">{dim(p.byte)}</span></span></label></li>
                ))}</ul>
              )}
            </li>
          );
        })}
        {assenti.map((d) => (
          <li key={d.id} className="disk off"><div className="riga"><span className="nome">{d.nome}</span><span className="badge avvisi">{t("sceltadischi.non_collegato")}</span><button onClick={() => metti(d, false)}>{t("sceltadischi.togli")}</button></div></li>
        ))}
      </ul>
      {!dischi && <p className="muted">{t("sceltadischi.cerco_i_dischi")}</p>}
      {dischi && !dischi.length && <p className="muted">{t("sceltadischi.nessun_disco_trovato")}</p>}
      {!stato.amministratore && (
        <div className="info" style={{ marginTop: 14 }}>
          {t("sceltadischi.per_leggere_i_dischi_interi")}
          {stato.os === "windows" && <> <button onClick={() => api.riapriAmministratore().catch((e) => setError(errMsg(e)))}>{t("sceltadischi.riapri_come_amministratore")}</button></>}
        </div>
      )}
      <p className="small muted">{stato.os === "linux"
        ? t("sceltadischi.per_una_copia_coerente_del")
        : t("sceltadischi.si_puo_fare_mentre_usi")}{" "}
        {t("sceltadischi.recuperi_dischi_e_partizioni_intere")}</p>
    </>
  );
}
