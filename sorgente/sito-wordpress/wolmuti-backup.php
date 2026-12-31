<?php
/**
 * Wolmuti Backup su wolmuti.com. Si usa con Code Snippets («Esegui ovunque») insieme allo snippet «wolmuti Software».
 *   - [universal_backup_iso lang="it|en|fr|pt|es"]: scarica la ISO avviabile, che nel repository è divisa in parti.
 *   - nelle pagine in francese, portoghese e spagnolo mette i testi di quelle lingue scritti nella voce (descrizione_fr, file[].fr…);
 *   - https://wolmuti.com/demo/wolmuti-backup/: la demo, cioè l'interfaccia vera del programma con dati inventati.
 * Versione, file e repository si leggono dalla voce «universal-backup» di Software wolmuti.
 */

if (!defined('ABSPATH')) {
	exit;
}

function wolmuti_wb_voce() {
	$cfg = function_exists('wolmuti_sw_config') ? wolmuti_sw_config() : [];
	return $cfg['universal-backup'] ?? null;
}

/** Lingua della pagina: gli shortcode conoscono solo it ed en, le altre tre le dà Polylang. */
function wolmuti_wb_lingua($altrimenti = 'en') {
	$l = function_exists('pll_current_language') ? (string) pll_current_language() : '';
	return in_array($l, ['it', 'en', 'fr', 'pt', 'es'], true) ? $l : $altrimenti;
}

function wolmuti_wb_testi($lingua) {
	$t = [
		'it' => ['ISO avviabile', 'Serve quando il computer non si avvia più: copiala su una chiavetta USB, avvia il computer da lì e ripristina il backup. È per PC con processore Intel o AMD, non per ARM. Il file è grande circa 1 GB: scaricalo da un computer, non dal telefono.', 'Scarica la ISO (circa 1 GB)', 'Scarico la ISO: %s. Lascia aperta questa pagina.', 'ISO completa e verificata: la trovi tra i download.', 'Download interrotto. Premi di nuovo il pulsante: riprende da dove era arrivato.', 'È il programma vero con dati inventati: puoi premere tutto, nessun file viene letto o scritto.', 'Prova la demo', 'Chiudi la demo'],
		'en' => ['Bootable ISO', 'You need it when the computer no longer starts: copy it to a USB stick, start the computer from it and restore your backup. It is for PCs with an Intel or AMD processor, not for ARM. The file is about 1 GB: download it on a computer, not on a phone.', 'Download the ISO (about 1 GB)', 'Downloading the ISO: %s. Keep this page open.', 'ISO complete and verified: you will find it in your downloads.', 'Download interrupted. Press the button again: it resumes from where it stopped.', 'It is the real program with invented data: you can press everything, no file is read or written.', 'Try the demo', 'Close the demo'],
		'fr' => ['ISO amorçable', 'Elle sert quand l\'ordinateur ne démarre plus : copiez-la sur une clé USB, démarrez l\'ordinateur depuis la clé et restaurez la sauvegarde. Elle est pour les PC avec processeur Intel ou AMD, pas pour ARM. Le fichier fait environ 1 Go : téléchargez-le depuis un ordinateur, pas depuis le téléphone.', 'Télécharger l\'ISO (environ 1 Go)', 'Téléchargement de l\'ISO : %s. Laissez cette page ouverte.', 'ISO complète et vérifiée : vous la trouvez dans vos téléchargements.', 'Téléchargement interrompu. Appuyez de nouveau sur le bouton : il reprend là où il s\'était arrêté.', 'C\'est le vrai programme avec des données inventées : vous pouvez tout essayer, aucun fichier n\'est lu ni écrit.', 'Essayer la démo', 'Fermer la démo'],
		'pt' => ['ISO de arranque', 'Serve quando o computador já não arranca: copie-a para uma pen USB, arranque o computador a partir dela e restaure a cópia. É para PC com processador Intel ou AMD, não para ARM. O ficheiro tem cerca de 1 GB: transfira-o num computador, não no telemóvel.', 'Transferir a ISO (cerca de 1 GB)', 'A transferir a ISO: %s. Deixe esta página aberta.', 'ISO completa e verificada: encontra-a nas transferências.', 'Transferência interrompida. Prima de novo o botão: continua de onde parou.', 'É o programa verdadeiro com dados inventados: pode carregar em tudo, nenhum ficheiro é lido ou escrito.', 'Experimentar a demo', 'Fechar a demo'],
		'es' => ['ISO de arranque', 'Sirve cuando el ordenador ya no arranca: cópiala en una memoria USB, arranca el ordenador desde ella y restaura la copia. Es para PC con procesador Intel o AMD, no para ARM. El archivo ocupa alrededor de 1 GB: descárgalo desde un ordenador, no desde el teléfono.', 'Descargar la ISO (alrededor de 1 GB)', 'Descargando la ISO: %s. Deja abierta esta página.', 'ISO completa y verificada: la encuentras en tus descargas.', 'Descarga interrumpida. Pulsa de nuevo el botón: continúa donde se quedó.', 'Es el programa real con datos inventados: puedes pulsarlo todo, no se lee ni se escribe ningún archivo.', 'Probar la demo', 'Cerrar la demo'],
	];
	return $t[$lingua] ?? $t['en'];
}

/* La demo: i file stanno nel repository, in v<versione>/demo/, e il sito li serve da qui con una copia locale. */
add_action('init', function () {
	$via = (string) parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH);
	if (strpos($via, '/demo/wolmuti-backup') !== 0) {
		return;
	}
	$c = wolmuti_wb_voce();
	$file = ltrim(substr($via, strlen('/demo/wolmuti-backup')), '/');
	if ($via === '/demo/wolmuti-backup') {
		wp_safe_redirect(home_url('/demo/wolmuti-backup/?demo'));
		exit;
	}
	$file = $file === '' ? 'index.html' : $file;
	$tipi = ['html' => 'text/html; charset=utf-8', 'js' => 'text/javascript; charset=utf-8', 'css' => 'text/css; charset=utf-8', 'txt' => 'text/plain; charset=utf-8', 'webp' => 'image/webp', 'png' => 'image/png', 'woff2' => 'font/woff2'];
	if (!$c || empty($c['demo']) || !preg_match('~^(?:(?:assets|manuale)/)?[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*\.(html|js|css|txt|webp|png|woff2)$~', $file, $m)) {
		status_header(404);
		exit;
	}
	$su = wp_upload_dir();
	$copia = $su['basedir'] . '/wolmuti-backup-demo/' . sanitize_file_name($c['tag']) . '/' . str_replace('/', '__', $file) . '.bin';
	if (!is_file($copia)) {
		$r = wp_remote_get('https://raw.githubusercontent.com/' . $c['repo'] . '/main/' . $c['tag'] . '/demo/' . $file, ['timeout' => 20]);
		if (is_wp_error($r) || wp_remote_retrieve_response_code($r) !== 200) {
			status_header(404);
			exit;
		}
		wp_mkdir_p(dirname($copia));
		file_put_contents($copia, wp_remote_retrieve_body($r), LOCK_EX);
	}
	status_header(200);
	header('Content-Type: ' . $tipi[$m[1]]);
	header('X-Content-Type-Options: nosniff');
	header('Cache-Control: public, max-age=' . ($m[1] === 'html' ? 300 : 86400));
	header("Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'");
	readfile($copia);
	exit;
}, 0);

/* Pagina in francese, portoghese o spagnolo: descrizione e nomi dei file nella loro lingua. */
add_filter('do_shortcode_tag', function ($html, $tag, $attr) {
	$l = wolmuti_wb_lingua();
	if ($tag !== 'wolmuti_download' || !is_array($attr) || ($attr['app'] ?? '') !== 'universal-backup' || $l === 'it' || $l === 'en') {
		return $html;
	}
	$c = wolmuti_wb_voce();
	$testi = [];
	if (!empty($c['descrizione_' . $l])) {
		$testi['>' . esc_html($c['descrizione_en']) . '<'] = '>' . esc_html($c['descrizione_' . $l]) . '<';
	}
	foreach ($c['file'] ?? [] as $f) {
		if (!empty($f[$l])) {
			$testi['>' . esc_html($f['en']) . '<'] = '>' . esc_html($f[$l]) . '<';
		}
	}
	$html = strtr($html, $testi);
	/* Il manuale nella lingua della pagina va per primo, col pulsante pieno: il modulo del sito conosce solo it ed en. */
	return preg_replace_callback('~(?:<a class="wd-btn(?: alt)?" href="[^"]*_manual_[a-z]{2}\.pdf"[^>]*>[^<]*</a>\s*)+~', function ($m) use ($l) {
		preg_match_all('~<a .*?</a>~s', $m[0], $v);
		$v = str_replace('wd-btn alt', 'wd-btn', $v[0]);
		usort($v, function ($x, $y) use ($l) {
			return (int) (strpos($y, "_manual_$l.pdf") !== false) - (int) (strpos($x, "_manual_$l.pdf") !== false);
		});
		foreach ($v as $i => $x) {
			$v[$i] = $i ? str_replace('class="wd-btn"', 'class="wd-btn alt"', $x) : $x;
		}
		return implode("\n", $v) . "\n";
	}, $html);
}, 10, 3);

/* Il pulsante DEMO apre la demo vera in una finestra dentro la pagina, con lo stesso aspetto di quella degli altri programmi (stili .wm-demo e .wm-dm del sito). */
add_filter('the_content', function ($html) {
	$c = wolmuti_wb_voce();
	if (empty($c['demo']) || strpos($html, 'id="ub-iso"') === false) {
		return $html;
	}
	$l = wolmuti_wb_lingua();
	$t = wolmuti_wb_testi($l);
	/* La classe non è wm-demo-btn: a quella il sito aggancia la demo a schermate. */
	$b = '<div class="wm-demo"><button type="button" class="wb-demo-btn" aria-haspopup="dialog" data-demo="' . esc_url(home_url('/demo/wolmuti-backup/?demo&lingua=' . $l))
		. '" data-titolo="' . esc_attr(($l === 'fr' ? 'Démo : ' : 'Demo: ') . 'Wolmuti Backup') . '" data-chiudi="' . esc_attr($t[8]) . '">'
		. '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2l12 7-12 7z" fill="#5BB8FF"/></svg>' . esc_html($t[7]) . '</button><span>' . esc_html($t[6]) . '</span></div>';
	return preg_replace_callback('~<div class="wm-demo">.*?</div>~s', function () use ($b) {
		return $b;
	}, $html, 1);
}, 1001);

add_action('wp_footer', function () {
	$p = get_post();
	if (!is_singular() || !$p || !has_shortcode($p->post_content, 'universal_backup_iso')) {
		return;
	}
	?>
	<style>
	.wb-demo-btn{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:13px 26px;border:0;border-radius:8px;background:#0B1F3A;color:#fff;font:800 18px/1.2 Montserrat,sans-serif;cursor:pointer}
	.wb-demo-btn:hover{background:#12305A}
	.wb-demo-btn:focus-visible{outline:3px solid #5BB8FF;outline-offset:3px}
	.wb-dm iframe{flex:1;min-height:0;width:100%;border:0;background:#F4F7FB}
	@media(max-width:900px){.wb-demo-btn{width:100%;justify-content:center}}
	</style>
	<script>
	(function () {
		var b = document.querySelector('.wb-demo-btn'), d = null;
		if (!b) return;
		if (!window.HTMLDialogElement) { b.addEventListener('click', function () { location.href = b.dataset.demo; }); return; }
		function apri(giaNellIndirizzo) {
			if (d) return;
			var h = document.createElement('div'), t = document.createElement('strong'), x = document.createElement('button'), f = document.createElement('iframe');
			d = document.createElement('dialog');
			d.className = 'wm-dm wb-dm';
			h.className = 'wm-dm-h';
			d.setAttribute('aria-label', b.dataset.titolo);
			t.textContent = f.title = b.dataset.titolo;
			x.type = 'button';
			x.className = 'wm-dm-x';
			x.textContent = '×';
			x.setAttribute('aria-label', b.dataset.chiudi);
			x.addEventListener('click', chiudi);
			d.addEventListener('cancel', function (e) { e.preventDefault(); chiudi(); });
			d.addEventListener('click', function (e) { if (e.target === d) chiudi(); });
			f.addEventListener('load', function () {
				var w = f.contentDocument;
				/* Esc chiude prima le finestre del programma, poi la demo. */
				if (w) w.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !w.querySelector('dialog[open]')) chiudi(); });
			});
			f.src = b.dataset.demo;
			h.append(t, x);
			d.append(h, f);
			document.body.append(d);
			document.documentElement.style.overflow = 'hidden';
			d.showModal();
			if (!giaNellIndirizzo) history.pushState({ wbDemo: 1 }, '', '#demo');
		}
		function via() {
			if (!d) return;
			d.close();
			d.remove();
			d = null;
			document.documentElement.style.overflow = '';
			b.focus();
		}
		function chiudi() {
			if (history.state && history.state.wbDemo) { history.back(); return; }
			via();
			if (location.hash === '#demo') history.replaceState(null, '', location.pathname + location.search);
		}
		b.addEventListener('click', function () { apri(false); });
		window.addEventListener('popstate', function () { if (location.hash === '#demo') apri(true); else via(); });
		if (location.hash === '#demo') apri(true);
	})();
	</script>
	<?php
}, 100);

/** La ISO supera i 100 MB ammessi per file nel repository: è divisa in parti, che il browser scarica, controlla e riunisce. */
add_shortcode('universal_backup_iso', function ($atts) {
	$a = shortcode_atts(['lang' => 'it'], $atts);
	$c = wolmuti_wb_voce();
	if (empty($c['iso']['sha256'])) {
		return '';
	}
	$t = wolmuti_wb_testi(wolmuti_wb_lingua($a['lang']));
	$dati = [
		'nome' => $c['iso']['nome'],
		'base' => 'https://raw.githubusercontent.com/' . $c['repo'] . '/' . $c['iso']['ramo'] . '/' . $c['tag'] . '/' . $c['iso']['nome'] . '.',
		'sha' => $c['iso']['sha256'],
		'byte' => $c['iso']['byte'],
		'corso' => $t[3], 'fine' => $t[4], 'errore' => $t[5],
	];
	ob_start();
	?>
	<div class="wolmuti-dl">
		<div class="wd-card" style="margin:16px 0">
			<h3><?php echo esc_html($t[0]); ?></h3>
			<p><?php echo esc_html($t[1]); ?></p>
			<a class="wd-btn" role="button" href="#" id="ub-iso"><?php echo esc_html($t[2]); ?></a>
			<p id="ub-iso-stato" role="status" aria-live="polite"></p>
		</div>
	</div>
	<script>
	(function () {
		var d = <?php echo wp_json_encode($dati, JSON_HEX_TAG | JSON_HEX_AMP); ?>, b = document.getElementById('ub-iso'), s = document.getElementById('ub-iso-stato');
		var parti = [], attivo = false;
		function esa(x) { return Array.from(new Uint8Array(x), function (n) { return n.toString(16).padStart(2, '0'); }).join(''); }
		async function parte(i, prima) {
			var r = await fetch(d.base + String(i + 1).padStart(3, '0'));
			if (!r.ok) throw new Error(r.status);
			var l = r.body.getReader(), pezzi = [], n = 0, x;
			while (!(x = await l.read()).done) {
				pezzi.push(x.value); n += x.value.length;
				var p = Math.floor((prima + n) * 100 / d.byte) + '%', t = d.corso.replace('%s', p);
				if (s.textContent !== t) s.textContent = t;
			}
			var blob = new Blob(pezzi);
			if (esa(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())) !== d.sha[i]) throw new Error('sha256');
			return blob;
		}
		b.addEventListener('click', async function (e) {
			e.preventDefault();
			if (attivo) return;
			attivo = true;
			s.textContent = d.corso.replace('%s', '0%');
			try {
				while (parti.length < d.sha.length) {
					parti.push(await parte(parti.length, parti.reduce(function (t, p) { return t + p.size; }, 0)));
				}
				var a = document.createElement('a');
				a.href = URL.createObjectURL(new Blob(parti, { type: 'application/octet-stream' }));
				a.download = d.nome;
				document.body.appendChild(a); a.click(); a.remove();
				s.textContent = d.fine;
			} catch (x) {
				s.textContent = d.errore;
			}
			attivo = false;
		});
	})();
	</script>
	<?php
	return ob_get_clean();
});
