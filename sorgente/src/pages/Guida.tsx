import { useState, type ReactNode } from "react";
import { lang, t } from "../i18n";
import { manuale, type Pezzo } from "../lib/manuale";
import { VIDEO, codice } from "../lib/video";
import { RiquadroVideo } from "../components/RiquadroVideo";
import { ErrorBox, useLoad } from "../components/ui";

/** Grassetto e codice dentro una riga del manuale. */
const riga = (x: string): ReactNode[] =>
  x.split(/(\*\*.+?\*\*|`.+?`)/).map((p, i) => (p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith("`") ? <code key={i}>{p.slice(1, -1)}</code> : p));

function Elemento({ p, n }: { p: Pezzo; n: number }) {
  switch (p.tipo) {
    case "h2": return <h2 id={`cap-${n}`} tabIndex={-1}>{riga(p.testo)}</h2>;
    case "h3": return <h3>{riga(p.testo)}</h3>;
    case "nota": return <p className="info">{riga(p.testo)}</p>;
    case "ul": return <ul>{p.voci.map((v, i) => <li key={i}>{riga(v)}</li>)}</ul>;
    case "ol": return <ol>{p.voci.map((v, i) => <li key={i}>{riga(v)}</li>)}</ol>;
    case "img": return <figure><img src={p.file} alt={p.testo} loading="lazy" /><figcaption>{p.testo}</figcaption></figure>;
    default: return <p>{riga(p.testo)}</p>;
  }
}

export default function Guida() {
  const [scelto, setScelto] = useState(VIDEO[0]);
  const [pezzi, , error] = useLoad(() => manuale(lang()), []);
  const vai = (n: number) => { const e = document.getElementById(`cap-${n}`); e?.scrollIntoView(); e?.focus(); };
  return (
    <>
      <div className="head"><h1>{t("comune.guida_e_video")}</h1></div>
      <RiquadroVideo video={scelto} />
      <div className="panel">
        <h2>{t("guida.altri_video")}</h2>
        <ul className="list">
          {VIDEO.filter((v) => v !== scelto).map((v) => (
            <li key={v.titolo}><button className="link" onClick={() => setScelto(v)}>{t(v.titolo)}</button>{!codice(v) && <span className="badge">{t("guida.video_in_arrivo")}</span>}</li>
          ))}
        </ul>
      </div>
      <ErrorBox error={error} />
      {pezzi && (
        <article className="panel manuale">
          <h2>{t("guida.manuale")}</h2>
          <nav aria-label={t("guida.capitoli")}>
            {pezzi.map((p, i) => p.tipo === "h2" && <button key={i} className="link" onClick={() => vai(i)}>{p.testo}</button>)}
          </nav>
          {pezzi.map((p, i) => <Elemento key={i} p={p} n={i} />)}
        </article>
      )}
    </>
  );
}
