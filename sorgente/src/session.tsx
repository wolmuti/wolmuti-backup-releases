import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import logo from "./assets/wolmuti.png";
import { ErrorBox } from "./components/ui";
import { LINGUE, lang, setLang, t, type Lang } from "./i18n";
import { api, errMsg, type Stato } from "./lib/api";
import condizioniIt from "../legal/CONDIZIONI-IT.txt?raw";
import conditionsEn from "../legal/CONDITIONS-EN.txt?raw";
import conditionsFr from "../legal/CONDITIONS-FR.txt?raw";
import condicoesPt from "../legal/CONDICOES-PT.txt?raw";
import condicionesEs from "../legal/CONDICIONES-ES.txt?raw";

const Ctx = createContext<{ stato: Stato; ricarica: () => void } | null>(null);
export const useStato = () => useContext(Ctx)!;
export const testoCondizioni = () => ({ it: condizioniIt, en: conditionsEn, fr: conditionsFr, pt: condicoesPt, es: condicionesEs })[lang()];

export function SceltaLingua() {
  return (
    <select className="lingua" aria-label={`${t("impostazioni.lingua")} / Language`} value={lang()} onChange={(e) => setLang(e.target.value as Lang)}>
      {Object.entries(LINGUE).map(([l, x]) => <option key={l} value={l} lang={l}>{x.nome}</option>)}
    </select>
  );
}

export function Sessione({ children }: { children: ReactNode }) {
  const [stato, setStato] = useState<Stato>();
  const [error, setError] = useState("");
  const ricarica = () => { api.stato().then(setStato).catch((e) => setError(errMsg(e))); };
  useEffect(() => { api.lingua(lang()).catch(() => {}).finally(ricarica); }, []);
  if (!stato) return <div className="gate">{error ? <div><ErrorBox error={error} /></div> : null}</div>;
  if (!stato.condizioni_accettate) return <Condizioni cambiate={stato.condizioni_cambiate} onDone={ricarica} />;
  return <Ctx.Provider value={{ stato, ricarica }}>{children}</Ctx.Provider>;
}

function Condizioni({ cambiate, onDone }: { cambiate: boolean; onDone: () => void }) {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const [uso, setUso] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="gate">
      <div>
        <div className="logo">
          <img src={logo} alt="wolmuti" />
          <h1>Wolmuti Backup <span className="beta">BETA</span></h1>
          <span style={{ marginLeft: "auto" }}><SceltaLingua /></span>
        </div>
        <ErrorBox error={error} />
        {cambiate && <p className="info">{t("session.condizioni_cambiate")}</p>}
        <p style={{ marginTop: 0 }}>
          {t("session.questa_e_una_versione_di")}
        </p>
        <div className="eula" tabIndex={0}>{testoCondizioni()}</div>
        <p className="muted small">
          {t("session.il_programma_non_e_ancora")}
        </p>
        <label className="check"><input type="checkbox" checked={a} onChange={(e) => setA(e.target.checked)} />{t("session.ho_letto_e_accetto_la")}</label>
        <label className="check"><input type="checkbox" checked={b} onChange={(e) => setB(e.target.checked)} />{t("session.approvo_specificamente_ai_sensi_degli")}</label>
        <label className="check"><input type="checkbox" checked={uso} onChange={(e) => setUso(e.target.checked)} />{t("session.facoltativo_invia_statistiche_d_uso")}</label>
        <button className="primary" style={{ marginTop: 10 }} disabled={!a || !b} onClick={() => api.accetta(uso).then(onDone).catch((e) => setError(errMsg(e)))}>
          {t("session.accetto_e_continuo")}
        </button>
      </div>
    </div>
  );
}
