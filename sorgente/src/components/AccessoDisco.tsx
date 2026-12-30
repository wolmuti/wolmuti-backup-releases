import { t } from "../i18n";
import { apriUrl } from "../lib/api";
import { useStato } from "../session";

/** Su Mac, finché manca l'«Accesso completo al disco», spiega come concederlo. */
export function AccessoDisco() {
  const { stato, ricarica } = useStato();
  if (stato.accesso_disco) return null;
  return (
    <div className="panel">
      <h2>{t("accessodisco.permesso_per_leggere_tutti_i")}</h2>
      <p style={{ marginTop: 0 }}>{t("accessodisco.macos_protegge_alcune_cartelle_come")}</p>
      <div className="row">
        <button className="primary" onClick={() => apriUrl("x-apple.systempreferences:com.apple.preference.security?Privacy_AllFiles")}>{t("accessodisco.apri_le_impostazioni_di_sistema")}</button>
        <button onClick={() => ricarica()}>{t("accessodisco.controlla_di_nuovo")}</button>
      </div>
      <p className="muted small" style={{ marginBottom: 0 }}>{t("accessodisco.se_universal_backup_non_e")}</p>
    </div>
  );
}
