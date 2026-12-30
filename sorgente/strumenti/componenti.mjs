// Elenco dei componenti di altri autori: src/componenti.json (finestra Assistenza) e public/THIRD-PARTY.txt (testi delle licenze).
// Uso: node strumenti/componenti.mjs [--controlla]   (con --controlla fallisce se l'elenco non è aggiornato)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";

const leggi = (f) => readFileSync(f, "utf8");
const testi = (dir) => readdirSync(dir).filter((f) => /^(licen[cs]e|copying|notice|copyright|unlicense)/i.test(f) && !/\.(rs|js|json|html)$/.test(f)).sort()
  .flatMap((f) => { try { return [leggi(join(dir, f)).replace(/\r/g, "").trim()]; } catch { return []; } }).filter(Boolean);
const voci = [];

// Rust: solo ciò che finisce nel programma, per tutti i sistemi (non gli strumenti di compilazione e di prova).
const m = JSON.parse(execFileSync("cargo", ["metadata", "--format-version", "1", "--locked", "--manifest-path", "src-tauri/Cargo.toml"], { maxBuffer: 1 << 28 }));
const pacchetti = new Map(m.packages.map((p) => [p.id, p])), nodi = new Map(m.resolve.nodes.map((n) => [n.id, n]));
const visti = new Set(), da = [m.resolve.root ?? m.workspace_members[0]];
while (da.length) {
  const id = da.pop();
  if (visti.has(id)) continue;
  visti.add(id);
  for (const d of nodi.get(id).deps) if (d.dep_kinds.some((k) => k.kind === null)) da.push(d.pkg);
}
for (const id of visti) {
  const p = pacchetti.get(id);
  if (!p.source) continue;
  voci.push({ n: p.name, v: p.version, a: p.authors.map((x) => x.replace(/\s*<[^>]*>/, "")).join(", ") || `${p.name} contributors`, l: p.license ?? p.license_file ?? "", u: p.repository ?? p.homepage ?? `https://crates.io/crates/${p.name}`, t: testi(dirname(p.manifest_path)) });
}

// npm: solo le dipendenze del programma.
const blocco = JSON.parse(leggi("package-lock.json")).packages;
for (const [dir, x] of Object.entries(blocco)) {
  if (!dir || x.dev || x.optional || !existsSync(join(dir, "package.json"))) continue;
  const p = JSON.parse(leggi(join(dir, "package.json")));
  const autore = typeof p.author === "string" ? p.author : p.author?.name;
  const t = testi(dir);
  voci.push({ n: p.name, v: p.version, a: autore?.replace(/\s*<[^>]*>/, "") || /copyright (?:\(c\) )?(?:\d{4}[-, ]*(?:present)?)*\s*(.+)/i.exec(t[0] ?? "")?.[1]?.slice(0, 80) || `${p.name} contributors`, l: typeof p.license === "string" ? p.license : "", u: (typeof p.repository === "string" ? p.repository : p.repository?.url ?? p.homepage ?? "").replace(/^git\+/, "").replace(/^git:/, "https:").replace(/\.git$/, ""), t });
}

// Componenti che entrano nei pacchetti senza passare da cargo o npm.
voci.push(
  { n: "WebKitGTK, GTK 3 (AppImage)", v: "Ubuntu 22.04", a: "WebKitGTK and GNOME contributors", l: "LGPL-2.1-or-later", u: "https://webkitgtk.org", t: [] },
  { n: "AppImage runtime (AppImage)", v: "2", a: "AppImage contributors", l: "MIT", u: "https://github.com/AppImage", t: [] },
  { n: "NSIS (Windows)", v: "3", a: "NSIS contributors", l: "Zlib", u: "https://nsis.sourceforge.io", t: [] },
  { n: "Microsoft Edge WebView2 (Windows)", v: "", a: "Microsoft", l: "Microsoft Software License", u: "https://developer.microsoft.com/microsoft-edge/webview2", t: [] },
  { n: "Ubuntu, Linux (ISO)", v: "24.04", a: "Canonical, Linux contributors", l: "GPL-2.0, others", u: "https://wolmuti.com", t: [] },
);
voci.sort((x, y) => x.n.localeCompare(y.n, "en") || x.v.localeCompare(y.v));
const senza = voci.filter((x) => !x.l);
if (senza.length) { console.error("Senza licenza:", senza.map((x) => x.n)); process.exit(1); }

const gruppi = new Map();
for (const x of voci) for (const t of x.t) {
  const h = createHash("sha256").update(t.replace(/\s+/g, " ")).digest("hex");
  if (!gruppi.has(h)) gruppi.set(h, { t, di: [] });
  gruppi.get(h).di.push(`${x.n} ${x.v}`);
}
const json = "[\n" + voci.map(({ t, ...x }) => JSON.stringify(x)).join(",\n") + "\n]\n";
const testo = `WOLMUTI BACKUP - COMPONENTI DI ALTRI AUTORI / THIRD-PARTY COMPONENTS
Ogni componente segue la propria licenza. / Each component follows its own licence.

Sorgenti: wolmuti fornisce su richiesta, scrivendo a support@wolmuti.com, il codice sorgente dei componenti con licenza GPL, LGPL o MPL
contenuti nei pacchetti e nella ISO. Sono gli originali degli autori, senza modifiche; per la ISO sono i pacchetti di Ubuntu 24.04,
elencati nel file dei pacchetti accanto alla ISO.
Source code: wolmuti provides on request, writing to support@wolmuti.com, the source code of the GPL, LGPL or MPL components contained in
the packages and in the ISO. They are the authors' originals, unmodified; for the ISO they are the Ubuntu 24.04 packages listed in the
package file next to the ISO.

${voci.map((x) => `${x.n} ${x.v}\n  ${x.a}\n  ${x.l}\n  ${x.u}`).join("\n")}

${[...gruppi.values()].map((g) => `${"=".repeat(100)}\n${g.di.join(", ")}\n${"-".repeat(100)}\n${g.t}`).join("\n\n")}
`;
const file = [["src/componenti.json", json], ["public/THIRD-PARTY.txt", testo]];
if (process.argv.includes("--controlla")) {
  if (leggi(file[0][0]) !== json) { console.error("Elenco dei componenti da aggiornare: node strumenti/componenti.mjs"); process.exit(1); }
} else for (const [f, t] of file) writeFileSync(f, t);
console.log(`${voci.length} componenti, ${gruppi.size} testi di licenza`);
