//? PRELOAD.JS - Puente entre main.js y las vistas
const { contextBridge, ipcRenderer, webUtils } = require("electron")

//* Crea un objeto llamado 'api' accesible desde timer.js como window.api
contextBridge.exposeInMainWorld('api', {
	//Guarda la configuracion en el archivo JSON
	guardarConfig: (config) => ipcRenderer.send('guardar-config', config),
	//Pide la configuracion guardada y la devuelve
	cargarConfig: () => ipcRenderer.invoke('cargar-config'),
	//Devuelve true si la app corre con npm start (no instalada)
	esDesarrollo: () => ipcRenderer.invoke('es-desarrollo'),

	//Zona de funciona paara el blocker.js
	//Recibe los datos del descanso desde main.js
	recibirDatosDescanso: (callback) => ipcRenderer.on('datos-descanso', (event, datos)=> callback(datos)),
	//Cierra la ventana del blocker cuando termine el descanso
	cerrarBlocker: (opciones) => ipcRenderer.send('cerrar-blocker', opciones),

	// Abre la pantalla de bloqueo
    abrirBlocker: (datos) => ipcRenderer.send('abrir-blocker', datos),

	// Recibe la señal de que el descanso terminó y la pantalla de bloqueo se cerró
	alTerminarDescanso: (callback) => ipcRenderer.on('descanso-terminado', () => callback()),

	// Avisa a main.js que se completó toda la sesión (notificación + traer ventana al frente)
	sesionCompletada: () => ipcRenderer.send('sesion-completada'),
	// Encoge la ventana a mini (siempre encima) o la devuelve a su tamaño normal
	modoMini: (activar) => ipcRenderer.send('modo-mini', activar === true),

	// Busca GIFs desde el proceso principal
	buscarGiphy: (query, tipo) => ipcRenderer.invoke('buscar-giphy', { query, tipo }),

	// Abre el explorador de archivos para elegir imagen
	seleccionarImagenCustom: () => ipcRenderer.invoke('seleccionar-imagen-custom'),

	// Guarda una imagen arrastrada desde el explorador (para "Mis imágenes").
	// La ruta se saca aquí del archivo soltado, así la página no puede pedir copiar otra ruta
	guardarImagenArrastrada: (archivo) => ipcRenderer.invoke('guardar-imagen-arrastrada', webUtils.getPathForFile(archivo)),

	// Guarda una imagen custom copiándola a la carpeta de datos
	guardarImagenCustom: (rutaOrigen) => ipcRenderer.invoke('guardar-imagen-custom', rutaOrigen),

	// Obtiene la lista de imágenes custom guardadas
	obtenerImagenesCustom: () => ipcRenderer.invoke('obtener-imagenes-custom'),

	// Elimina una imagen custom
	eliminarImagenCustom: (nombre) => ipcRenderer.invoke('eliminar-imagen-custom', nombre),

	// Descarga una fuente de Google Fonts para uso offline
	descargarFuente: (nombreFuente) => ipcRenderer.invoke('descargar-fuente', nombreFuente),
})