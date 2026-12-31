import { useState } from "react";
import { Link } from "react-router-dom";
import { paginaSito, t } from "../i18n";
import { conferma } from "../components/conferma";
import { api, apriUrl, errMsg, scegliCartella } from "../lib/api";
import { ErrorBox, Notice, useLoad } from "../components/ui";
import { InCorso } from "../components/InCorso";
import { useStato } from "../session";

export default function Disaster() {
  const { stato } = useStato();
  const [lavori] = useLoad(api.lavori, []);
  const [id, setId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const scelto = id || lavori?.[0]?.lavoro.id || "";
  const kit = async () => {
    const c = await scegliCartella(t("disaster.dove_creare_il_kit_meglio"));
    if (!c) return;
    setError(""); setNotice("");
    api.kit(scelto, c).then((p) => setNotice(t("disaster.kit_creato_in_conservalo_lontano", p))).catch((e) => setError(errMsg(e)));
  };
  const immagine = async () => {
    const c = await scegliCartella(t("disaster.disco_esterno_o_cartella_di"));
    if (!c || !(await conferma(t("disaster.windows_creera_un_immagine_di", c), t("disaster.crea_immagine_di_windows"), false))) return;
    setError("");
    api.immagineWindows(c).then(() => setNotice(t("disaster.immagine_avviata_l_esito_compare"))).catch((e) => setError(errMsg(e)));
  };
  return (
    <>
      <div className="head"><h1>{t("comune.emergenza")}</h1></div>
      <p className="muted" style={{ marginTop: 0 }}>{t("disaster.se_il_computer_si_rompe")}</p>
      <ErrorBox error={error} /><Notice>{notice}</Notice><InCorso />

      <div className="panel">
        <h2>{t("disaster.kit_di_emergenza")}</h2>
        <p style={{ marginTop: 0 }}>{t("disaster.una_cartella_con_il_programma")}</p>
        <div className="row">
          <select aria-label={t("disaster.backup")} style={{ width: 260 }} value={scelto} onChange={(e) => setId(e.target.value)}>{lavori?.map((l) => <option key={l.lavoro.id} value={l.lavoro.id}>{l.lavoro.nome}</option>)}</select>
          <button className="primary" disabled={!scelto} onClick={kit}>{t("disaster.crea_il_kit")}</button>
        </div>
      </div>

      <div className="panel">
        <h2>{t("disaster.iso_avviabile")}</h2>
        <p style={{ marginTop: 0 }}>{t("disaster.un_sistema_completo_con_universal")}</p>
        <button onClick={() => apriUrl(paginaSito())}>{t("disaster.scarica_la_iso")}</button>
        <p className="muted small" style={{ marginBottom: 0 }}>{t("disaster.per_pc_con_processore_intel")}</p>
      </div>

      <div className="panel">
        <h2>{t("disaster.copia_dell_intero_computer")}</h2>
        {stato.os !== "macos" ? (
          <>
            <p style={{ marginTop: 0 }}>{t("disaster.salva_tutti_i_dischi_sistema")}</p>
            <Link to="/lavori/nuovo?origine=computer"><button>{t("disaster.crea_backup_dell_intero_computer")}</button></Link>
            {stato.os === "windows" && (
              <details style={{ marginTop: 14 }}>
                <summary>{t("disaster.in_alternativa_immagine_con_lo")}</summary>
                <p>{t("disaster.si_ripristina_su_un_disco")}</p>
                <button disabled={!stato.amministratore} onClick={immagine}>{t("disaster.crea_immagine_di_windows")}</button>
              </details>
            )}
          </>
        ) : (
          <p style={{ margin: 0 }}>{t("disaster.su_mac_il_sistema_si")}</p>
        )}
      </div>

      <div className="panel">
        <h2>{t("disaster.come_ripartire_su_un_computer")}</h2>
        <ol className="steps">
          <li>{t("disaster.collega_il_disco_dei_backup")}</li>
          <li>{t("disaster.apri_universal_backup_dalla_cartella")}</li>
          <li>{t("disaster.vai_in_ripristino_premi_apri")}</li>
          <li>{t("disaster.inserisci_la_password_se_il")}</li>
        </ol>
        <p className="muted small" style={{ marginBottom: 0 }}>{t("disaster.fai_una_prova_di_ripristino")}</p>
      </div>
    </>
  );
}
