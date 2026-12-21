//* Importo las herramientas app y BrowserWindow de Electron
const {app, BrowserWindow, ipcMain, Notification, desktopCapturer, session} = require('electron')
//* Importo path para contruir rutas de archivos.
const path = require('path')
//* Permite leer y escribir archivos en el disco
const fs = require('fs')
//* Carga las variables de entorno del archivo .env
//  Busca junto al código (npm start) y junto al instalador (versión empaquetada)
const rutasEnv = [path.join(__dirname, '.env')]
if (process.resourcesPath) rutasEnv.push(path.join(process.resourcesPath, '.env'))
const rutaEnv = rutasEnv.find(ruta => fs.existsSync(ruta))
if (rutaEnv) require('dotenv').config({ path: rutaEnv, quiet: true })
//* Referencia a la ventana del blocker
let blockerWin = null;
//* Una ventana de bloqueo por monitor (la principal es blockerWin)
let ventanasBloqueo = [];
let alAgregarMonitor = null;
let seguroCierre = null;
let mainWin = null;

//? Ruta donde se guarda la configuracion del usuario
const rutaConfig = path.join(
	app.getPath('userData'),
	'user-settings.json'
)

//? Configuracion por defecto si no existe archivo guardado
const configPorDefecto = {
	concentracion: 25,
	descanso: 5,
	ciclosTotales: 2,
	personaje: 'animales/gato.png',
	modoOscuro: false
}

if (!fs.existsSync(rutaConfig)) {

	fs.writeFileSync(
		rutaConfig,
		JSON.stringify(configPorDefecto, null, 2)
	)

}

//? Funcion que crea y configura la ventana prnicipal
function createWindow() {

	//*Nueva ventana con tamaño y configuración definida
	mainWin = new BrowserWindow({
		width: 960,
		height: 680,
		useContentSize: true,   // 960×680 es el área del contenido, sin contar el marco
		autoHideMenuBar:true,
		resizable: false,
		webPreferences: {
			//* Conecto el puente entre main.js y el HTML
			preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
		}
	})

	// Le digo a la ventana que HTML debe mostrar
	mainWin.loadFile('src/windows/timer.html');

    // Permisos para captura de pantalla (Electron v19+)
    session.defaultSession.setDisplayMediaRequestHandler((request, callback) => {
        desktopCapturer.getSources({ types: ['screen'] }).then((sources) => {
            callback({ video: sources[0] })
        })
    });

	//Permite cargar recursos externos como FontAwesome y recursos locales (file:, data:)
	mainWin.webContents.session.webRequest.onHeadersReceived((details, callback)=> {
		callback({
			responseHeaders:{
				...details.responseHeaders,
				'Content-Security-Policy': ["default-src 'self' 'unsafe-inline' file: data: https://kit.fontawesome.com https://ka-f.fontawesome.com https://fonts.googleapis.com https://fonts.gstatic.com https://api.giphy.com https://media.giphy.com https://media0.giphy.com https://media1.giphy.com https://media2.giphy.com https://media3.giphy.com https://media4.giphy.com"]
			}
		})
	})
}

//* Cuando electron este listo (.whenReady()), abre la ventana(.then())
app.whenReady().then(()=>{
	createWindow();
})

//* Indica si la app corre en desarrollo (npm start) y no instalada
ipcMain.handle('es-desarrollo', () => !app.isPackaged)

//* Mini ventana: 340×200 siempre encima, en la esquina inferior derecha
const TAMANO_NORMAL = { ancho: 960, alto: 680 }
const TAMANO_MINI = { ancho: 340, alto: 200 }
let posicionAntesDeMini = null

ipcMain.on('modo-mini', (event, activar) => {
	if (!mainWin || mainWin.isDestroyed()) return
	const {screen} = require('electron')

	if (activar) {
		posicionAntesDeMini = mainWin.getPosition()
		mainWin.setContentSize(TAMANO_MINI.ancho, TAMANO_MINI.alto)
		mainWin.setAlwaysOnTop(true, 'floating')

		// Esquina inferior derecha del área de trabajo (sin tapar la barra de tareas)
		const area = screen.getDisplayMatching(mainWin.getBounds()).workArea
		const [ancho, alto] = mainWin.getSize()
		mainWin.setPosition(area.x + area.width - ancho - 16, area.y + area.height - alto - 16)
	} else {
		mainWin.setAlwaysOnTop(false)
		mainWin.setContentSize(TAMANO_NORMAL.ancho, TAMANO_NORMAL.alto)
		if (posicionAntesDeMini) mainWin.setPosition(...posicionAntesDeMini)
		else mainWin.center()
		posicionAntesDeMini = null
	}
})

//*Escucha cuando timer.js quiere guardar la configuracion
ipcMain.on('guardar-config', (event, config) =>{
	if (!config || typeof config !== 'object') return

	//Mezcla con lo ya guardado para que un guardado parcial no borre otros datos
	let guardado = {}
	try {
		guardado = JSON.parse(fs.readFileSync(rutaConfig, 'utf-8'))
	} catch (error) {
		guardado = {}
	}

	//Convierte el objeto JS a texto JSON y los escribe en el archivo
	fs.writeFileSync(rutaConfig, JSON.stringify({ ...guardado, ...config }, null, 2))
})

//* Crea una ventana de bloqueo que cubre un monitor completo
function crearVentanaBloqueo(display, datos) {
	const {x, y, width, height} = display.bounds

	const ventana = new BrowserWindow({
		x, y, width, height,
		frame: false,           // Sin bordes ni barra de título
		alwaysOnTop: true,      // Siempre encima de todo
		transparent: true,      // Fondo transparente
		skipTaskbar: true,      // No aparece en la barra de tareas
		fullscreen: true,       // Pantalla completa
		kiosk: true,            // Modo quiosco: ocupa toda la pantalla y tapa la barra de tareas
		resizable: false,       // No se puede cambiar de tamaño arrastrando los bordes
		movable: false,         // No se puede arrastrar
		minimizable: false,     // No se puede minimizar
		maximizable: false,
		focusable: true,
		webPreferences: {
			preload: path.join(__dirname, 'preload.js')
		}
	})
	ventana.permitirCierre = false

	//Solo se cierra cuando termina el descanso o con ESC (cerrar-blocker), no con Alt+F4
	ventana.on('close', (evento) => {
		if (!ventana.permitirCierre) evento.preventDefault()
	})

	//Si el foco lo toma algo que no es NapGuard (tecla Windows, Alt+Tab...) vuelve a ponerse delante.
	//Si pasa a otra ventana de bloqueo (otro monitor) no hace nada, para no pelearse entre ellas.
	ventana.on('blur', () => {
		setTimeout(() => {
			if (ventana.isDestroyed() || ventana.permitirCierre) return
			const enfocada = BrowserWindow.getFocusedWindow()
			if (enfocada && ventanasBloqueo.includes(enfocada)) return
			ventana.setAlwaysOnTop(true, 'screen-saver')
			ventana.moveTop()
			ventana.focus()
		}, 100)
	})

	//Si algo la saca de pantalla completa, vuelve a ponerla
	ventana.on('leave-full-screen', () => {
		if (!ventana.isDestroyed() && !ventana.permitirCierre) ventana.setFullScreen(true)
	})

	//Si una pantalla de bloqueo falla, se cierran todas y el temporizador sigue
	ventana.webContents.on('render-process-gone', () => {
		if (ventanasBloqueo.includes(ventana)) {
			cerrarBlockerPermitido()
			avisarDescansoTerminado()
		}
	})

	ventana.on('closed', () => {
		ventanasBloqueo = ventanasBloqueo.filter(v => v !== ventana)
	})

	ventana.setAlwaysOnTop(true, 'screen-saver')
	ventana.loadFile('src/windows/blocker.html')

	//Cuando carga envia los datos del descanso al blocker
	ventana.webContents.once('did-finish-load', () => {
		if (!ventana.isDestroyed()) ventana.webContents.send('datos-descanso', datos)
	})

	ventanasBloqueo.push(ventana)
	return ventana
}

//* Abre el bloqueo encima de todo, en todos los monitores
ipcMain.on('abrir-blocker', (event, datos)=>{
	//Si ya hay un bloqueo abierto no abre otro (evita ventanas duplicadas)
	if (ventanasBloqueo.some(v => !v.isDestroyed())) return

	const {screen} = require('electron')

	//La principal va primero: es la que recibe el foco
	const principal = screen.getPrimaryDisplay()
	const otras = screen.getAllDisplays().filter(d => d.id !== principal.id)
	blockerWin = crearVentanaBloqueo(principal, datos)
	otras.forEach(d => crearVentanaBloqueo(d, datos))

	//Si se conecta un monitor en pleno descanso, también se tapa
	alAgregarMonitor = (e, display) => {
		if (ventanasBloqueo.length) crearVentanaBloqueo(display, datos)
	}
	screen.on('display-added', alAgregarMonitor)

	//Red de seguridad: si el bloqueo se cuelga, nunca deja al usuario atrapado;
	//se cierra solo al pasar el tiempo del descanso
	const segundosDescanso = Number(datos && datos.segundos) || 0
	clearTimeout(seguroCierre)
	seguroCierre = setTimeout(() => {
		if (ventanasBloqueo.length) {
			cerrarBlockerPermitido()
			avisarDescansoTerminado()
		}
	}, (segundosDescanso + 10) * 1000)
})

//* Cierra todas las ventanas de bloqueo de forma permitida (el único camino además de cerrar la app)
function cerrarBlockerPermitido() {
	clearTimeout(seguroCierre)
	if (alAgregarMonitor) {
		require('electron').screen.removeListener('display-added', alAgregarMonitor)
		alAgregarMonitor = null
	}
	const ventanas = ventanasBloqueo
	ventanasBloqueo = []
	ventanas.forEach(v => {
		if (!v.isDestroyed()) {
			v.permitirCierre = true
			v.close()
		}
	})
	blockerWin = null
}

//* Si se cierra toda la app, el bloqueo también debe poder cerrarse
app.on('before-quit', () => {
	ventanasBloqueo.forEach(v => { if (!v.isDestroyed()) v.permitirCierre = true })
})

//* Avisa al timer que el descanso terminó para que siga con la concentración
function avisarDescansoTerminado() {
	if (mainWin && !mainWin.isDestroyed()) mainWin.webContents.send('descanso-terminado')
}

//* Cierra el blocker cuando termine el descanso
ipcMain.on('cerrar-blocker', () =>{
	//Varias pantallas piden cerrar a la vez: solo la primera cuenta
	if (!ventanasBloqueo.length) return
	cerrarBlockerPermitido()
	avisarDescansoTerminado()
})

//* Se completaron todos los ciclos: notifica y trae la ventana al frente
ipcMain.on('sesion-completada', () =>{
	// Notificación nativa del sistema operativo
	const notif = new Notification({
		title: '🎉 NapGuard',
		body: '¡Completaste tu sesión! Buen trabajo.',
		silent: false
	})
	notif.show()

	if (mainWin && !mainWin.isDestroyed()) {
		mainWin.show()
		mainWin.focus()
	}
})


//* Escucha cuando timer.js pide cargar la configuracion guardada
ipcMain.handle('cargar-config', () =>{
	try{
		//Intenta leer el archivo guardado
		const datos = fs.readFileSync(rutaConfig, 'utf-8')
		const guardado = JSON.parse(datos)
		// Merge: usa el valor guardado si existe, si no usa el por defecto
		return { ...configPorDefecto, ...guardado }
	}catch{
		//Si no existe el archivo devuelve la configuracion por defecto
		return configPorDefecto
	}
})

//* Busca GIFs en Giphy desde el proceso principal
ipcMain.handle('buscar-giphy', async (event, { query, tipo }) => {
    try {
        // La clave vive solo en el archivo .env, nunca en el código ni en el renderer
        const apiKey = process.env.GIPHY_API_KEY
        if (!apiKey) {
            console.error('Giphy: falta GIPHY_API_KEY en el archivo .env')
            return null
        }
        // Solo se permiten los dos tipos que usa la app y una búsqueda de texto razonable
        if (tipo !== 'gifs' && tipo !== 'stickers') return null
        if (typeof query !== 'string' || !query.trim()) return null

        const url = `https://api.giphy.com/v1/${tipo}/search?api_key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query.slice(0, 100))}&limit=24&rating=g`
        const response = await fetch(url)
        const datos = await response.json()
        return datos
    } catch (error) {
        return null
    }
})

const { dialog } = require('electron')

// Carpeta donde se guardan las imágenes custom del usuario
const rutaCustom = path.join(app.getPath('userData'), 'custom-images')

// Crea la carpeta si no existe
if (!fs.existsSync(rutaCustom)) {
    fs.mkdirSync(rutaCustom, { recursive: true })
}

const EXTENSIONES_IMAGEN = ['.png', '.jpg', '.jpeg', '.gif', '.webp']
const MAX_BYTES_IMAGEN = 15 * 1024 * 1024 // 15 MB por imagen
const MAX_IMAGENES_CUSTOM = 21 // mismo límite que muestra "Mis imágenes"

// Última ruta que el usuario eligió en el explorador: es la única que se acepta copiar
let rutaImagenElegida = null

// Convierte un nombre en una ruta dentro de custom-images (o null si intenta salirse de ahí)
function rutaDentroDeCustom(nombre) {
    if (typeof nombre !== 'string') return null
    const ruta = path.join(rutaCustom, path.basename(nombre))
    return path.dirname(ruta) === rutaCustom ? ruta : null
}

// Abre el explorador de archivos
ipcMain.handle('seleccionar-imagen-custom', async () => {
    const resultado = await dialog.showOpenDialog({
        properties: ['openFile'],
        filters: [
            { name: 'Imágenes', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp'] }
        ]
    })
    if (resultado.canceled) return null
    rutaImagenElegida = resultado.filePaths[0]
    return rutaImagenElegida
})

// Copia la imagen elegida a la carpeta de datos
ipcMain.handle('guardar-imagen-custom', async (event, rutaOrigen) => {
    // Solo se copia lo que el usuario acaba de elegir en el explorador
    if (typeof rutaOrigen !== 'string' || rutaOrigen !== rutaImagenElegida) return null
    rutaImagenElegida = null
    return copiarImagenCustom(rutaOrigen)
})

// Copia una imagen arrastrada a "Mis imágenes" (la ruta la saca preload del archivo soltado)
ipcMain.handle('guardar-imagen-arrastrada', async (event, rutaOrigen) => {
    if (typeof rutaOrigen !== 'string' || !rutaOrigen) return null
    return copiarImagenCustom(rutaOrigen)
})

function copiarImagenCustom(rutaOrigen) {
    try {
        if (fs.readdirSync(rutaCustom).length >= MAX_IMAGENES_CUSTOM) return null

        const extension = path.extname(rutaOrigen).toLowerCase()
        if (!EXTENSIONES_IMAGEN.includes(extension)) return null

        const info = fs.statSync(rutaOrigen)
        if (!info.isFile() || info.size > MAX_BYTES_IMAGEN) return null

        const nombre = `custom-${Date.now()}${extension}`
        fs.copyFileSync(rutaOrigen, path.join(rutaCustom, nombre))
        return nombre
    } catch {
        return null
    }
}

// Devuelve la lista de imágenes guardadas
ipcMain.handle('obtener-imagenes-custom', () => {
    try {
        const archivos = fs.readdirSync(rutaCustom)
        return archivos.map(nombre => ({
            nombre,
            ruta: path.join(rutaCustom, nombre)
        }))
    } catch {
        return []
    }
})

// Elimina una imagen custom
ipcMain.handle('eliminar-imagen-custom', (event, nombre) => {
    try {
        const ruta = rutaDentroDeCustom(nombre)
        if (!ruta) return false
        fs.unlinkSync(ruta)
        return true
    } catch {
        return false
    }
})

// Carpeta donde se guardan las fuentes descargadas
const rutaFonts = path.join(app.getPath('userData'), 'custom-fonts')

// Crea la carpeta si no existe
if (!fs.existsSync(rutaFonts)) {
    fs.mkdirSync(rutaFonts, { recursive: true })
}

// Descarga fuentes de Google Fonts y las guarda localmente para modo offline
ipcMain.handle('descargar-fuente', async (event, nombreFuente) => {
    try {
        // Solo letras, números y espacios: evita nombres como "..\\..\\algo" que escriban fuera de la carpeta
        if (typeof nombreFuente !== 'string' || !/^[A-Za-z0-9 ]{1,40}$/.test(nombreFuente)) return null

        const nombreLimpio = nombreFuente.replace(/\s+/g, '')
        const archivoLocal = path.join(rutaFonts, `${nombreLimpio}.woff2`)

        // Si ya está descargada, no hace nada y devuelve la ruta
        if (fs.existsSync(archivoLocal)) {
            return archivoLocal
        }

        // Si es la fuente por defecto, no requiere descarga
        if (nombreFuente === 'Press Start 2P') {
            return null
        }

        console.log(`Iniciando descarga de la fuente: ${nombreFuente}`)
        const nombreFamilia = nombreFuente.replace(/\s+/g, '+')
        const urlCss = `https://fonts.googleapis.com/css2?family=${nombreFamilia}:wght@400`

        // Simulamos un agente de navegación moderno para recibir .woff2
        const resCss = await fetch(urlCss, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        })
        const cssTexto = await resCss.text()

        // Buscamos la URL del archivo .woff2 en el CSS devuelto
        const match = cssTexto.match(/src:\s*url\((https:\/\/fonts\.gstatic\.com\/s\/[^)]+\.woff2)\)/)
        if (!match) {
            throw new Error('No se pudo encontrar la URL de la fuente en el CSS de Google Fonts')
        }

        const urlFuente = match[1]
        console.log(`URL del archivo de fuente encontrada: ${urlFuente}`)

        // Descargamos el archivo de fuente binario
        const resFuente = await fetch(urlFuente)
        const arrayBuffer = await resFuente.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        // Escribimos el archivo en disco
        fs.writeFileSync(archivoLocal, buffer)
        console.log(`Fuente guardada con éxito en: ${archivoLocal}`)
        return archivoLocal
    } catch (error) {
        console.error(`Error descargando la fuente ${nombreFuente}:`, error)
        return null
    }
})

//* Cuando se cierran todas la ventanas, cierra la app
// darwin = MacOS, en Window y Linux se cierra directo.
app.on('window-all-closed', ()=>{
	if (process.platform !== 'darwin') {
		app.quit();
	}
})