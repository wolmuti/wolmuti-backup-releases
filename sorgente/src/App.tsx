import { useCallback, useEffect, useState } from "react";
import { HashRouter, NavLink, Route, Routes } from "react-router-dom";
import logo from "./assets/wolmuti.png";
import { t, type Chiave } from "./i18n";
import { api, isTauri, type Aggiornamento as Agg } from "./lib/api";
import { SceltaLingua, Sessione, useStato } from "./session";
import { Icona, type NomeIcona } from "./components/Icona";
import { AggiornaButton } from "./components/AggiornaButton";
import Panoramica from "./pages/Panoramica";
import Lavori from "./pages/Lavori";
import EditorLavoro from "./pages/EditorLavoro";
import Ripristino from "./pages/Ripristino";
import Clona from "./pages/Clona";
import Disaster from "./pages/Disaster";
import Cronologia from "./pages/Cronologia";
import Guida from "./pages/Guida";
import Impostazioni from "./pages/Impostazioni";
import Assistenza from "./pages/Assistenza";

export default function App() {
  return <Sessione><Principale /></Sessione>;
}

const MENU: [string, NomeIcona, Chiave][] = [
  ["/", "casa", "comune.inizio"], ["/lavori", "backup", "comune.backup"], ["/ripristino", "ripristino", "comune.ripristino"],
  ["/clona", "clona", "comune.clona_disco"], ["/disaster", "emergenza", "comune.emergenza"],
];
const ALTRO: [string, NomeIcona, Chiave][] = [
  ["/cronologia", "cronologia", "comune.registro"], ["/guida", "guida", "comune.guida_e_video"],
  ["/impostazioni", "impostazioni", "comune.impostazioni"], ["/assistenza", "assistenza", "comune.assistenza"],
];
const Voce = ([a, icona, nome]: [string, NomeIcona, Chiave]) => <NavLink key={a} to={a} end={a === "/"} title={t(nome)}><Icona nome={icona} /><span>{t(nome)}</span></NavLink>;

function Principale() {
  const { stato } = useStato();
  // undefined: controllo mai riuscito; null: nessuna versione più recente.
  const [agg, setAgg] = useState<Agg | null>();
  const cerca = useCallback(() => { api.cercaAggiornamento().then(setAgg).catch(() => setAgg(undefined)); }, []);
  useEffect(() => { if (isTauri()) cerca(); }, [cerca]);
  return (
    <HashRouter>
      <div className="app">
        <a className="salta" href="#contenuto" onClick={(e) => { e.preventDefault(); document.getElementById("contenuto")?.focus(); }}>{t("comune.salta")}</a>
        <aside className="sidebar">
          <div className="brand"><img src={logo} alt="wolmuti" /><div><strong>Wolmuti Backup</strong><span className="beta">BETA</span></div></div>
          <nav aria-label={t("comune.menu")}>{MENU.map(Voce)}<hr />{ALTRO.map(Voce)}</nav>
        </aside>
        <main id="contenuto" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Panoramica />} />
            <Route path="/lavori" element={<Lavori />} />
            <Route path="/lavori/:id" element={<EditorLavoro />} />
            <Route path="/ripristino" element={<Ripristino />} />
            <Route path="/clona" element={<Clona />} />
            <Route path="/disaster" element={<Disaster />} />
            <Route path="/cronologia" element={<Cronologia />} />
            <Route path="/guida" element={<Guida />} />
            <Route path="/impostazioni" element={<Impostazioni />} />
            <Route path="/assistenza" element={<Assistenza />} />
          </Routes>
        </main>
        <footer>
          <span>{t("comune.versione", stato.versione)} BETA{stato.portatile ? t("comune.portatile") : ""}</span>
          {location.search.includes("demo") && !isTauri() && <strong>{t("comune.demo")}</strong>}
          <span className="agg" role="status">
            {agg ? <><strong>{t("comune.e_disponibile_la_versione")} {agg.versione}</strong><AggiornaButton agg={agg} /></>
              : agg === null ? <>✓ {t("comune.aggiornato")}</>
              : <button className="link" onClick={cerca}>{t("impostazioni.cerca_aggiornamenti")}</button>}
          </span>
          <SceltaLingua />
        </footer>
      </div>
    </HashRouter>
  );
}
