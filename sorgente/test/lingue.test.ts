// Blocca la pubblicazione se in una lingua manca un testo dell'interfaccia, delle novità o del manuale.
import { readFileSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";

const LINGUE = ["it", "en", "fr", "pt", "es"];
const json = (f: string) => JSON.parse(readFileSync(`lingue/${f}.json`, "utf8"));
const segnaposti = (x: string) => [...new Set(x.match(/\{\d+\}/g))].sort().join();
const base: Record<string, string> = json("interfaccia/it");
const codice = (readdirSync("src", { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(`src/${f}`, "utf8")).join("\n");

test.each(LINGUE)("interfaccia completa: %s", (l) => {
  const m = json(`interfaccia/${l}`);
  expect(Object.keys(m).sort()).toEqual(Object.keys(base).sort());
  for (const [k, v] of Object.entries<string>(m)) {
    expect(v.trim(), k).not.toBe("");
    expect(segnaposti(v), k).toBe(segnaposti(base[k]));
  }
});

test("nessuna chiave inutilizzata", () => {
  const composte = /^impostazioni\.(aggiunto|modificato|risolto)$/;
  expect(Object.keys(base).filter((k) => !composte.test(k) && !codice.includes(`"${k}"`))).toEqual([]);
});

test.each(LINGUE)("novità complete: %s", (l) => {
  const [a, b] = [json("novita/it"), json(`novita/${l}`)];
  expect(b.versione).toBe(JSON.parse(readFileSync("package.json", "utf8")).version);
  for (const k of ["aggiunto", "modificato", "risolto"]) expect(b[k].length, k).toBe(a[k].length);
});

test.each(LINGUE)("manuale completo: %s", (l) => {
  const forma = (x: string) => readFileSync(`docs/manuale/manuale-${x}.md`, "utf8").trim().split("\n").map((r) => /^(#+ |- |\d+\. |> |!\[)?/.exec(r)![0].replace(/^\d+/, "1")).join("|");
  expect(forma(l)).toBe(forma("it"));
});

test("condizioni con le stesse clausole e la stessa versione", () => {
  for (const f of ["CONDIZIONI-IT", "CONDITIONS-EN", "CONDITIONS-FR", "CONDICOES-PT", "CONDICIONES-ES"]) {
    const x = readFileSync(`legal/${f}.txt`, "utf8");
    expect(x.match(/^\d+\. /gm)?.length, f).toBe(14);
    expect(x.split("\n")[2], f).toMatch(/: 2 - /);
    expect(readFileSync("legal/LICENZA-LICENSE.txt", "utf8"), f).toContain(x.trim());
  }
});
