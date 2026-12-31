//! Lingua dei messaggi. I testi stanno in `lingue/motore/<lingua>.json`: qui e nel resto del codice ci sono solo le chiavi.
use std::collections::HashMap;
use std::fmt::Display;
use std::sync::OnceLock;
use std::sync::atomic::{AtomicUsize, Ordering};

/// Le lingue di wolmuti.com. Per aggiungerne una: i file in `lingue/` e una riga qui e in `src/i18n.ts`.
pub const LINGUE: [(&str, &str); 5] = [
    ("it", include_str!("../../../lingue/motore/it.json")),
    ("en", include_str!("../../../lingue/motore/en.json")),
    ("fr", include_str!("../../../lingue/motore/fr.json")),
    ("pt", include_str!("../../../lingue/motore/pt.json")),
    ("es", include_str!("../../../lingue/motore/es.json")),
];
const INGLESE: usize = 1;

static CORRENTE: AtomicUsize = AtomicUsize::new(0);
static TESTI: [OnceLock<HashMap<String, String>>; 5] = [const { OnceLock::new() }; 5];

/// La lingua disponibile più vicina a un codice come "pt-BR": in mancanza, l'inglese.
pub fn vicina(codice: &str) -> &'static str {
    let c = codice.to_lowercase();
    LINGUE.iter().map(|l| l.0).find(|l| c.split(['-', '_']).next() == Some(l)).unwrap_or(LINGUE[INGLESE].0)
}

pub fn imposta(lingua: &str) {
    let l = vicina(lingua);
    CORRENTE.store(LINGUE.iter().position(|x| x.0 == l).unwrap_or(INGLESE), Ordering::Relaxed);
}

pub fn corrente() -> &'static str {
    LINGUE[CORRENTE.load(Ordering::Relaxed)].0
}

/// Testo nella lingua attiva.
pub fn tr(chiave: &str) -> String {
    testo(corrente(), chiave)
}

/// Testo in una lingua precisa.
pub fn testo(lingua: &str, chiave: &str) -> String {
    let i = LINGUE.iter().position(|x| x.0 == lingua).unwrap_or(INGLESE);
    let testi = TESTI[i].get_or_init(|| serde_json::from_str(LINGUE[i].1).unwrap_or_default());
    testi.get(chiave).cloned().unwrap_or_else(|| chiave.into())
}

/// Come `tr`, con i valori al posto di {0}, {1}…
pub fn trv(chiave: &str, valori: &[&dyn Display]) -> String {
    riempi(&tr(chiave), valori)
}

/// Un passaggio solo: un valore che contiene "{0}" (per esempio il nome di un file) resta com'è.
pub fn riempi(t: &str, valori: &[&dyn Display]) -> String {
    let (mut fuori, mut resto) = (String::with_capacity(t.len() + 32), t);
    while let Some(a) = resto.find('{') {
        fuori += &resto[..a];
        resto = &resto[a..];
        match resto.find('}').and_then(|z| Some((z, valori.get(resto[1..z].parse::<usize>().ok()?)?))) {
            Some((z, v)) => {
                fuori += &v.to_string();
                resto = &resto[z + 1..];
            }
            None => {
                fuori.push('{');
                resto = &resto[1..];
            }
        }
    }
    fuori + resto
}

#[cfg(test)]
mod prove {
    use super::*;
    use std::collections::{BTreeMap, BTreeSet};
    use std::path::Path;

    fn segnaposti(t: &str) -> BTreeSet<&str> {
        t.split('{').skip(1).filter_map(|x| x.split_once('}')).map(|x| x.0).collect()
    }

    /// Blocca la pubblicazione se in una lingua manca un testo o un valore.
    #[test]
    fn lingue_complete() {
        let base: BTreeMap<String, String> = serde_json::from_str(LINGUE[0].1).unwrap();
        for (l, j) in LINGUE {
            let m: BTreeMap<String, String> = serde_json::from_str(j).unwrap();
            assert_eq!(base.keys().collect::<Vec<_>>(), m.keys().collect::<Vec<_>>(), "chiavi di {l}");
            for (k, t) in &m {
                assert!(!t.trim().is_empty(), "{l}: {k} è vuoto");
                assert_eq!(segnaposti(&base[k]), segnaposti(t), "{l}: valori di {k}");
            }
        }
    }

    /// Ogni chiave usata nel codice esiste, e nessuna è rimasta inutilizzata.
    #[test]
    fn chiavi_usate() {
        fn leggi(d: &Path, tutto: &mut String) {
            for f in std::fs::read_dir(d).unwrap().flatten().map(|f| f.path()) {
                if f.is_dir() { leggi(&f, tutto) } else if f.extension().is_some_and(|x| x == "rs") { *tutto += &std::fs::read_to_string(&f).unwrap() }
            }
        }
        let mut codice = String::new();
        let qui = Path::new(env!("CARGO_MANIFEST_DIR"));
        leggi(&qui.join("src"), &mut codice);
        leggi(&qui.join("../src"), &mut codice);
        let base: BTreeMap<String, String> = serde_json::from_str(LINGUE[0].1).unwrap();
        for k in base.keys() {
            assert!(codice.contains(&format!("\"{k}\"")), "{k} non è usata");
        }
        for pezzo in ["tr(\"", "trv(\"", "testo(x, \""] {
            for x in codice.split(pezzo).skip(1) {
                let k = x.split('"').next().unwrap();
                assert!(!k.contains('.') || base.contains_key(k), "manca {k}");
            }
        }
    }

    #[test]
    fn valori() {
        assert_eq!(vicina("pt-BR"), "pt");
        assert_eq!(vicina("de_DE"), "en");
        assert_eq!(riempi("{0} e {1}, {x}", &[&"{1}", &2]), "{1} e 2, {x}");
    }
}
