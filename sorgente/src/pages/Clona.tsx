import { useCallback, useEffect, useState } from "react";
import { t } from "../i18n";
import { conferma } from "../components/conferma";
import { api, errMsg, type Disco } from "../lib/api";
import { InCorso } from "../components/InCorso";
import { ErrorBox, Notice, dim } from "../components/ui";
import { useStato } from "../session";

/** Copia diretta di un disco su un altro, anche USB. */
export default function Clona() {
  const { stato } = useStato();
  const [dischi, setDischi] = useState<Disco[]>();
  const [da, setDa] = useState("");
  const [a, setA] = useState("");
  const [usb, setUsb] = useState(true);
  const [verifica, setVerifica] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const mac = stato.os === "macos";
  const cerca = useCallback(() => {
    if (mac) return;
    setDischi(undefined);
    api.dischi().then(setDischi).catch((e) => { setDischi([]); setError(errMsg(e)); });
  }, [mac]);
  useEffect(cerca, [cerca]);

  // Alla fine l'esito si mostra qui, senza doverlo cercare nella Cronologia.
  const finita = useCallback(() => {
    cerca();
    api.cronologia().then((c) => {
      const e = c[0];
      if (e?.operazione !== "clonazione") return;
      setNotice("");
      if (e.esito === "errore") setError(e.messaggi.join(" "));
      else if (e.esito === "annullato") setError(t("clona.clonazione_interrotta_il_disco_di"));
      else setNotice([t("clona.clonazione_terminata", e.nome), ...e.messaggi].join(" "));
    }).catch(() => {});
  }, [cerca]);

  const origine = dischi?.find((d) => d.percorso === da);
  const copia = dischi?.find((d) => d.percorso === a);
  // Il disco in uso si clona da Windows, che ne fa una copia ferma; su Linux serve la ISO.
  const noOrigine = (d: Disco) => (d.sistema && stato.os !== "windows" ? t("clona.in_uso") : "");
  const noCopia = (d: Disco) => (d.percorso === da ? t("clona.e_l_originale") : d.sistema ? t("clona.in_uso") : "");
  const scegliCopia = (d: Disco) => { setA(d.percorso); setUsb(d.esterno); };
  const avvia = async () => {
    if (!origine || !copia) return;
    setError(""); setNotice("");
    const backup = copia.archivio ? t("clona.attenzione_su_quel_disco_ci") : "";
    if (!(await conferma(t("clona.tutto_il_contenuto_di_verra", copia.nome, dim(copia.byte), origine.nome, backup), t("clona.cancella_e_clona")))) return;
    api.clona(origine, copia, usb, verifica).then(() => setNotice(t("clona.clonazione_avviata_non_scollegare_i"))).catch((e) => setError(errMsg(e)));
  };
  const elenco = (nome: string, scelto: string, scegli: (d: Disco) => void, no: (d: Disco) => string) => (
    <ul className="disks">
      {(dischi ?? []).map((d) => {
        const perche = no(d);
        return (
          <li key={d.percorso} className={`disk ${perche ? "off" : ""}`}>
            <label><input type="radio" name={nome} checked={scelto === d.percorso} disabled={!!perche} onChange={() => scegli(d)} />
              <span className="nome"><strong>{d.nome}</strong> <span className="small muted">{dim(d.byte)}</span></span>
              {perche ? <span className="badge">{perche}</span> : <>{d.archivio && <span className="badge avvisi">{t("sceltadischi.contiene_i_backup")}</span>}{d.esterno && <span className="badge">USB</span>}</>}</label>
            {d.partizioni.length > 0 && <div className="small muted" style={{ margin: "4px 0 0 23px" }}>{d.partizioni.map((p) => p.nome).join(", ")}</div>}
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <div className="head"><h1>{t("comune.clona_disco")}</h1><span className="spacer" />{!mac && <button onClick={cerca}>{t("clona.aggiorna_elenco")}</button>}</div>
      <p className="muted" style={{ marginTop: 0 }}>{t("clona.copia_un_disco_intero_su")}</p>
      <ErrorBox error={error} /><Notice>{notice}</Notice><InCorso onFine={finita} />
      {mac ? (
        <div className="panel">{t("clona.su_mac_la_clonazione_dei")}</div>
      ) : (
        <>
          <div className="panel">
            <h2>{t("clona.disco_da_copiare")}</h2>
            {elenco("da", da, (d) => { setDa(d.percorso); if (a === d.percorso) setA(""); }, noOrigine)}
            {!dischi && <p className="muted">{t("sceltadischi.cerco_i_dischi")}</p>}
            {dischi && !dischi.length && <p className="muted">{t("sceltadischi.nessun_disco_trovato")}</p>}
            {stato.os === "linux" && dischi?.some((d) => d.sistema) && <p className="small muted" style={{ marginBottom: 0 }}>{t("clona.per_clonare_il_disco_del")}</p>}
          </div>
          {origine && (
            <div className="panel">
              <h2>{t("clona.disco_su_cui_creare_la")}</h2>
              <p className="small muted" style={{ margin: 0 }}>{t("clona.tutto_il_suo_contenuto_viene")}</p>
              {elenco("a", a, scegliCopia, noCopia)}
            </div>
          )}
          {origine && copia && (
            <div className="panel">
              <h2>{t("clona.come_userai_la_copia")}</h2>
              <div className="field">
                <label className="check"><input type="radio" name="uso" checked={usb} onChange={() => setUsb(true)} /><span>{t("clona.collegata_a_una_porta_usb")}<br /><span className="small muted">{t("clona.windows_viene_preparato_per_partire")}</span></span></label>
                <label className="check"><input type="radio" name="uso" checked={!usb} onChange={() => setUsb(false)} /><span>{t("clona.montata_dentro_il_computer")}<br /><span className="small muted">{t("clona.per_esempio_per_sostituire_il")}</span></span></label>
                <label className="check"><input type="checkbox" checked={verifica} onChange={(e) => setVerifica(e.target.checked)} /><span>{t("clona.rileggi_la_copia_per_controllarla")}</span></label>
              </div>
              <div className="info" style={{ margin: "14px 0" }}>{t("clona.per_avviare_la_copia_accendi")}</div>
              <button className="elimina" disabled={!stato.amministratore} onClick={avvia}>{t("clona.cancella_e_clona")}</button>
            </div>
          )}
          {!stato.amministratore && (
            <div className="info">{t("clona.per_clonare_un_disco_il")}
              {stato.os === "windows" && <> <button onClick={() => api.riapriAmministratore().catch((e) => setError(errMsg(e)))}>{t("sceltadischi.riapri_come_amministratore")}</button></>}</div>
          )}
        </>
      )}
    </>
  );
}
