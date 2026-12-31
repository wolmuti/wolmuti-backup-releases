; Il servizio tiene aperto il programma: va fermato prima di sostituirlo e riavviato dopo.
!macro NSIS_HOOK_PREINSTALL
  nsExec::Exec '"$INSTDIR\${MAINBINARYNAME}.exe" --servizio-ferma'
  Pop $0
!macroend

!macro COLLEGAMENTO_NUOVO DOVE
  ${If} ${FileExists} "${DOVE}\Universal Backup.lnk"
    Delete "${DOVE}\Universal Backup.lnk"
    CreateShortcut "${DOVE}\${PRODUCTNAME}.lnk" "$INSTDIR\${MAINBINARYNAME}.exe"
    !insertmacro SetLnkAppUserModelId "${DOVE}\${PRODUCTNAME}.lnk"
  ${EndIf}
!macroend

; Fino alla 0.1.0-beta.4 il programma si chiamava «Universal Backup» e stava in un'altra cartella. Quando la versione nuova
; è già al suo posto si toglie la vecchia; impostazioni, backup e servizio autorizzato restano.
!macro NSIS_HOOK_POSTINSTALL
  ReadRegStr $R0 HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Universal Backup" "UninstallString"
  ${If} $R0 != ""
    StrCpy $R1 $R0 "" 1   ; senza le virgolette
    StrCpy $R1 $R1 -1
    ${GetParent} "$R1" $R2
    ${If} ${FileExists} "$R1"
      ExecWait '"$R1" /S /UPDATE _?=$R2' $0
      Delete "$R1"
      RMDir "$R2"
    ${EndIf}
    DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Universal Backup"
    ; Durante un aggiornamento l'installer non crea collegamenti: chi li aveva col nome vecchio li ritrova col nuovo.
    !insertmacro COLLEGAMENTO_NUOVO "$DESKTOP"
    !insertmacro COLLEGAMENTO_NUOVO "$SMPROGRAMS"
  ${EndIf}
  nsExec::Exec '"$INSTDIR\${MAINBINARYNAME}.exe" --servizio-ripristina'
  Pop $0
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  nsExec::Exec '"$INSTDIR\${MAINBINARYNAME}.exe" --servizio-ferma'
  Pop $0
  ${If} $UpdateMode <> 1
    nsExec::Exec '"$SYSDIR\sc.exe" delete UniversalBackup'
    Pop $0
  ${EndIf}
!macroend

; Le cartelle e le chiavi hanno ancora il nome vecchio: così gli aggiornamenti ritrovano i dati.
!macro NSIS_HOOK_POSTUNINSTALL
  ${If} $UpdateMode <> 1
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Universal Backup"
    ${If} $DeleteAppDataCheckboxState = 1
      SetShellVarContext current
      RMDir /r "$APPDATA\Universal Backup"
      DeleteRegKey HKLM "Software\wolmuti\Universal Backup"
    ${EndIf}
  ${EndIf}
!macroend
