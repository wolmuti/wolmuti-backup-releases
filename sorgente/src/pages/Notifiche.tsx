import { useEffect, useState } from "react";
import { t } from "../i18n";
import { api, errMsg, type Smtp } from "../lib/api";
import { ErrorBox, Notice } from "../components/ui";

export default function Notifiche() {
  const [s, setS] = useState<Smtp>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.smtp().then(setS).catch((e) => setError(errMsg(e))); }, []);
  if (!s) return <ErrorBox error={error} />;
  const set = (x: Partial<Smtp>) => setS({ ...s, ...x });
  const fai = async (f: () => Promise<void>, ok: string) => {
    setBusy(true); setError(""); setNotice("");
    try { await f(); setNotice(ok); } catch (e) { setError(errMsg(e)); } finally { setBusy(false); }
  };
  const pronto = s.server.trim() && s.mittente.includes("@") && s.destinatari.includes("@");
  return (
      <div className="panel" id="notifiche">
        <h2>{t("comune.notifiche_email")}</h2>
        <ErrorBox error={error} /><Notice>{notice}</Notice>
        <label className="check"><input type="checkbox" checked={s.attivo} onChange={(e) => set({ attivo: e.target.checked })} />{t("notifiche.invia_un_email_con_l")}</label>
        <div className="grid" style={{ marginTop: 10 }}>
          <label className="field s2">{t("notifiche.server_smtp")}<input value={s.server} placeholder="smtp.esempio.it" onChange={(e) => set({ server: e.target.value })} /></label>
          <label className="field">{t("notifiche.sicurezza")}
            <select value={s.sicurezza} onChange={(e) => { const v = e.target.value as Smtp["sicurezza"]; set({ sicurezza: v, porta: v === "tls" ? 465 : v === "starttls" ? 587 : 25 }); }}>
              <option value="starttls">STARTTLS</option><option value="tls">SSL/TLS</option><option value="nessuna">{t("editorlavoro.nessuna")}</option>
            </select>
          </label>
          <label className="field">{t("notifiche.porta")}<input type="number" value={s.porta} onChange={(e) => set({ porta: +e.target.value })} /></label>
          <label className="field s2">{t("notifiche.utente")}<input autoComplete="off" value={s.utente} onChange={(e) => set({ utente: e.target.value })} /></label>
          <label className="field s2">{t("editorlavoro.password")}<input type="password" autoComplete="new-password" value={s.password} placeholder={s.password_salvata ? t("notifiche.salvata_scrivi_per_cambiarla") : ""} onChange={(e) => set({ password: e.target.value })} /></label>
          <label className="field s2">{t("notifiche.mittente")}<input type="email" value={s.mittente} onChange={(e) => set({ mittente: e.target.value })} /></label>
          <label className="field s2">{t("notifiche.destinatari_separati_da_virgola")}<input value={s.destinatari} onChange={(e) => set({ destinatari: e.target.value })} /></label>
        </div>
        {s.sicurezza === "nessuna" && <p className="small" style={{ color: "var(--er)" }}>{t("notifiche.senza_cifratura_la_password_viaggia")}</p>}
        <p className="small muted">{t("notifiche.con_gmail_e_outlook_serve")}</p>
        <label className="check"><input type="checkbox" checked={s.notifica_desktop} onChange={(e) => set({ notifica_desktop: e.target.checked })} />{t("notifiche.mostra_anche_un_avviso_sul")}</label>
        <div className="row" style={{ marginTop: 12 }}>
          <button disabled={busy || (s.attivo && !pronto)} onClick={() => fai(async () => { await api.smtpSalva(s); setS(await api.smtp()); }, t("notifiche.impostazioni_salvate"))}>{t("notifiche.salva")}</button>
          <button disabled={busy || !pronto} onClick={() => fai(async () => { await api.smtpSalva(s); setS(await api.smtp()); await api.smtpProva(s); }, t("notifiche.impostazioni_salvate_email_di_prova", s.destinatari))}>{busy ? t("notifiche.attendi") : t("notifiche.invia_email_di_prova")}</button>
        </div>
        <p className="muted small" style={{ marginBottom: 0 }}>{t("notifiche.per_ogni_backup_scegli_tu")}</p>
      </div>
  );
}
