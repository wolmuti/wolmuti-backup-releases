import { t } from "../i18n";

/** Chiede conferma prima di un'operazione. Il pulsante dice che cosa succede; `rosso` per ciò che cancella. */
export function conferma(testo: string, azione: string, rosso = true): Promise<boolean> {
  return new Promise((fatto) => {
    const d = document.createElement("dialog");
    d.className = "conferma";
    const p = document.createElement("p");
    p.id = "conferma-testo";
    p.textContent = testo;
    d.setAttribute("aria-labelledby", p.id);
    const riga = document.createElement("div");
    riga.className = "row";
    const pulsante = (nome: string, classe: string, esito: boolean) => {
      const b = document.createElement("button");
      b.textContent = nome;
      b.className = classe;
      b.addEventListener("click", () => d.close(esito ? "si" : ""));
      riga.append(b);
      return b;
    };
    const no = pulsante(t("editorlavoro.annulla"), "", false);
    pulsante(azione, rosso ? "elimina" : "primary", true);
    d.append(p, riga);
    d.addEventListener("close", () => { d.remove(); fatto(d.returnValue === "si"); });
    document.body.append(d);
    d.showModal();
    no.focus();
  });
}
