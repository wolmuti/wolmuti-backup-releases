import { useCallback, useEffect, useState, type ReactNode } from "react";
import { locale, t } from "../i18n";
import { errMsg, type Esito, type Tipo } from "../lib/api";

/** Carica dati asincroni e permette di ricaricarli. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[]): [T | undefined, () => void, string] {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  const run = useCallback(fn, deps);
  useEffect(() => {
    let vivo = true;
    run().then((d) => vivo && (setData(d), setError(""))).catch((e) => vivo && setError(errMsg(e)));
    return () => { vivo = false; };
  }, [run, tick]);
  return [data, useCallback(() => setTick((x) => x + 1), []), error];
}

export const ErrorBox = ({ error }: { error: string }) => (error ? <div className="error" role="alert">{error}</div> : null);
export const Notice = ({ children }: { children?: ReactNode }) => (children ? <div className="notice" role="status">{children}</div> : null);

export const nomeTipo = (x: Tipo | "") =>
  ({ full: t("comune.completo"), incrementale: t("comune.incrementale"), differenziale: t("comune.differenziale"), "": "" })[x];
export const TipoBadge = ({ tipo }: { tipo: Tipo | "" }) => (tipo ? <span className={`badge ${tipo}`}>{nomeTipo(tipo)}</span> : null);
export const nomeEsito = (e: Esito) =>
  ({ ok: t("comune.riuscito"), avvisi: t("comune.riuscito_con_avvisi"), errore: t("comune.non_riuscito"), annullato: t("comune.annullato") })[e];
export const EsitoBadge = ({ esito }: { esito: Esito }) => <span className={`badge ${esito}`}>{nomeEsito(esito)}</span>;

export function dim(b: number): string {
  const u = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  while (b >= 1000 && i < 4) { b /= 1000; i++; }
  return `${b.toLocaleString(locale(), { maximumFractionDigits: i > 1 ? 1 : 0 })} ${u[i]}`;
}
export const num = (n: number) => n.toLocaleString(locale());

export function quando(iso: string): string {
  const d = new Date(iso);
  const ora = d.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" });
  const g = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((g(d) - g(new Date())) / 864e5);
  if (diff === 0) return t("comune.oggi_alle", ora);
  if (diff === -1) return t("comune.ieri_alle", ora);
  if (diff === 1) return t("comune.domani_alle", ora);
  return `${d.toLocaleDateString(locale(), { weekday: "short", day: "numeric", month: "short" })}, ${ora}`;
}
export const dataOra = (iso: string) => new Date(iso).toLocaleString(locale(), { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
export function durata(a: string, b: string): string {
  const s = Math.max(0, Math.round((+new Date(b) - +new Date(a)) / 1000));
  return s < 60 ? `${s} s` : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`;
}
