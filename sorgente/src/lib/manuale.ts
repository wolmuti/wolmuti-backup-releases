// Il manuale completo, letto dagli stessi file da cui si fanno i PDF (docs/manuale). Si apre anche senza internet.
import type { Lang } from "../i18n";

export type Pezzo =
  | { tipo: "h2" | "h3" | "p" | "nota"; testo: string }
  | { tipo: "ul" | "ol"; voci: string[] }
  | { tipo: "img"; testo: string; file: string };

const file = import.meta.glob<string>("../../docs/manuale/manuale-*.md", { query: "?raw", import: "default" });

export function analizza(testo: string, lingua: string): Pezzo[] {
  const pezzi: Pezzo[] = [];
  let immagini = 0;
  for (const riga of testo.split("\n")) {
    const voce = /^(- |\d+\. )(.*)/.exec(riga);
    if (voce) {
      const tipo = voce[1] === "- " ? "ul" : "ol";
      const ultimo = pezzi[pezzi.length - 1];
      if (ultimo?.tipo === tipo) (ultimo as { voci: string[] }).voci.push(voce[2]);
      else pezzi.push({ tipo, voci: [voce[2]] });
      continue;
    }
    const img = /^!\[(.*?)\]/.exec(riga);
    if (img) pezzi.push({ tipo: "img", testo: img[1], file: `manuale/${lingua}-${++immagini}.webp` });
    else if (riga.startsWith("### ")) pezzi.push({ tipo: "h3", testo: riga.slice(4) });
    else if (riga.startsWith("## ")) pezzi.push({ tipo: "h2", testo: riga.slice(3) });
    else if (riga.startsWith("> ")) pezzi.push({ tipo: "nota", testo: riga.slice(2) });
    else if (riga.trim()) pezzi.push({ tipo: "p", testo: riga });
  }
  return pezzi;
}

export async function manuale(lingua: Lang): Promise<Pezzo[]> {
  return analizza(await file[`../../docs/manuale/manuale-${lingua}.md`](), lingua);
}
