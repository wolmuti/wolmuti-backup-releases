# Wolmuti Backup

Backup per Windows, macOS e Linux. Tauri 2 + React; motore in Rust. Codice e comandi: `sorgente/README.md`.

- Valgono le policy Wolmuti, che si modificano solo nel progetto POLICY WOLMUTI. Pubblicare, cancellare o cambiare il sito solo dopo il sì di Alex.
- Ogni testo visibile sta in `sorgente/lingue/` in it, en, fr, pt (Portogallo), es; mai nel codice. Anche novità, manuale e condizioni sono in cinque lingue: `npm test` blocca ciò che manca.
- Il nome è «Wolmuti Backup». Anche l'eseguibile è `wolmuti-backup` (dalla 0.1.0-beta.5); su Linux il vecchio comando `universal-backup` lo richiama, per i servizi già registrati. I nomi interni restano «universal-backup» (cartelle dei dati, chiavi di registro, servizio, `com.wolmuti.universalbackup`): cambiarli farebbe perdere dati e aggiornamenti a chi lo usa già.
- Se cambiano le condizioni: aumentare `VERSIONE_CONDIZIONI` in `dati.rs`, poi `python3 sorgente/legal/unisci.py`.
- Se cambiano i componenti: `node sorgente/strumenti/componenti.mjs`.
- La cartella `v<versione>/` di una versione pubblicata non si modifica mai: si fa una versione nuova. Nel repository, nel ramo `iso` e sul sito resta solo la versione attuale: quando ne esce una, la precedente si toglie (rimane nella cronologia di git).
- Il repository è pubblico: mai chiavi, password, dati di persone.
