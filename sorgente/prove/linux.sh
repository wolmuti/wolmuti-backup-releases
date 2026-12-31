#!/bin/bash
# Prova dei pacchetti Linux su un sistema vero: versione precedente, aggiornamento dal vecchio nome, finestra, backup, ripristino, disinstallazione.
# Uso: prove/linux.sh PRECEDENTE.deb NUOVO.deb PORTATILE.AppImage programma-di-prova cartella-delle-schermate
# PRECEDENTE può essere "-" (ARM64: prima della 0.1.0-beta.5 non c'era). Attenzione: usa i dati di Universal Backup di questo utente.
set -u
VECCHIO=$1; NUOVO=$(realpath "$2"); APPIMAGE=$(realpath "$3"); MOTORE=$(realpath "$4"); FOTO=$5; mkdir -p "$FOTO"; KO=0
D=$HOME/.config/universal-backup; W=$HOME/ub-prova; A=$W/backup; X=/usr/bin/wolmuti-backup; XV=/usr/bin/universal-backup
ok() { echo "OK   $1"; }; ko() { echo "KO   $1"; KO=1; }
prova() { local n=$1; shift; if "$@"; then ok "$n"; else ko "$n"; fi; }
non() { ! "$@"; }
aspetta() { local n=$1; shift; for _ in $(seq 1 60); do "$@" > /dev/null 2>&1 && { ok "$n"; return; }; sleep 1; done; ko "$n"; }
esiti() { python3 -c "import json;print(sum(e['esito']=='ok' and e['operazione']=='backup' for e in json.load(open('$D/cronologia.json'))))" 2> /dev/null || echo 0; }
almeno() { [ "$(esiti)" -ge "$1" ]; }
rm -rf "$D" "$W"; mkdir -p "$D" "$W/dati/sotto" "$A"
echo ciao > "$W/dati/perché.txt"; head -c 3000000 /dev/urandom > "$W/dati/sotto/grande.bin"
ARCH=$("$MOTORE" crea "$A" "$(hostname -s)" Prova) || ko "archivio creato"

[ "$VECCHIO" = - ] || { sudo apt-get install -yqq "$(realpath "$VECCHIO")" > /dev/null; prova "versione precedente installata" test "$($XV --versione)" = 0.1.0-beta.4; }
# Condizioni della versione 1 già accettate, statistiche spente (la prova non invia nulla), una password salvata in chiaro come faceva la beta.4.
cat > "$D/impostazioni.json" <<J
{"condizioni":1,"lingua":"it","ultima_versione":"0.1.0-beta.5","statistiche_installazione":false,"statistiche_uso":false,"pianificatore":true,"avvio_automatico":true,
"smtp":{"attivo":false,"utente":"prova","password_salvata":true},
"lavori":[{"id":"prova","nome":"Prova","sorgenti":["$W/dati"],"destinazione":"$A","tipo":"incrementale","full_ogni":14,"conserva":3,"cifrato":false,
"immutabile":0,"compressione":1,"verifica":true,"notifica":"mai","creato":"2026-01-01T00:00:00+00:00",
"pianificazione":{"attiva":true,"frequenza":"oraria","ora":"21:00","giorni":[1],"giorno_mese":1,"ogni_ore":1,"ogni_minuti":5}}]}
J
printf '{"valori":{"smtp":"%s"}}' "$(printf 'parola-di-prova' | base64)" > "$D/segreti.json"
if [ "$VECCHIO" != - ]; then $XV --esegui Prova > /dev/null; prova "backup con la versione precedente" almeno 1; fi

sudo apt-get install -yqq "$NUOVO" > "$W/apt.log" 2>&1 || cat "$W/apt.log"
prova "versione nuova installata" test "$($X --versione)" = "$(node -p "require('./package.json').version")"
prova "il pacchetto vecchio non c'è più" non dpkg -s universal-backup
prova "il vecchio comando porta al programma nuovo" test "$($XV --versione)" = "$($X --versione)"
prova "una sola voce nel menu dei programmi" test "$(ls /usr/share/applications | grep -ci 'universal\|wolmuti')" = 1
prova "impostazioni e backup conservati" grep -q '"nome": *"Prova"' "$D/impostazioni.json"
P=$(esiti); $X --pianificati; rm -f "$W/dati/x"
[ "$VECCHIO" != - ] || prova "backup pianificato" almeno 1
echo nuovo > "$W/dati/nuovo.txt"; $X --esegui Prova > "$W/esito.json" || cat "$W/esito.json"
prova "backup dopo l'aggiornamento, con le condizioni ancora da riaccettare" almeno $((P + 1))
prova "la password salvata ora è cifrata" non grep -q "$(printf 'parola-di-prova' | base64)" "$D/segreti.json"
prova "il file della chiave lo legge solo l'utente" test "$(stat -c %a "$D/segreti.sale")" = 600
"$MOTORE" ripristina "$ARCH" "$W/ripristino"
prova "file ripristinati identici" diff -r "$W/dati" "$W/ripristino$W/dati"

finestra() { xdotool search --name "Wolmuti Backup"; }
export GDK_BACKEND=x11 WEBKIT_DISABLE_COMPOSITING_MODE=1
for l in it en fr pt es; do
  sed -i "s/\"lingua\": *\"..\"/\"lingua\": \"$l\"/" "$D/impostazioni.json"
  LANG=$l LANGUAGE=$l LC_ALL=$(locale -a | grep -m1 "^${l}_.*utf8" || echo C.UTF-8) $X & PID=$!
  aspetta "la finestra si apre ($l)" finestra; sleep 6; import -window root "$FOTO/condizioni-$l.png"
  kill $PID; wait $PID 2> /dev/null; rm -rf "$HOME/.local/share/com.wolmuti.universalbackup"
done
sed -i 's/"condizioni": *1/"condizioni": 2/; s/"lingua": *".."/"lingua": "it"/' "$D/impostazioni.json"
LC_ALL=it_IT.UTF-8 LANGUAGE=it $X & PID=$!; aspetta "la finestra si apre con le condizioni nuove" finestra; sleep 6; import -window root "$FOTO/inizio.png"
prova "avvio automatico aggiornato" grep -q "Wolmuti Backup" "$HOME/.config/autostart/universal-backup.desktop"
kill $PID; wait $PID 2> /dev/null

cp "$APPIMAGE" "$W/WolmutiBackup_portable.AppImage"; chmod +x "$W"/*.AppImage
prova "la versione portatile parte" test "$(APPIMAGE_EXTRACT_AND_RUN=1 "$W/WolmutiBackup_portable.AppImage" --versione)" = "$($X --versione)"

# Casi cattivi: configurazione rovinata, destinazione che non c'è, programma sconosciuto.
$X --esegui Inesistente 2> /dev/null; prova "un backup che non esiste dà errore" test $? != 0
mv "$A" "$A.via"; touch "$A"; $X --esegui Prova > /dev/null 2>&1; prova "destinazione mancante: errore, nessun blocco" test $? != 0; rm -rf "$A"; mv "$A.via" "$A"
cp "$D/impostazioni.json" "$W/buone.json"; echo '{rotto' > "$D/impostazioni.json"; $X --esegui Prova > /dev/null 2>&1; prova "impostazioni rovinate: errore e file lasciato com'è" test "$(cat "$D/impostazioni.json")" = '{rotto'; cp "$W/buone.json" "$D/impostazioni.json"

sudo apt-get remove -yqq wolmuti-backup > /dev/null
prova "disinstallato" non test -e $X; prova "tolto anche il vecchio comando" non test -e $XV; prova "nessuna voce rimasta nel menu" non ls /usr/share/applications/*olmuti*
prova "i backup restano" test -d "$ARCH"; prova "le impostazioni restano finché non si cancellano" test -s "$D/impostazioni.json"
tail -20 "$D"/*.log 2> /dev/null; rm -rf "$W" "$D"; exit $KO
