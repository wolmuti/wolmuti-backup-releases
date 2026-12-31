// Schermate del manuale (public/manuale/, usate anche dalla Guida nel programma) e PDF in cinque lingue.
// Uso: npm run dev in un altro terminale, poi node docs/manuale/genera.mjs [cartella dei PDF]. Servono playwright e cwebp.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const R = new URL("../../", import.meta.url).pathname, USCITA = process.argv[2] ?? R + "docs/pdf";
const V = JSON.parse(readFileSync(R + "package.json", "utf8")).version;
const TITOLI = { it: ["Manuale d'uso", "versione"], en: ["User guide", "version"], fr: ["Manuel d'utilisation", "version"], pt: ["Manual de utilização", "versão"], es: ["Manual de uso", "versión"] };
const b64 = (f, t) => `data:${t};base64,${readFileSync(f).toString("base64")}`;
const FONT = ["inter", "montserrat"].map((f) => `@font-face{font-family:${f};font-weight:100 900;src:url(${b64(`${R}node_modules/@fontsource-variable/${f}/files/${f}-latin-wght-normal.woff2`, "font/woff2")})}`).join("");
const CSS = `${FONT}@page{size:A4;margin:18mm 18mm 20mm}body{font-family:inter,sans-serif;color:#1f2937;font-size:10.5pt;line-height:1.55;margin:0}
.cop{background:#0f2a43;color:#fff;border-radius:16px;padding:26px 30px;display:flex;gap:22px;align-items:center;margin-bottom:22px}.cop img{width:84px;border-radius:18px}
h1,h2,h3{font-family:montserrat,sans-serif}.cop h1{margin:0;font-size:25pt;line-height:1.15}.cop p{margin:6px 0 0;color:#dbeafe}.beta{background:#1c74bd;font-size:9pt;padding:3px 9px;border-radius:99px;vertical-align:middle}
h2{font-size:15pt;color:#0f2a43;margin:24px 0 6px;break-after:avoid}h3{font-size:11.5pt;margin:14px 0 4px;break-after:avoid}p{margin:6px 0}li{margin:3px 0}ul,ol{padding-left:20px;margin:6px 0}
figure{margin:12px 0;break-inside:avoid}figure img{width:100%;border:1px solid #d5dde6;border-radius:12px}figcaption{font-size:9pt;color:#5b6776;margin-top:4px}
.nota{background:#e8f3fc;border-radius:10px;padding:10px 14px;break-inside:avoid}code{background:#eef2f7;border-radius:4px;padding:1px 4px;font-size:9.5pt}`;
const riga = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`(.+?)`/g, "<code>$1</code>");
const b = await chromium.launch();
rmSync(R + "public/manuale", { recursive: true, force: true }); mkdirSync(R + "public/manuale", { recursive: true }); mkdirSync(USCITA, { recursive: true });
for (const [l, [sotto, versione]] of Object.entries(TITOLI)) {
  const testi = JSON.parse(readFileSync(`${R}lingue/interfaccia/${l}.json`, "utf8"));
  const p = await b.newPage({ deviceScaleFactor: 1.6 }), out = []; let elenco = "", n = 0;
  const chiudi = () => { if (elenco) out.push(`</${elenco}>`); elenco = ""; };
  for (const x of readFileSync(`${R}docs/manuale/manuale-${l}.md`, "utf8").split("\n")) {
    const voce = /^(- |\d+\. )(.*)/.exec(x), img = /^!\[(.*?)\]\((\S*) (\d+)x(\d+)(?: (\S+))?\)/.exec(x);
    if (voce) { const t = voce[1] === "- " ? "ul" : "ol"; if (elenco !== t) { chiudi(); out.push(`<${t}>`); elenco = t; } out.push(`<li>${riga(voce[2])}</li>`); continue; }
    chiudi();
    if (img) {
      const dove = img[2].replace(/^-$/, "").replace("{PC}", testi["demo.pc_ufficio"]).replace("{DOC}", encodeURIComponent(testi["demo.documenti_ufficio"]));
      await p.setViewportSize({ width: +img[3], height: +img[4] });
      await p.goto(`http://localhost:1420/?lingua=${l}&tema=chiaro&${img[5] ?? ""}#/${dove}`); await p.waitForTimeout(img[5] ? 4000 : 700);
      const id = /vai=(\w+)/.exec(img[5] ?? "")?.[1]; if (id) { await p.locator("#" + id).evaluate((x) => x.scrollIntoView()); await p.waitForTimeout(300); }
      const f = `${R}public/manuale/${l}-${++n}.webp`; await p.screenshot({ path: "/tmp/s.png" });
      execFileSync("cwebp", ["-quiet", "-q", "80", "/tmp/s.png", "-o", f]);
      out.push(`<figure><img src="${b64(f, "image/webp")}" alt="${img[1]}"><figcaption>${riga(img[1])}</figcaption></figure>`);
    } else if (x.startsWith("### ")) out.push(`<h3>${riga(x.slice(4))}</h3>`);
    else if (x.startsWith("## ")) out.push(`<h2>${riga(x.slice(3))}</h2>`);
    else if (x.startsWith("> ")) out.push(`<p class="nota">${riga(x.slice(2))}</p>`);
    else if (x.trim()) out.push(`<p>${riga(x)}</p>`);
  }
  chiudi();
  const h = `/tmp/m-${l}.html`;
  writeFileSync(h, `<!doctype html><html lang="${l}"><meta charset="utf-8"><title>Wolmuti Backup - ${sotto}</title><style>${CSS}</style><div class="cop"><img alt="" src="${b64(R + "src/assets/wolmuti.png", "image/png")}"><div><h1>Wolmuti Backup <span class="beta">BETA</span></h1><p>${sotto} · ${versione} ${V} · Wolmuti</p></div></div>${out.join("\n")}</html>`);
  await p.goto("file://" + h);
  await p.pdf({ path: `${USCITA}/WolmutiBackup_${V}_manual_${l}.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  await p.close(); console.log(l, n);
}
await b.close();
