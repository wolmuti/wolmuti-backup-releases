// Prepara la voce «universal-backup» di Software wolmuti (sito) dai file di una versione già firmata.
// Uso: node strumenti/voce-sito.mjs CARTELLA-DELLA-VERSIONE [CARTELLA-DELLE-PARTI-DELLA-ISO] > voce.json
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
const [cartella, iso] = process.argv.slice(2);
const v = JSON.parse(readFileSync(new URL("../package.json", import.meta.url))).version;
const N = `WolmutiBackup_${v}_`, ci = new Set(readdirSync(cartella));
const LINGUE = ["it", "en", "fr", "pt", "es"];
const testi = (...t) => Object.fromEntries(LINGUE.map((l, i) => [l, t[i]]));
const INSTALLER = testi("programma da installare", "installer", "programme à installer", "programa para instalar", "programa para instalar");
const PORTATILE = testi("portatile, si avvia senza installare", "portable, runs without installing", "portable, sans installation", "portátil, sem instalar", "portátil, sin instalar");
const PC = testi("processore Intel o AMD", "Intel or AMD processor", "processeur Intel ou AMD", "processador Intel ou AMD", "procesador Intel o AMD");
const ARM = testi("processore ARM", "ARM processor", "processeur ARM", "processador ARM", "procesador ARM");
const unisci = (inizio, ...pezzi) => Object.fromEntries(LINGUE.map((l) => [l, [inizio, ...pezzi.map((p) => (typeof p === "string" ? p : p[l]))].join(" – ")]));
const file = [];
const metti = (os, nome, t, altro = {}) => { if (!ci.has(N + nome)) throw new Error(`manca ${N}${nome}`); file.push({ os, nome: N + nome, ...t, ...altro }); };
for (const [a, p] of [["x64", PC], ["arm64", ARM]]) {
  metti("windows", `Windows_${a}_setup.exe`, unisci("Windows 10/11", p, INSTALLER));
  metti("windows", `Windows_${a}_portable.zip`, unisci("Windows 10/11", p, PORTATILE));
}
metti("macos", "macOS_universal.dmg", unisci("macOS 11+", "Apple Silicon, Intel", ".dmg"));
metti("macos", "macOS_universal.zip", unisci("macOS 11+", "Apple Silicon, Intel", ".zip"));
for (const [a, p] of [["x64", PC], ["arm64", ARM]]) {
  metti("linux", `Linux_${a}.deb`, unisci("Ubuntu, Debian, Mint", p, ".deb"));
  metti("linux", `Linux_${a}.rpm`, unisci("Fedora, openSUSE", p, ".rpm"));
  metti("linux", `Linux_${a}_portable.AppImage`, unisci("Linux", p, PORTATILE));
}
const AGG = testi("Aggiornamento", "Update", "Mise à jour", "Atualização", "Actualización");
for (const f of ["Windows_x64_portable.exe", "Windows_arm64_portable.exe", "macOS_universal.app.tar.gz"]) metti("aggiornamento", f, AGG);
const MANUALE = { it: ["Manuale in italiano", "Manual in Italian", "Manuel en italien", "Manual em italiano", "Manual en italiano"], en: ["Manuale in inglese", "Manual in English", "Manuel en anglais", "Manual em inglês", "Manual en inglés"], fr: ["Manuale in francese", "Manual in French", "Manuel en français", "Manual em francês", "Manual en francés"], pt: ["Manuale in portoghese", "Manual in Portuguese", "Manuel en portugais", "Manual em português", "Manual en portugués"], es: ["Manuale in spagnolo", "Manual in Spanish", "Manuel en espagnol", "Manual em espanhol", "Manual en español"] };
for (const l of LINGUE) metti("manuale", `manual_${l}.pdf`, testi(...MANUALE[l].map((x) => `${x} (PDF)`)), { lingua: l });
const firmato = (f) => ({ file: N + f, sig: readFileSync(`${cartella}/${N}${f}.sig`, "utf8").trim() });
const DESCRIZIONI = JSON.parse(readFileSync(new URL("../lingue/sito.json", import.meta.url)));
const voce = {
  nome: "Wolmuti Backup", nome_en: "Wolmuti Backup", versione: v, data: new Date().toISOString().slice(0, 10), repo: "wolmuti/wolmuti-backup-releases", tag: `v${v}`,
  pagina: "https://wolmuti.com/it/universal-backup/", youtube_it: "", youtube_en: "", demo: true,
  ...Object.fromEntries(LINGUE.map((l) => [`descrizione_${l}`, DESCRIZIONI[l]])),
  file,
  aggiornamento: {
    "windows-x86_64": firmato("Windows_x64_setup.exe"), "windows-aarch64": firmato("Windows_arm64_setup.exe"),
    "windows-portable-x86_64": firmato("Windows_x64_portable.exe"), "windows-portable-aarch64": firmato("Windows_arm64_portable.exe"),
    "darwin-x86_64": firmato("macOS_universal.app.tar.gz"), "darwin-aarch64": firmato("macOS_universal.app.tar.gz"),
    "linux-x86_64": firmato("Linux_x64_portable.AppImage"), "linux-aarch64": firmato("Linux_arm64_portable.AppImage"),
  },
};
if (iso) {
  const parti = readdirSync(iso).filter((f) => /\.iso\.\d{3}$/.test(f)).sort().map((f) => `${iso}/${f}`);
  voce.iso = { nome: `${N}x64.iso`, ramo: "iso", byte: parti.reduce((t, f) => t + statSync(f).size, 0), sha256: parti.map((f) => createHash("sha256").update(readFileSync(f)).digest("hex")) };
}
console.log(JSON.stringify(voce, null, 1));
