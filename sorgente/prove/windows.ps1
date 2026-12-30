# Prova dell'installer su Windows: versione precedente, aggiornamento dal vecchio nome, servizio, finestra, backup, disinstallazione.
# Uso (da amministratore): prove/windows.ps1 PRECEDENTE.exe NUOVO.exe PORTATILE.exe programma-di-prova.exe cartella-delle-schermate
# Attenzione: sostituisce il programma installato e i dati di Universal Backup di questo utente.
param($Vecchio, $Nuovo, $Portatile, $Motore, $Foto)
$ErrorActionPreference = "Continue"; $script:KO = 0
function Prova($nome, $esito) { if ($esito) { "OK   $nome" } else { "KO   $nome"; $script:KO = 1 } }
function Aspetta($nome, [scriptblock]$cosa) { foreach ($i in 1..60) { if (& $cosa) { return "OK   $nome" }; Start-Sleep 1 }; "KO   $nome"; $script:KO = 1 }
function Scrivi($f, $t) { [IO.File]::WriteAllText($f, $t) }
function Installa($f, $a) { (Start-Process $f -ArgumentList $a -Wait -PassThru).ExitCode }
function Foto($n) {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $b = [Windows.Forms.Screen]::PrimaryScreen.Bounds; $i = New-Object Drawing.Bitmap $b.Width, $b.Height
  [Drawing.Graphics]::FromImage($i).CopyFromScreen(0, 0, 0, 0, $i.Size); $i.Save("$Foto\$n.png")
}
$D = "$env:APPDATA\Universal Backup"; $W = "$env:USERPROFILE\ub-prova"; $A = "$W\backup"
$PV = "$env:ProgramFiles\Universal Backup"; $PN = "$env:ProgramFiles\Wolmuti Backup"
$KD = "HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall"
New-Item -Force -ItemType Directory $Foto, $D, "$W\dati\sotto", $A | Out-Null
$V = (Get-Content package.json | ConvertFrom-Json).version
Scrivi "$W\dati\perche.txt" "ciao"; Scrivi "$W\dati\sotto\altro.txt" ("x" * 200000)
$Arch = & $Motore crea $A $env:COMPUTERNAME Prova

Prova "la versione precedente si installa" ((Installa $Vecchio "/S") -eq 0 -and (Test-Path "$PV\universal-backup.exe"))
$c = @{ condizioni = 1; lingua = "it"; ultima_versione = $V; statistiche_installazione = $false; statistiche_uso = $false; pianificatore = $true; avvio_automatico = $true
  lavori = @(@{ id = "prova"; nome = "Prova"; sorgenti = @("$W\dati"); destinazione = $A; tipo = "incrementale"; full_ogni = 14; conserva = 3; cifrato = $false; immutabile = 0; compressione = 1; verifica = $true; notifica = "mai"
    creato = "2026-01-01T00:00:00+00:00"; pianificazione = @{ attiva = $false; frequenza = "giornaliera"; ora = "21:00"; giorni = @(1); giorno_mese = 1; ogni_ore = 1; ogni_minuti = 0 } }) }
Scrivi "$D\impostazioni.json" ($c | ConvertTo-Json -Depth 8)
Start-Process "$PV\universal-backup.exe" -ArgumentList "--esegui", "Prova" -Wait
function Riusciti { if (Test-Path "$D\cronologia.json") { @((Get-Content -Raw -Encoding utf8 "$D\cronologia.json" | ConvertFrom-Json) | Where-Object { $_.esito -eq "ok" }).Count } else { 0 } }
Prova "backup con la versione precedente" ((Riusciti) -eq 1)
Start-Process "$PV\universal-backup.exe" -ArgumentList "--servizio-installa", "`"$D`"" -Wait
Aspetta "il servizio della versione precedente è attivo" { (Get-Service UniversalBackup -EA 0).Status -eq "Running" }

# Come fa l'aggiornamento dall'interno del programma.
Prova "l'aggiornamento finisce bene" ((Installa $Nuovo "/P /UPDATE") -eq 0)
Prova "il programma nuovo è al suo posto" (Test-Path "$PN\universal-backup.exe")
Prova "quello vecchio non c'è più" (-not (Test-Path "$PV\universal-backup.exe") -and -not (Test-Path "$KD\Universal Backup"))
Prova "una sola voce tra i programmi, col nome nuovo" (Test-Path "$KD\Wolmuti Backup")
Prova "nessun collegamento vecchio" (-not (Test-Path "$env:ProgramData\Microsoft\Windows\Start Menu\Programs\Universal Backup.lnk") -and -not (Test-Path "$env:PUBLIC\Desktop\Universal Backup.lnk"))
Prova "collegamento nuovo nel menu Start" (Test-Path "$env:ProgramData\Microsoft\Windows\Start Menu\Programs\Wolmuti Backup.lnk")
Aspetta "il servizio è attivo e usa il programma nuovo" { $s = Get-CimInstance Win32_Service -Filter "Name='UniversalBackup'"; $s.State -eq "Running" -and $s.PathName -like "*Wolmuti Backup*" }
Prova "impostazioni e backup conservati" ((Get-Content -Raw "$D\impostazioni.json") -match "Prova")
Scrivi "$W\dati\nuovo.txt" "nuovo"
Start-Process "$PN\universal-backup.exe" -ArgumentList "--esegui", "Prova" -Wait
Prova "backup dopo l'aggiornamento, con le condizioni ancora da riaccettare" ((Riusciti) -eq 2)
& $Motore ripristina $Arch "$W\ripristino"
$r = Get-ChildItem -Recurse -File "$W\ripristino"
Prova "file ripristinati" ($r.Count -eq 3 -and (Get-Content ($r | Where-Object Name -eq "nuovo.txt").FullName) -eq "nuovo")

Start-Process "$PN\universal-backup.exe"
Aspetta "la finestra si apre" { Get-Process universal-backup -EA 0 | Where-Object MainWindowTitle -like "Wolmuti Backup*" }
Start-Sleep 10; Foto "condizioni"
Prova "avvio automatico verso il programma nuovo" ((Get-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run")."Universal Backup" -like "*Wolmuti Backup*")
Get-Process universal-backup | Where-Object MainWindowTitle | Stop-Process -Force; Start-Sleep 2
$j = Get-Content -Raw -Encoding utf8 "$D\impostazioni.json" | ConvertFrom-Json; $j.condizioni = 2; Scrivi "$D\impostazioni.json" ($j | ConvertTo-Json -Depth 8)
Start-Process "$PN\universal-backup.exe"; Start-Sleep 12; Foto "inizio"
Get-Process universal-backup | Where-Object MainWindowTitle | Stop-Process -Force

Copy-Item $Portatile "$W\Wolmuti Backup portable.exe"
$p = Start-Process "$W\Wolmuti Backup portable.exe" -ArgumentList "--versione" -Wait -PassThru
Prova "la versione portatile parte" ($p.ExitCode -eq 0)
$p = Start-Process "$PN\universal-backup.exe" -ArgumentList "--esegui", "Inesistente" -Wait -PassThru
Prova "un backup che non esiste dà errore" ($p.ExitCode -ne 0)

Prova "disinstallazione che tiene i dati" ((Installa "$PN\uninstall.exe" "/S") -eq 0)
Aspetta "programma e servizio tolti" { -not (Test-Path "$PN\universal-backup.exe") -and -not (Get-Service UniversalBackup -EA 0) }
Prova "impostazioni ancora lì" (Test-Path "$D\impostazioni.json")
Prova "nuova installazione" ((Installa $Nuovo "/S") -eq 0 -and (Test-Path "$PN\universal-backup.exe"))
Prova "disinstallazione che cancella anche i dati" ((Installa "$PN\uninstall.exe" "/S /DELETEAPPDATA") -eq 0)
Aspetta "dati del programma cancellati" { -not (Test-Path $D) -and -not (Test-Path "$PN\universal-backup.exe") }
Prova "i backup restano" (Test-Path $Arch)
if (Test-Path "$D\universal-backup.log") { Get-Content -Tail 20 "$D\universal-backup.log" }
exit $script:KO
