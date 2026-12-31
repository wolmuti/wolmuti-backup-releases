// Tema chiaro o scuro: segue il computer, finché non se ne sceglie uno in Impostazioni.
export type Tema = "sistema" | "chiaro" | "scuro";
const KEY = "tema";
const scuro = matchMedia("(prefers-color-scheme: dark)");

export const tema = (): Tema => {
  const chiesto = new URLSearchParams(location.search).get("tema") ?? localStorage.getItem(KEY);
  return chiesto === "chiaro" || chiesto === "scuro" ? chiesto : "sistema";
};

export function applicaTema() {
  const x = tema();
  document.documentElement.dataset.tema = x === "sistema" ? (scuro.matches ? "scuro" : "chiaro") : x;
}

export function setTema(x: Tema) {
  if (x === "sistema") localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, x);
  applicaTema();
}

scuro.addEventListener("change", applicaTema);
applicaTema();
