import { Link } from "react-router-dom";
import { t } from "../i18n";
import { apriUrl } from "../lib/api";
import { codice as cerca, type Video } from "../lib/video";

/** Riquadro 16:9 del video. Non carica nulla da YouTube: il video si apre nel browser quando si preme il pulsante. */
export function RiquadroVideo({ video, guida }: { video: Video; guida?: boolean }) {
  const codice = cerca(video);
  return (
    <section className="video" aria-label={t(video.titolo)}>
      <div>
        <h2>{t(video.titolo)}</h2>
        {video.titolo === "guida.come_iniziare" && <ol><li>{t("guida.passo_1")}</li><li>{t("guida.passo_2")}</li><li>{t("guida.passo_3")}</li></ol>}
        {codice ? (
          <>
            <button className="primary" onClick={() => apriUrl(`https://www.youtube.com/watch?v=${codice}`)}>▶ {t("guida.guarda_il_video")}</button>
            <p className="small">{t("guida.si_apre_su_youtube")}</p>
          </>
        ) : (
          <p className="small"><span className="etichetta">{t("guida.video_in_arrivo")}</span> {t("guida.intanto_il_manuale")}</p>
        )}
        {guida && <Link className="button" to="/guida">{t("guida.apri_la_guida")}</Link>}
      </div>
    </section>
  );
}
