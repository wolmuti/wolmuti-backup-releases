//! Dove il programma tiene impostazioni, cronologia e segreti.
use base64::{Engine, engine::general_purpose::STANDARD as B64};
use motore::{Esito, archivio::scrivi_sicuro, modelli::*};
use serde::{Deserialize, Serialize, de::DeserializeOwned};
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::OnceLock;

pub const VERSIONE: &str = env!("CARGO_PKG_VERSION");
/// Aumentare quando cambiano le condizioni d'uso: vanno accettate di nuovo.
pub const VERSIONE_CONDIZIONI: u32 = 2;
const MAX_CRONOLOGIA: usize = 2000;

#[derive(Serialize, Deserialize, Clone)]
#[serde(default)]
pub struct Smtp {
    pub attivo: bool,
    pub server: String,
    pub porta: u16,
    /// "tls" | "starttls" | "nessuna"
    pub sicurezza: String,
    pub utente: String,
    pub password: String,
    pub password_salvata: bool,
    pub mittente: String,
    pub destinatari: String,
    pub notifica_desktop: bool,
}

impl Default for Smtp {
    fn default() -> Self {
        Self {
            attivo: false, server: String::new(), porta: 587, sicurezza: "starttls".into(), utente: String::new(), password: String::new(),
            password_salvata: false, mittente: String::new(), destinatari: String::new(), notifica_desktop: true,
        }
    }
}

/// Collegamento alla futura console centrale. Assente = non si invia nulla.
#[derive(Serialize, Deserialize, Clone)]
pub struct Console {
    pub url: String,
    pub gettone: String,
}

#[derive(Serialize, Deserialize, Clone)]
#[serde(default)]
pub struct Config {
    /// Identifica questo computer presso la console centrale; non viene mai usato per le statistiche.
    pub id_agente: String,
    pub lingua: String,
    pub condizioni: u32,
    pub statistiche_installazione: bool,
    pub statistiche_uso: bool,
    pub id_uso: String,
    pub ultimo_ping: String,
    pub ultima_versione: String,
    /// Servizio per i backup pianificati. None = non ancora deciso: si attiva da solo con il primo backup pianificato.
    pub pianificatore: Option<bool>,
    /// Icona vicino all'ora già all'accesso. None = si attiva insieme al servizio.
    pub avvio_automatico: Option<bool>,
    /// Con la X il programma si chiude davvero, invece di restare attivo.
    pub chiudi_esce: bool,
    /// L'avviso «resto attivo qui» è già stato mostrato.
    pub avviso_chiusura: bool,
    pub smtp: Smtp,
    pub console: Option<Console>,
    pub lavori: Vec<Lavoro>,
}

impl Default for Config {
    fn default() -> Self {
        let lingua = motore::lingua::vicina(&sys_locale::get_locale().unwrap_or_default());
        Self {
            id_agente: nuovo_id(), lingua: lingua.into(), condizioni: 0, statistiche_installazione: true, statistiche_uso: false, id_uso: String::new(),
            ultimo_ping: String::new(), ultima_versione: String::new(), pianificatore: None, avvio_automatico: None, chiudi_esce: false, avviso_chiusura: false, smtp: Smtp::default(), console: None, lavori: vec![],
        }
    }
}

pub fn nuovo_id() -> String {
    let h = format!("{:032x}", rand::random::<u128>());
    format!("{}-{}-{}-{}-{}", &h[0..8], &h[8..12], &h[12..16], &h[16..20], &h[20..])
}

/// Il file da avviare per riaprire il programma: su Linux l'AppImage, non la copia temporanea al suo interno.
pub fn eseguibile() -> PathBuf {
    std::env::var_os("APPIMAGE").map(PathBuf::from).filter(|p| p.is_file()).or_else(|| std::env::current_exe().ok()).unwrap_or_default()
}

/// La versione portatile si riconosce dal nome del file, oppure da un file "portatile.txt" accanto al programma.
pub fn portatile() -> bool {
    let e = eseguibile();
    e.file_name().is_some_and(|n| n.to_string_lossy().to_lowercase().contains("portable")) || cartella_programma(&e).is_some_and(|c| c.join("portatile.txt").is_file())
}

/// Cartella che contiene il programma (su macOS quella che contiene il pacchetto .app).
fn cartella_programma(e: &Path) -> Option<PathBuf> {
    match e.ancestors().find(|a| a.extension().is_some_and(|x| x == "app")) {
        Some(app) if cfg!(target_os = "macos") => app.parent(),
        _ => e.parent(),
    }
    .map(Path::to_path_buf)
}

pub fn cartella() -> PathBuf {
    static C: OnceLock<PathBuf> = OnceLock::new();
    C.get_or_init(|| {
        let c = scegli_cartella();
        let _ = fs::create_dir_all(&c);
        solo_mio(&c, 0o700);
        c
    })
    .clone()
}

fn scegli_cartella() -> PathBuf {
    if let Some(p) = std::env::var_os("UNIVERSAL_BACKUP_DATI") {
        return p.into();
    }
    if portatile() && let Some(c) = cartella_programma(&eseguibile()) {
        return c.join("Universal Backup - dati");
    }
    let casa = |v: &str| std::env::var_os(v).map(PathBuf::from);
    if cfg!(windows) {
        casa("APPDATA").unwrap_or_default().join("Universal Backup")
    } else if cfg!(target_os = "macos") {
        casa("HOME").unwrap_or_default().join("Library/Application Support/Universal Backup")
    } else {
        casa("XDG_CONFIG_HOME").filter(|p| p.is_absolute()).unwrap_or_else(|| casa("HOME").unwrap_or_default().join(".config")).join("universal-backup")
    }
}

#[cfg(unix)]
fn solo_mio(p: &Path, modo: u32) {
    use std::os::unix::fs::PermissionsExt;
    let _ = fs::set_permissions(p, fs::Permissions::from_mode(modo));
}
#[cfg(not(unix))]
fn solo_mio(_: &Path, _: u32) {}

fn leggi<T: DeserializeOwned + Default>(nome: &str) -> Esito<T> {
    let p = cartella().join(nome);
    match fs::read(&p) {
        Ok(b) => serde_json::from_slice(&b).map_err(|e| format!("{}: {e}", p.display())),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(T::default()),
        Err(e) => Err(format!("{}: {e}", p.display())),
    }
}

fn salva<T: Serialize>(nome: &str, v: &T) -> Esito<()> {
    let p = cartella().join(nome);
    scrivi_sicuro(&p, &serde_json::to_vec_pretty(v).unwrap()).map_err(|e| format!("{}: {e}", p.display()))?;
    solo_mio(&p, 0o600);
    Ok(())
}

/// Blocco tra finestra e backup pianificati, che sono processi diversi, mentre si riscrive un file.
fn esclusiva() -> Option<fs::File> {
    let f = fs::File::create(cartella().join("dati.lock")).ok()?;
    f.lock().ok()?;
    Some(f)
}

pub fn config() -> Esito<Config> {
    let nuovo = !cartella().join("impostazioni.json").exists();
    let c: Config = leggi("impostazioni.json")?;
    if nuovo {
        salva("impostazioni.json", &c)?;
    }
    Ok(c)
}

pub fn modifica<R>(f: impl FnOnce(&mut Config) -> R) -> Esito<R> {
    let _b = esclusiva();
    let mut c = leggi("impostazioni.json")?;
    let r = f(&mut c);
    salva("impostazioni.json", &c)?;
    Ok(r)
}

pub fn cronologia() -> Vec<Esecuzione> {
    leggi("cronologia.json").unwrap_or_default()
}

pub fn registra(e: &Esecuzione) {
    let _b = esclusiva();
    let mut v = cronologia();
    v.insert(0, e.clone());
    v.truncate(MAX_CRONOLOGIA);
    if let Err(x) = salva("cronologia.json", &v) {
        crate::servizi::log("ERRORE", &x);
    }
}

// ---- segreti: password SMTP e chiavi degli archivi, per i backup automatici ----

#[derive(Serialize, Deserialize, Default)]
#[serde(default)]
struct Segreti {
    valori: HashMap<String, String>,
}

pub fn salva_segreto(nome: &str, valore: Option<&[u8]>) -> Esito<()> {
    let _b = esclusiva();
    let mut s: Segreti = leggi("segreti.json")?;
    match valore {
        Some(v) => s.valori.insert(nome.into(), B64.encode(proteggi(v)?)),
        None => s.valori.remove(nome),
    };
    salva("segreti.json", &s)
}

/// Riscrive i segreti in modo che li possa leggere anche il servizio.
#[cfg(windows)]
pub fn risigilla() -> Esito<()> {
    let _b = esclusiva();
    let mut s: Segreti = leggi("segreti.json")?;
    for v in s.valori.values_mut() {
        if let Some(chiaro) = B64.decode(&*v).ok().and_then(|b| sproteggi(&b)) {
            *v = B64.encode(proteggi(&chiaro)?);
        }
    }
    salva("segreti.json", &s)
}

pub fn segreto(nome: &str) -> Option<Vec<u8>> {
    let s: Segreti = leggi("segreti.json").ok()?;
    sproteggi(&B64.decode(s.valori.get(nome)?).ok()?)
}

// Su Windows i segreti sono cifrati dal sistema (DPAPI): valgono solo su questo computer, e il file lo leggono solo l'utente,
// gli amministratori e il servizio. Nella versione portatile, senza servizio, li apre solo l'utente che li ha scritti.
// Su macOS e Linux sono cifrati con una chiave legata a questo computer e a un file casuale leggibile solo dall'utente:
// il file dei segreti da solo, per esempio finito in un backup o copiato altrove, non basta a leggerli. Il servizio deve
// poterli aprire senza nessuno davanti, quindi chi è già dentro l'account può arrivarci.
#[cfg(not(windows))]
const SEGNO: &[u8] = b"WB1\0";

#[cfg(not(windows))]
fn chiave_segreti() -> Esito<aes_gcm::Aes256Gcm> {
    use aes_gcm::KeyInit;
    let p = cartella().join("segreti.sale");
    let sale = match fs::read(&p) {
        Ok(s) if s.len() == 32 => s,
        _ => {
            let s: [u8; 32] = rand::random();
            scrivi_sicuro(&p, &s).map_err(|e| format!("{}: {e}", p.display()))?;
            solo_mio(&p, 0o600);
            s.to_vec()
        }
    };
    let k = blake3::derive_key("wolmuti backup 2026-12 segreti", &[sale, crate::sistema::id_computer().into_bytes()].concat());
    Ok(aes_gcm::Aes256Gcm::new(&k.into()))
}
#[cfg(not(windows))]
fn proteggi(v: &[u8]) -> Esito<Vec<u8>> {
    use aes_gcm::aead::Aead;
    let nonce: [u8; 12] = rand::random();
    let c = chiave_segreti()?.encrypt(&nonce.into(), v).map_err(|e| e.to_string())?;
    Ok([SEGNO, &nonce, &c].concat())
}
#[cfg(not(windows))]
fn sproteggi(v: &[u8]) -> Option<Vec<u8>> {
    use aes_gcm::aead::Aead;
    // Fino alla 0.1.0-beta.4 erano in chiaro: `cifra_vecchi` li converte al primo avvio.
    let Some(resto) = v.strip_prefix(SEGNO) else { return Some(v.to_vec()) };
    let (nonce, c) = resto.split_at_checked(12)?;
    chiave_segreti().ok()?.decrypt(aes_gcm::Nonce::from_slice(nonce), c).ok()
}
/// Cifra i segreti scritti in chiaro dalle versioni fino alla 0.1.0-beta.4.
pub fn cifra_vecchi() {
    #[cfg(not(windows))]
    {
        let in_chiaro = |v: &String| B64.decode(v).is_ok_and(|b| !b.starts_with(SEGNO));
        if !leggi::<Segreti>("segreti.json").is_ok_and(|s| s.valori.values().any(in_chiaro)) {
            return;
        }
        let _b = esclusiva();
        let r = leggi::<Segreti>("segreti.json").and_then(|mut s| {
            for v in s.valori.values_mut().filter(|v| in_chiaro(v)) {
                *v = B64.encode(proteggi(&B64.decode(&*v).unwrap_or_default())?);
            }
            salva("segreti.json", &s)
        });
        if let Err(e) = r {
            crate::servizi::log("ERRORE", &e);
        }
    }
}

/// Cancella impostazioni, cronologia, registro e segreti. I backup sono altrove e non si toccano.
pub fn cancella() -> Esito<()> {
    fs::remove_dir_all(cartella()).map_err(|e| format!("{}: {e}", cartella().display()))
}

#[cfg(windows)]
fn proteggi(v: &[u8]) -> Esito<Vec<u8>> {
    dpapi(v, true).ok_or_else(|| "DPAPI".into())
}
#[cfg(windows)]
fn sproteggi(v: &[u8]) -> Option<Vec<u8>> {
    dpapi(v, false)
}
#[cfg(windows)]
fn dpapi(v: &[u8], cifra: bool) -> Option<Vec<u8>> {
    use windows_sys::Win32::{Foundation::LocalFree, Security::Cryptography::*};
    let dentro = CRYPT_INTEGER_BLOB { cbData: v.len() as u32, pbData: v.as_ptr() as *mut u8 };
    let mut fuori = CRYPT_INTEGER_BLOB { cbData: 0, pbData: std::ptr::null_mut() };
    // SAFETY: i puntatori sono validi per la durata della chiamata; il risultato si copia e si libera con LocalFree.
    unsafe {
        let ok = if cifra {
            CryptProtectData(&dentro, std::ptr::null(), std::ptr::null(), std::ptr::null(), std::ptr::null(), CRYPTPROTECT_UI_FORBIDDEN | if portatile() { 0 } else { CRYPTPROTECT_LOCAL_MACHINE }, &mut fuori)
        } else {
            CryptUnprotectData(&dentro, std::ptr::null_mut(), std::ptr::null(), std::ptr::null(), std::ptr::null(), CRYPTPROTECT_UI_FORBIDDEN, &mut fuori)
        };
        if ok == 0 {
            return None;
        }
        let r = std::slice::from_raw_parts(fuori.pbData, fuori.cbData as usize).to_vec();
        LocalFree(fuori.pbData as _);
        Some(r)
    }
}
