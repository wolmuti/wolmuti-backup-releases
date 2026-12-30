//! Kit di emergenza: programma, scheda del computer e istruzioni, in una cartella da tenere altrove.
use crate::{dati, operazioni, sistema::{comando, computer, esegui}};
use motore::{Esito, archivio::nome_cartella, lingua::{self, tr}};
use std::fs;
use std::path::{Path, PathBuf};

/// Comandi che descrivono il computer. Quelli che mancano si saltano.
fn scheda() -> String {
    let voci: &[(&str, &[&str])] = if cfg!(windows) {
        &[
            ("systeminfo", &[]),
            ("ipconfig", &["/all"]),
            ("powershell", &["-NoProfile", "-Command", "Get-Disk | Format-Table -Auto; Get-Partition | Format-Table -Auto; Get-Volume | Format-Table -Auto | Out-String -Width 200"]),
            ("powershell", &["-NoProfile", "-Command", "Get-ItemProperty HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*,HKLM:\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*,HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\* -ErrorAction SilentlyContinue | Where-Object DisplayName | Sort-Object DisplayName | Format-Table DisplayName,DisplayVersion,Publisher -Auto | Out-String -Width 200"]),
        ]
    } else if cfg!(target_os = "macos") {
        &[("sw_vers", &[]), ("system_profiler", &["SPHardwareDataType", "SPStorageDataType"]), ("diskutil", &["list"]), ("ifconfig", &[]), ("ls", &["/Applications"])]
    } else {
        &[("uname", &["-a"]), ("cat", &["/etc/os-release"]), ("lsblk", &["-o", "NAME,SIZE,TYPE,FSTYPE,LABEL,UUID,MOUNTPOINTS"]), ("cat", &["/etc/fstab"]), ("ip", &["address"]), ("dpkg-query", &["-W", "-f", "${Package} ${Version}\n"]), ("rpm", &["-qa"]), ("flatpak", &["list"])]
    };
    let mut s = format!("{}: {}\n{}: {}\n", tr("avvisi.computer"), computer(), tr("kit.data"), chrono::Local::now().format("%d/%m/%Y %H:%M"));
    for (p, a) in voci {
        if let Ok(o) = esegui(comando(p).args(*a)) {
            s += &format!("\n===== {p} {} =====\n{o}\n", if *p == "powershell" { "" } else { a.first().copied().unwrap_or("") });
        }
    }
    s
}

fn copia_programma(dir: &Path) -> Esito<String> {
    let e = dati::eseguibile();
    if let Some(app) = e.ancestors().find(|a| cfg!(target_os = "macos") && a.extension().is_some_and(|x| x == "app")) {
        esegui(comando("ditto").arg(app).arg(dir.join("Wolmuti Backup.app")))?;
        return Ok("Wolmuti Backup.app".into());
    }
    let nome = if cfg!(windows) { "Wolmuti Backup portable.exe" } else if std::env::var_os("APPIMAGE").is_some() { "Wolmuti Backup portable.AppImage" } else { "universal-backup-portable" };
    fs::copy(&e, dir.join(nome)).map_err(|x| x.to_string())?;
    // Libreria che serve alla finestra su Windows, quando sta accanto al programma.
    if let Some(dll) = e.parent().map(|c| c.join("WebView2Loader.dll")).filter(|d| d.is_file()) {
        fs::copy(dll, dir.join("WebView2Loader.dll")).map_err(|x| x.to_string())?;
    }
    Ok(nome.into())
}

pub fn crea(id: &str, destinazione: &str) -> Esito<PathBuf> {
    let c = dati::config()?;
    let l = c.lavori.iter().find(|l| l.id == id).ok_or_else(|| tr("operazioni.backup_non_trovato"))?;
    let dir = Path::new(destinazione).join(format!("Wolmuti Backup kit - {}", nome_cartella(&computer())));
    fs::create_dir_all(&dir).map_err(|e| format!("{}: {e}", dir.display()))?;
    let programma = copia_programma(&dir)?;
    let scrivi = |n: &str, t: String| fs::write(dir.join(n), if cfg!(windows) { format!("\u{feff}{}", t.replace('\n', "\r\n")) } else { t }).map_err(|e| e.to_string());
    scrivi("scheda-computer.txt", scheda())?;
    fs::write(dir.join("backup-configurati.json"), serde_json::to_vec_pretty(&c.lavori).unwrap()).map_err(|e| e.to_string())?;
    let arch = operazioni::cartella_archivio(l);
    let sorgenti = l.sorgenti.join("\n   ");
    // Le istruzioni sono nella lingua del programma e in inglese: chi recupera i dati può essere un'altra persona.
    let mut testo = format!("WOLMUTI BACKUP (BETA)\n{}    {}\n", computer(), chrono::Local::now().format("%d/%m/%Y"));
    let mut lingue = vec![lingua::corrente()];
    if lingue[0] != "en" {
        lingue.push("en");
    }
    for x in lingue {
        let protetto = lingua::testo(x, if l.cifrato { "kit.protetto" } else { "kit.non_protetto" });
        testo += "\n";
        testo += &lingua::riempi(&lingua::testo(x, "kit.istruzioni"), &[&l.nome, &arch.display(), &sorgenti, &protetto, &programma]);
    }
    scrivi("LEGGIMI-README.txt", testo)?;
    Ok(dir)
}
