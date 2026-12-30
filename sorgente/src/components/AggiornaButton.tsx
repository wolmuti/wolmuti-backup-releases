import { useState } from "react";
import { t } from "../i18n";
import { api, apriUrl, errMsg, type Aggiornamento } from "../lib/api";

/** «Aggiorna ora»: scarica il pacchetto firmato, lo installa e riavvia. Per .deb e .rpm apre la pagina di download. */
export function AggiornaButton({ agg }: { agg: Aggiornamento }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!agg.automatico || error)
    return (
      <span className="row">
        {error && <span className="small">{t("aggiornabutton.aggiornamento_automatico_non_riuscito")}: {error}</span>}
        <button className="primary" onClick={() => apriUrl(agg.pagina || "https://wolmuti.com")}>{t("aggiornabutton.scarica_da_wolmuti_com")}</button>
      </span>
    );
  return (
    <button className="primary" disabled={busy} onClick={() => { setBusy(true); api.installaAggiornamento().catch((e) => setError(errMsg(e))).finally(() => setBusy(false)); }}>
      {busy ? t("aggiornabutton.scarico_e_installo") : t("aggiornabutton.aggiorna_ora")}
    </button>
  );
}
