//! Esecuzione di un backup completo, incrementale o differenziale.
use crate::{ANNULLATO, Esito, Osservatore, archivio::*, immagine::*, lingua::{tr, trv}, modelli::*, scansione::*};
use chrono::Local;
use std::collections::{HashMap, HashSet};
use std::fs::{self, File};
use std::io::Read;
use std::path::Path;

pub struct Riepilogo {
    pub punto: Punto,
    pub file_copiati: u64,
    pub avvisi: Vec<String>,
    /// Per i backup immutabili: anche il sistema operativo impedisce di cancellarli.
    pub bloccato: bool,
    /// Quanti backup vecchi sono stati eliminati.
    pub eliminati: u32,
}

/// Percentuale di file già salvati, modificati o spariti tutti insieme, oltre la quale si sospetta un ransomware.
const SOGLIA_MODIFICHE: u64 = 50;
const MINIMO_FILE: u64 = 100;

/// Sceglie il tipo da eseguire: se manca un completo valido, o è ora di rifarlo, diventa un completo.
fn scegli_tipo(arch: &Archivio, punti: &[Punto], lavoro: &Lavoro, chiesto: Option<Tipo>, avvisi: &mut Vec<String>) -> (Tipo, Option<Punto>) {
    let tipo = chiesto.unwrap_or(lavoro.tipo);
    let Some(pos) = punti.iter().position(|p| p.tipo == Tipo::Full) else { return (Tipo::Full, None) };
    if tipo == Tipo::Full || (chiesto.is_none() && pos as u32 + 1 >= lavoro.full_ogni.max(1)) {
        return (Tipo::Full, None);
    }
    let base = if tipo == Tipo::Incrementale { &punti[0] } else { &punti[pos] };
    if base.dipende.iter().any(|d| !arch.dir_punto(d).join("punto.json").is_file()) {
        avvisi.push(tr("backup.mancano_backup_precedenti_ne_ho"));
        return (Tipo::Full, None);
    }
    (tipo, Some(base.clone()))
}

/// Da dove si leggono i dati.
pub enum Sorgente<'a> {
    File(Mappa<'a>),
    Dischi(Vec<Immagine>),
}

fn leggi_blocco(f: &mut File, b: &mut [u8]) -> std::io::Result<usize> {
    let mut n = 0;
    while n < b.len() {
        match f.read(&mut b[n..]) {
            Ok(0) => break,
            Ok(x) => n += x,
            Err(e) if e.kind() == std::io::ErrorKind::Interrupted => {}
            Err(e) => return Err(e),
        }
    }
    Ok(n)
}

/// Accumula l'indice del nuovo backup, riusando i blocchi già presenti in quello di partenza.
struct Costruttore {
    indice: Indice,
    /// impronta -> posizione in indice.pezzi
    noti: HashMap<String, u32>,
    /// blocchi del backup di partenza: impronta -> pezzo (con il punto già tradotto)
    base: HashMap<String, Pezzo>,
    usati: HashSet<u32>,
}

impl Costruttore {
    fn riusa(&mut self, impronta: &str) -> Option<u32> {
        if let Some(i) = self.noti.get(impronta) {
            return Some(*i);
        }
        let p = self.base.get(impronta)?.clone();
        self.usati.insert(p.p);
        Some(self.nuovo(p))
    }
    fn nuovo(&mut self, p: Pezzo) -> u32 {
        let i = self.indice.pezzi.len() as u32;
        self.noti.insert(p.h.clone(), i);
        self.indice.pezzi.push(p);
        i
    }
}

pub fn esegui(arch: &Archivio, lavoro: &Lavoro, chiesto: Option<Tipo>, computer: &str, da: Sorgente, oss: &dyn Osservatore) -> Esito<Riepilogo> {
    arch.pronto()?;
    arch.pulisci_parziali();
    let mut avvisi = Vec::new();
    let punti = arch.punti()?;
    let (mut tipo, mut base) = scegli_tipo(arch, &punti, lavoro, chiesto, &mut avvisi);

    let mut vecchio = Indice::default();
    if let Some(b) = &base {
        match arch.leggi_indice(&b.id) {
            Ok(i) => vecchio = i,
            Err(e) => {
                avvisi.push(trv("backup.ho_fatto_un_backup_completo", &[&e]));
                (tipo, base) = (Tipo::Full, None);
            }
        }
    }

    oss.fase("analisi", 0, 0);
    let escl = Esclusioni::nuove(&lavoro.esclusioni)?;
    let (trovati, sorgenti, immagini) = match da {
        Sorgente::File(mappa) => (scandisci(&lavoro.sorgenti, &escl, &arch.cartella, mappa, oss, &mut avvisi)?, lavoro.sorgenti.clone(), vec![]),
        Sorgente::Dischi(v) => (v.iter().map(Immagine::trovato).collect(), v.iter().map(|i| i.percorso.clone()).collect(), v),
    };
    if !trovati.iter().any(|t| t.elemento.t != Genere::Cartella) && trovati.len() < 2 {
        // Quasi sempre è un disco scollegato: meglio un errore che un backup vuoto.
        return Err(match avvisi.first() {
            Some(a) => a.clone(),
            None => tr("backup.non_c_e_nulla_da"),
        });
    }

    // L'ordine alfabetico degli id è quello cronologico, anche se l'orologio torna indietro.
    let mut id = Local::now().format("%Y%m%d-%H%M%S").to_string();
    if let Some(ultimo) = punti.first().filter(|u| u.id >= id) {
        id = successivo(&ultimo.id);
    }
    let dir = arch.cartella.join("punti").join(format!("{id}.parziale"));
    fs::create_dir_all(&dir).map_err(|e| format!("{}: {e}", dir.display()))?;

    // Un completo non parte da nulla, ma il confronto con l'ultimo backup serve a riconoscere le modifiche di massa.
    let sospetto = match (&base, punti.first()) {
        (Some(_), _) => modifiche_di_massa(&vecchio, &trovati, &mut avvisi),
        (None, Some(u)) => arch.leggi_indice(&u.id).is_ok_and(|i| modifiche_di_massa(&i, &trovati, &mut avvisi)),
        _ => false,
    };

    let r = copia(arch, lavoro, &id, tipo, base, vecchio, trovati, sorgenti, &immagini, sospetto, computer, &dir, oss, avvisi);
    if r.is_err() {
        let _ = fs::remove_dir_all(&dir);
    }
    r
}

fn modifiche_di_massa(vecchio: &Indice, trovati: &[Trovato], avvisi: &mut Vec<String>) -> bool {
    let prima: HashMap<&str, &Elemento> = vecchio.voci.iter().filter(|v| v.t == Genere::File).map(|v| (v.p.as_str(), v)).collect();
    // Contano sia i file modificati sia quelli spariti: molti ransomware cambiano l'estensione.
    let intatti = trovati.iter().filter(|t| prima.get(t.elemento.p.as_str()).is_some_and(|v| v.s == t.elemento.s && v.m == t.elemento.m)).count() as u64;
    let (tot, cambiati) = (prima.len() as u64, prima.len() as u64 - intatti);
    if tot < MINIMO_FILE || cambiati * 100 <= tot * SOGLIA_MODIFICHE {
        return false;
    }
    avvisi.push(trv("backup.attenzione_file_su_sono_cambiati", &[&cambiati, &tot, &GIORNI_SOSPETTO]));
    true
}

fn successivo(id: &str) -> String {
    // "20261224-210000" -> "20261224-210000_1" -> "20261224-210000_2": resta in ordine alfabetico per i primi 9.
    match id.rsplit_once('_').and_then(|(b, n)| Some((b, n.parse::<u32>().ok()?))) {
        Some((b, n)) => format!("{b}_{:03}", n + 1),
        None => format!("{id}_001"),
    }
}

#[allow(clippy::too_many_arguments)]
fn copia(
    arch: &Archivio, lavoro: &Lavoro, id: &str, tipo: Tipo, base: Option<Punto>, vecchio: Indice, trovati: Vec<Trovato>, sorgenti: Vec<String>, immagini: &[Immagine], sospetto: bool,
    computer: &str, dir: &Path, oss: &dyn Osservatore, mut avvisi: Vec<String>,
) -> Esito<Riepilogo> {
    let mio = vecchio.punti.len() as u32;
    let mut cos = Costruttore {
        indice: Indice {
            sistema: if cfg!(windows) { "windows" } else { "unix" }.into(),
            sorgenti,
            punti: vecchio.punti.iter().cloned().chain([id.to_string()]).collect(),
            ..Default::default()
        },
        noti: HashMap::new(),
        base: vecchio.pezzi.iter().map(|p| (p.h.clone(), p.clone())).collect(),
        usati: HashSet::from([mio]),
    };
    let prima: HashMap<&str, &Elemento> = vecchio.voci.iter().filter(|v| v.t == Genere::File).map(|v| (v.p.as_str(), v)).collect();
    let uguale = |e: &Elemento| prima.get(e.p.as_str()).copied().filter(|v| v.s == e.s && v.m == e.m);

    let da_leggere: Vec<&Elemento> = trovati.iter().map(|t| &t.elemento).filter(|e| matches!(e.t, Genere::File | Genere::Disco) && uguale(e).is_none()).collect();
    oss.fase("copia", da_leggere.len() as u64, da_leggere.iter().map(|e| e.s).sum());

    let mut scr = Scrittore::nuovo(arch, dir, lavoro.compressione);
    let mut buf = vec![0u8; BLOCCO];
    let (mut fatti, mut letti, mut copiati) = (0u64, 0u64, 0u64);
    for t in &trovati {
        if oss.annullato() {
            return Err(ANNULLATO.into());
        }
        let mut e = t.elemento.clone();
        if matches!(e.t, Genere::File | Genere::Disco) {
            if let Some(v) = uguale(&e) {
                e.c = v.c.iter().filter_map(|i| vecchio.pezzi.get(*i as usize)).filter_map(|p| cos.riusa(&p.h)).collect();
                if e.c.len() == v.c.len() {
                    cos.indice.voci.push(e);
                    continue;
                }
                e.c.clear();
            }
            oss.avanza(&e.p, fatti, letti);
            let mut disco = match immagini.iter().find(|i| e.t == Genere::Disco && i.percorso == e.p).map(LettoreDisco::apri).transpose() {
                Ok(d) => d,
                Err(x) => {
                    avvisi.push(x);
                    fatti += 1;
                    continue;
                }
            };
            match copia_file(&t.leggi_da, disco.as_mut(), &mut e, &mut cos, &mut scr, mio, &mut buf, oss, fatti, &mut letti) {
                Ok(cambiato) => {
                    if let Some(n) = disco.map(|d| d.illeggibili).filter(|n| *n > 0) {
                        let (nome, n) = (e.nome_disco(), n.div_ceil(1024));
                        avvisi.push(trv("backup.kb_non_leggibili_forse_il", &[&nome, &n]));
                    }
                    if cambiato {
                        avvisi.push(trv("backup.e_cambiato_durante_la_copia", &[&e.p]));
                    }
                    copiati += 1;
                }
                Err(Guasto::Lettura(x)) => {
                    avvisi.push(trv("backup.non_copiato", &[&e.p, &x]));
                    fatti += 1;
                    continue;
                }
                Err(Guasto::Fatale(x)) => return Err(x),
            }
            fatti += 1;
        }
        cos.indice.voci.push(e);
    }
    if !immagini.is_empty() && cos.indice.voci.is_empty() {
        return Err(avvisi.join("\n"));
    }
    scr.chiudi()?;

    // Solo i punti davvero usati: così un differenziale dipende dal solo completo.
    let Costruttore { mut indice, usati, .. } = cos;
    let mut nuovi = HashMap::new();
    let mut elenco = Vec::new();
    for (i, p) in indice.punti.iter().enumerate() {
        if usati.contains(&(i as u32)) {
            nuovi.insert(i as u32, elenco.len() as u32);
            elenco.push(p.clone());
        }
    }
    for p in &mut indice.pezzi {
        p.p = nuovi[&p.p];
    }
    indice.punti = elenco;

    let mut dipende: Vec<String> = indice.punti.iter().filter(|p| *p != id).cloned().collect();
    if let Some(b) = &base
        && !dipende.contains(&b.id)
    {
        dipende.push(b.id.clone());
    }
    let peso_indice = arch.scrivi_indice(dir, id, &indice)?;

    if lavoro.verifica {
        let miei: Vec<&Pezzo> = indice.pezzi.iter().filter(|p| indice.punti[p.p as usize] == id).collect();
        oss.fase("verifica", miei.len() as u64, miei.iter().map(|p| p.r as u64).sum());
        let mut l = Lettore::nuovo(arch);
        l.provvisorio = Some((id.into(), dir.into()));
        let mut b = 0;
        for (i, p) in miei.iter().enumerate() {
            if oss.annullato() {
                return Err(ANNULLATO.into());
            }
            l.leggi(&indice, p)?;
            b += p.r as u64;
            oss.avanza("", i as u64 + 1, b);
        }
    }

    let file = indice.voci.iter().filter(|v| v.t != Genere::Cartella).count() as u64;
    let punto = Punto {
        id: id.into(), tipo, data: Local::now(), file, byte: indice.voci.iter().map(|v| v.s).sum(),
        byte_scritti: scr.scritti + peso_indice, dipende, computer: computer.into(), sospetto,
        protetto_fino: (lavoro.immutabile > 0).then(|| Local::now() + chrono::Duration::days(lavoro.immutabile as i64)),
    };
    scrivi_sicuro(&dir.join("punto.json"), &serde_json::to_vec_pretty(&punto).unwrap()).map_err(|e| e.to_string())?;
    fs::rename(dir, arch.dir_punto(id)).map_err(|e| e.to_string())?;

    let bloccato = punto.protetto_fino.is_some() && crate::protezione::blocca(&arch.dir_punto(id));

    oss.fase("pulizia", 0, 0);
    let eliminati = arch.pulizia(lavoro.conserva).unwrap_or_else(|e| {
        avvisi.push(trv("backup.non_ho_potuto_eliminare_i", &[&e]));
        0
    });
    Ok(Riepilogo { punto, file_copiati: copiati, avvisi, eliminati, bloccato })
}

enum Guasto {
    /// Il file di origine non si legge: si avvisa e si va avanti.
    Lettura(String),
    /// La destinazione non funziona, oppure l'utente ha interrotto: ci si ferma.
    Fatale(String),
}

/// Copia il contenuto di un file; restituisce true se è cambiato mentre veniva letto.
#[allow(clippy::too_many_arguments)]
fn copia_file(
    da: &Path, mut disco: Option<&mut LettoreDisco>, e: &mut Elemento, cos: &mut Costruttore, scr: &mut Scrittore, mio: u32, buf: &mut [u8], oss: &dyn Osservatore, fatti: u64, letti: &mut u64,
) -> Result<bool, Guasto> {
    let mut file = if disco.is_none() { Some(File::open(da).map_err(|x| Guasto::Lettura(x.to_string()))?) } else { None };
    let mut tot = 0u64;
    loop {
        if oss.annullato() {
            return Err(Guasto::Fatale(ANNULLATO.into()));
        }
        let n = match (&mut disco, &mut file) {
            (Some(d), _) => d.leggi(buf),
            (_, Some(f)) => leggi_blocco(f, buf),
            _ => Ok(0),
        }
        .map_err(|x| Guasto::Lettura(x.to_string()))?;
        if n == 0 {
            break;
        }
        let h = blake3::hash(&buf[..n]);
        let i = match cos.riusa(h.to_hex().as_str()) {
            Some(i) => i,
            None => {
                let p = scr.aggiungi(&buf[..n], &h, mio).map_err(Guasto::Fatale)?;
                cos.nuovo(p)
            }
        };
        e.c.push(i);
        tot += n as u64;
        *letti += n as u64;
        oss.avanza(&e.p, fatti, *letti);
    }
    let Some(f) = file else { return Ok(false) };
    let cambiato = tot != e.s || f.metadata().is_ok_and(|m| data_modifica(&m) != e.m);
    if cambiato {
        // Data azzerata: al prossimo backup il file viene riletto di sicuro.
        e.s = tot;
        e.m.1 = e.m.1.wrapping_add(1) % 1_000_000_000;
    }
    Ok(cambiato)
}
