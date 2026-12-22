// ==============================
// TEXTOS EN ESPAÑOL E INGLÉS
// Cada elemento con data-i18n="clave" toma su texto de aquí.
// data-i18n-alt cambia el alt de las imágenes y data-i18n-aria el aria-label.
// El español del HTML es el texto de respaldo si falla el JavaScript.
// ==============================
const TEXTOS = {
	es: {
		'nav.how': 'Cómo funciona',
		'nav.features': 'Funciones',
		'nav.faq': 'Preguntas',
		'nav.download': 'Descargar',
		'aria.lang': 'Idioma',
		'aria.theme': 'Cambiar tema',
		'hero.badge': 'Nuevo · versión 2.0.0 rediseñada',
		'hero.title': 'Concéntrate. Cuando toque descansar, NapGuard <span class="accent">tapa tu pantalla</span>.',
		'hero.lead': 'Un temporizador Pomodoro para Windows que no se deja ignorar: al llegar el descanso cubre todos tus monitores con la imagen que tú elijas, hasta que termine.',
		'hero.cta': 'Descargar para Windows',
		'hero.github': 'Ver en GitHub',
		'hero.meta': 'Gratis y de código abierto · Windows 10 y 11 · Sin cuentas ni anuncios',
		'alt.config': 'Pantalla de configuración de NapGuard con los tiempos de concentración y descanso',
		'alt.break': 'Pantalla de descanso con un reloj naranja y una imagen',
		'how.label': 'CÓMO FUNCIONA',
		'how.title': 'Tres pasos y el descanso deja de ser opcional',
		'how.1t': 'Elige tus tiempos',
		'how.1d': 'Minutos de concentración, de descanso y cuántos ciclos quieres. NapGuard te dice a qué hora terminas.',
		'how.2t': 'Concéntrate a tu manera',
		'how.2d': 'Oculta los números si el reloj te distrae, o deja una mini ventana siempre visible en una esquina.',
		'how.3t': 'Descansa de verdad',
		'how.3d': 'Llega el descanso y tus pantallas se cubren con tu GIF o imagen favorita. Vuelves cuando termina.',
		'feat.label': 'NOVEDADES DE LA 2.0',
		'feat.title': 'Tu pantalla de descanso, diseñada por ti',
		'feat.lead': 'Un editor nuevo con vista previa en vivo: lo que ves es exactamente lo que aparecerá cuando toque descansar.',
		'alt.editor': 'Editor de la pantalla de descanso con vista previa en vivo',
		'feat.b1t': 'Vista previa en vivo',
		'feat.b1d': 'Cada cambio se ve al instante, tal como saldrá en el descanso.',
		'feat.b2t': 'Galería lista para usar',
		'feat.b2d': 'Animales, anime y fútbol, para empezar sin buscar nada.',
		'feat.b3t': 'Prueba antes de guardar',
		'feat.b3d': 'Un botón muestra el descanso real durante 10 segundos.',
		'alt.gif': 'Buscador de GIFs y stickers de GIPHY',
		'alt.mine': 'Zona para arrastrar tus propias imágenes',
		'alt.bg': 'Opciones de fondo, posición y movimiento',
		'alt.clock': 'Opciones de color, tamaño, fuente y posición del reloj',
		'fig.gift': 'GIFs y stickers',
		'fig.gifd': 'Búscalos en GIPHY sin salir de la app, con ideas para empezar.',
		'fig.minet': 'Tus propias imágenes',
		'fig.mined': 'Arrástralas o elígelas desde tu equipo. Guarda hasta 21.',
		'fig.bgt': 'Fondo y movimiento',
		'fig.bgd': 'Color, opacidad, tamaño, posición y una imagen que se mueve.',
		'fig.clockt': 'Reloj a tu estilo',
		'fig.clockd': 'Seis fuentes, tus colores y nueve posiciones. Funciona sin internet.',
		'mini.1t': 'Todos tus monitores',
		'mini.1d': 'El descanso cubre cada pantalla conectada, no solo la principal.',
		'mini.2t': 'Ocultar tiempo',
		'mini.2d': 'El reloj sigue corriendo, pero sin números que mirar.',
		'mini.3t': 'Mini ventana',
		'mini.3d': 'Un temporizador pequeño que se queda encima de lo que haces.',
		'mini.4t': 'Claro y oscuro',
		'mini.4d': 'Elige el modo que mejor le va a tu escritorio.',
		'dl.title': 'Descarga NapGuard 2.0',
		'dl.version': 'Versión',
		'dl.meta': 'Windows 10 y 11 · 120 MB · Gratis',
		'dl.warn': '¿Windows muestra un aviso al instalar?',
		'faq.label': 'PREGUNTAS',
		'faq.title': 'Antes de instalar',
		'faq.q1': 'Windows dice "Windows protegió su PC". ¿Es seguro?',
		'faq.a1': 'Sí. El aviso sale porque NapGuard es un proyecto independiente y el instalador no tiene firma digital de pago. Pulsa <strong>Más información</strong> y luego <strong>Ejecutar de todas formas</strong>. Descárgalo siempre desde esta página o desde GitHub.',
		'faq.q2': '¿Puedo saltarme el descanso?',
		'faq.a2': 'La idea es que no. La pantalla de descanso tapa todo hasta que termina. Por seguridad, atajos del sistema como Ctrl+Alt+Supr siguen funcionando.',
		'faq.q3': '¿Mis datos salen de mi PC?',
		'faq.a3': 'Tu configuración e imágenes se guardan solo en tu PC. Lo único que viaja a internet son tus búsquedas de GIFs, que se hacen en GIPHY.',
		'faq.q4': '¿Hay versión para Mac o Linux?',
		'faq.a4': 'Por ahora solo Windows.',
		'ext.title': 'También para Chrome',
		'ext.lead': 'Bloquea pestañas que te distraen directamente desde tu navegador.',
		'ext.btn': 'Descargar extensión (.zip)',
		'ext.s1': 'Descomprime el <strong>.zip</strong> en una carpeta.',
		'ext.s2': 'Abre Chrome y ve a <strong>chrome://extensions</strong>.',
		'ext.s3': 'Activa el <strong>Modo de desarrollador</strong>, arriba a la derecha.',
		'ext.s4': 'Pulsa <strong>Cargar descomprimida</strong> y elige esa carpeta.',
		'ext.s5': 'Listo: la extensión aparece en tu barra de Chrome.',
		'foot.made': 'Hecho por',
		'foot.code': 'Código en GitHub',
		'foot.old': 'Versiones anteriores',
		'meta.title': 'NapGuard — Tu guardián del descanso productivo',
		'meta.desc': 'NapGuard es un temporizador Pomodoro gratis para Windows: cuando toca descansar, cubre todos tus monitores con la imagen que elijas.'
	},
	en: {
		'nav.how': 'How it works',
		'nav.features': 'Features',
		'nav.faq': 'FAQ',
		'nav.download': 'Download',
		'aria.lang': 'Language',
		'aria.theme': 'Toggle theme',
		'hero.badge': 'New · redesigned version 2.0.0',
		'hero.title': 'Focus. When it\'s time for a break, NapGuard <span class="accent">covers your screen</span>.',
		'hero.lead': 'A Pomodoro timer for Windows that won\'t be ignored: when your break starts, it covers every monitor with the image you choose until the break is over.',
		'hero.cta': 'Download for Windows',
		'hero.github': 'View on GitHub',
		'hero.meta': 'Free and open source · Windows 10 and 11 · No accounts, no ads',
		'alt.config': 'NapGuard settings screen with focus and break times',
		'alt.break': 'Break screen with an orange clock and an image',
		'how.label': 'HOW IT WORKS',
		'how.title': 'Three steps, and breaks stop being optional',
		'how.1t': 'Set your times',
		'how.1d': 'Focus minutes, break minutes and how many cycles you want. NapGuard tells you when you\'ll finish.',
		'how.2t': 'Focus your way',
		'how.2d': 'Hide the numbers if the clock distracts you, or keep a mini window always visible in a corner.',
		'how.3t': 'Take a real break',
		'how.3d': 'When the break starts, your screens are covered with your favorite GIF or image. You\'re back when it ends.',
		'feat.label': 'WHAT\'S NEW IN 2.0',
		'feat.title': 'Your break screen, designed by you',
		'feat.lead': 'A new editor with a live preview: what you see is exactly what appears when it\'s time for a break.',
		'alt.editor': 'Break screen editor with live preview',
		'feat.b1t': 'Live preview',
		'feat.b1d': 'Every change shows instantly, exactly as it will look during the break.',
		'feat.b2t': 'Ready-to-use gallery',
		'feat.b2d': 'Animals, anime and football, so you can start without searching.',
		'feat.b3t': 'Try it before saving',
		'feat.b3d': 'One button shows the real break screen for 10 seconds.',
		'alt.gif': 'GIF and sticker search powered by GIPHY',
		'alt.mine': 'Area to drag in your own images',
		'alt.bg': 'Background, position and motion options',
		'alt.clock': 'Clock color, size, font and position options',
		'fig.gift': 'GIFs and stickers',
		'fig.gifd': 'Search GIPHY without leaving the app, with ideas to get started.',
		'fig.minet': 'Your own images',
		'fig.mined': 'Drag them in or pick them from your computer. Save up to 21.',
		'fig.bgt': 'Background and motion',
		'fig.bgd': 'Color, opacity, size, position and an image that moves.',
		'fig.clockt': 'A clock in your style',
		'fig.clockd': 'Six fonts, your colors and nine positions. Works offline.',
		'mini.1t': 'All your monitors',
		'mini.1d': 'The break covers every connected screen, not just the main one.',
		'mini.2t': 'Hide the time',
		'mini.2d': 'The clock keeps running, with no numbers to stare at.',
		'mini.3t': 'Mini window',
		'mini.3d': 'A small timer that stays on top of whatever you\'re doing.',
		'mini.4t': 'Light and dark',
		'mini.4d': 'Pick the mode that suits your desktop.',
		'dl.title': 'Download NapGuard 2.0',
		'dl.version': 'Version',
		'dl.meta': 'Windows 10 and 11 · 120 MB · Free',
		'dl.warn': 'Does Windows show a warning when installing?',
		'faq.label': 'FAQ',
		'faq.title': 'Before you install',
		'faq.q1': 'Windows says "Windows protected your PC". Is it safe?',
		'faq.a1': 'Yes. The warning appears because NapGuard is an independent project and the installer has no paid digital signature. Click <strong>More info</strong>, then <strong>Run anyway</strong>. Always download it from this page or from GitHub.',
		'faq.q2': 'Can I skip the break?',
		'faq.a2': 'That\'s the point: no. The break screen covers everything until it ends. For safety, system shortcuts like Ctrl+Alt+Del still work.',
		'faq.q3': 'Does my data leave my PC?',
		'faq.a3': 'Your settings and images are stored only on your PC. The only thing sent online is your GIF searches, which go to GIPHY.',
		'faq.q4': 'Is there a Mac or Linux version?',
		'faq.a4': 'Windows only, for now.',
		'ext.title': 'Also for Chrome',
		'ext.lead': 'Block distracting tabs right from your browser.',
		'ext.btn': 'Download extension (.zip)',
		'ext.s1': 'Unzip the <strong>.zip</strong> into a folder.',
		'ext.s2': 'Open Chrome and go to <strong>chrome://extensions</strong>.',
		'ext.s3': 'Turn on <strong>Developer mode</strong>, top right.',
		'ext.s4': 'Click <strong>Load unpacked</strong> and choose that folder.',
		'ext.s5': 'Done: the extension appears in your Chrome toolbar.',
		'foot.made': 'Made by',
		'foot.code': 'Code on GitHub',
		'foot.old': 'Previous versions',
		'meta.title': 'NapGuard — Your guardian of productive rest',
		'meta.desc': 'NapGuard is a free Pomodoro timer for Windows: when it\'s time for a break, it covers every monitor with the image you choose.'
	}
}

// ==============================
// IDIOMA
// Cambia todos los textos y guarda la elección en localStorage
// ==============================
function aplicarIdioma(lang) {
	const t = TEXTOS[lang] || TEXTOS.es
	document.documentElement.lang = lang
	localStorage.setItem('lang', lang)

	document.querySelectorAll('[data-i18n]').forEach(el => {
		if (t[el.dataset.i18n]) el.innerHTML = t[el.dataset.i18n]
	})
	document.querySelectorAll('[data-i18n-alt]').forEach(el => {
		if (t[el.dataset.i18nAlt]) el.alt = t[el.dataset.i18nAlt]
	})
	document.querySelectorAll('[data-i18n-aria]').forEach(el => {
		if (t[el.dataset.i18nAria]) el.setAttribute('aria-label', t[el.dataset.i18nAria])
	})
	document.querySelectorAll('[data-lang]').forEach(btn => {
		btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang))
	})

	document.title = t['meta.title']
	document.querySelector('meta[name="description"]').content = t['meta.desc']
}

document.querySelectorAll('[data-lang]').forEach(btn => {
	btn.addEventListener('click', () => aplicarIdioma(btn.dataset.lang))
})

aplicarIdioma(document.documentElement.lang === 'en' ? 'en' : 'es')

// ==============================
// MODO CLARO / OSCURO
// ==============================
document.getElementById('btnTema').addEventListener('click', () => {
	const nuevo = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
	document.documentElement.dataset.theme = nuevo
	localStorage.setItem('tema', nuevo)
})

// ==============================
// VERSIÓN ACTUAL
// Pide a GitHub la última versión publicada. Si falla (sin internet
// o límite de peticiones) se queda el número escrito en el HTML.
// ==============================
fetch('https://api.github.com/repos/JohanRF/Napguard/releases/latest')
	.then(r => (r.ok ? r.json() : null))
	.then(release => {
		if (!release || !release.tag_name) return
		const version = release.tag_name.replace(/^v/, '')
		document.querySelectorAll('[data-version]').forEach(el => { el.textContent = version })
	})
	.catch(() => {})
