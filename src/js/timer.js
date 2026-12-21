//? 1. VARIABLES GLOBALES
//Configuracion del usuario (mismos valores por defecto que configPorDefecto en main.js
//y que los sliders de timer.html; al arrancar se reemplazan por lo guardado):
let concentracion = 25 // min de concentracion
let descanso = 5 // min de descanso corto
let ciclosTotales = 2 // cantidad de ciclos totales
let personaje = null // Hasta que el usuario elija.
let modoOscuro = false // Inicio del modo claro.
let tiempoOculto = false // true: el temporizador no muestra los números

//Estado del timer:
let cicloActual = 0        // ciclo en el que vamos
let enDescanso = false     // true si estamos en descanso
let corriendo = false      // true si el timer está activo
let intervalo = null       // guarda el setInterval del timer
let segundosRestantes = 0  // segundos que quedan en el ciclo actual
let segundosTotales = 0    // segundos totales del ciclo actual (para el reloj)

// -- Referencias a elementos del HTML --
// Settings
const sliderConcentracion = document.getElementById('sliderConcentracion')
const sliderDescanso = document.getElementById('sliderDescanso')
const sliderCiclos = document.getElementById('sliderCiclos')

const valConcentracion = document.getElementById('valConcentracion')
const valDescanso = document.getElementById('valDescanso')
const valCiclos = document.getElementById('valCiclos')

const totalSesion = document.getElementById('totalSesion')
const btnEmpezar = document.getElementById('btnEmpezar')

const btnOpciones = document.getElementById('btnOpciones');
const vistaConfig = document.getElementById('vistaConfig');
const btnVolverConfig = document.getElementById('btnVolverConfig');

// Timer
const vistaSettings = document.getElementById('vistaSettings')
const vistaTimer = document.getElementById('vistaTimer')
const vistaLogrado = document.getElementById('vistaLogrado')
const estadoActual = document.getElementById('estadoActual')
const ciclosRow = document.getElementById('ciclosRow')
const ringProgress = document.getElementById('ringProgress')
const btnIniciarPausar = document.getElementById('btnIniciarPausar')
const btnSettings = document.getElementById('btnSettings')

// Modo claro/oscuro
const btnModo = document.getElementById('btnModo')
const btnModo2 = document.getElementById('btnModo2')
const iconoModo = document.getElementById('iconoModo')
const iconoModo2 = document.getElementById('iconoModo2')

//? 2. CONFIGURACIÓN — sliders e inputs
// Sincroniza slider con input numerico y viceversa:
function sincronizarSlider(slider, input, actualizar) {
	// Cuando el usuario mueve el slider
	slider.addEventListener('input',()=>{
		//Actualiza el cuadro de texto para que coincida con el slider
		input.value = slider.value
		//Llama la funcion que actualiza la variable correcta
		actualizar(parseInt(slider.value));
		//Recalcula el tiempo total de la sesión inmediatamente
		calcularTotal()
	})

	//Cuando el usuario escribe - espera que termine de escribir:
	input.addEventListener('change', ()=>{
		//Verificar que el numero este dentro del rango permitido:
		//Convierte el texto ingresado a un numero entero
		let valor = parseInt(input.value)
		//Si no es numero valido usa el minimo
		if (isNaN(valor)) valor = parseInt(slider.min)
		//Ajusta al rango permitido
        if (valor < parseInt(slider.min)) valor = parseInt(slider.min)
        if (valor > parseInt(slider.max)) valor = parseInt(slider.max)

		//Sincroniza slider e input con el valor validado
		slider.value = valor;
		input.value = valor;

		//Llama la funcion que actualiza la variable correcta
		actualizar(valor)
		//Recalcula el total
		calcularTotal()
	})
}

// Cada slider recibe una función que actualiza su variable directamente
sincronizarSlider(sliderConcentracion, valConcentracion, (v) => { concentracion = v })
sincronizarSlider(sliderDescanso, valDescanso, (v) => { descanso = v })
sincronizarSlider(sliderCiclos, valCiclos, (v) => { ciclosTotales = v })

//* Botones rápidos (15, 25, 45...): mueven el deslizador como si lo arrastrara el usuario
const slidersPorCampo = { concentracion: sliderConcentracion, descanso: sliderDescanso }
document.querySelectorAll('.chips[data-campo]').forEach(grupo => {
	const slider = slidersPorCampo[grupo.dataset.campo]
	grupo.querySelectorAll('.chip').forEach(chip => {
		chip.addEventListener('click', () => {
			slider.value = chip.dataset.valor
			slider.dispatchEvent(new Event('input'))
		})
	})
})

//* Ciclos con − y +
function cambiarCiclos(delta) {
	const nuevo = Math.min(10, Math.max(1, ciclosTotales + delta))
	sliderCiclos.value = nuevo
	sliderCiclos.dispatchEvent(new Event('input'))
}
document.getElementById('btnMenosCiclo').addEventListener('click', () => cambiarCiclos(-1))
document.getElementById('btnMasCiclo').addEventListener('click', () => cambiarCiclos(1))

//? 3. TOTAL DE SESIÓN — cálculo en tiempo real
//* Convierte minutos a texto legible: 130 → "2 h 10 min"
function formatearMinutos(totalMinutos) {
	const horas = Math.floor(totalMinutos / 60)
	const minutos = totalMinutos % 60
	if (horas === 0) return `${minutos} min`
	return minutos === 0 ? `${horas} h` : `${horas} h ${minutos} min`
}

//* Calcula y muestra el total, la hora de fin y la barra de la sesión
function calcularTotal() {
	// Fórmula: ciclos X (concentración + descanso)
	const totalMinutos = ciclosTotales * (concentracion + descanso);
	totalSesion.textContent = formatearMinutos(totalMinutos)

	// Hora aproximada en la que terminaría si empieza ahora
	const fin = new Date(Date.now() + totalMinutos * 60000)
	document.getElementById('horaFin').textContent =
		fin.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })

	// Barra: un tramo de concentración y uno de descanso por ciclo, a escala
	const barra = document.getElementById('barraSesion')
	barra.innerHTML = ''
	for (let i = 0; i < ciclosTotales; i++) {
		const foco = document.createElement('div')
		foco.className = 'tramo tramoFoco'
		foco.style.flex = concentracion
		const pausa = document.createElement('div')
		pausa.className = 'tramo tramoDescanso'
		pausa.style.flex = descanso
		barra.append(foco, pausa)
	}

	// Marca el botón rápido que coincide con el valor actual
	document.querySelectorAll('.chips[data-campo="concentracion"] .chip').forEach(c =>
		c.classList.toggle('activo', parseInt(c.dataset.valor) === concentracion))
	document.querySelectorAll('.chips[data-campo="descanso"] .chip').forEach(c =>
		c.classList.toggle('activo', parseInt(c.dataset.valor) === descanso))
}

// La hora de fin avanza con el reloj aunque no se toque nada
setInterval(() => {
	if (!vistaSettings.classList.contains('oculto')) calcularTotal()
}, 30000)

//* Guarda TODA la configuración actual (tiempos, modo y diseño del descanso)
//Usar siempre esta función para que ningún guardado borre configBlocker
function guardarConfigActual() {
	window.api.guardarConfig({
		concentracion: concentracion,
		descanso: descanso,
		ciclosTotales: ciclosTotales,
		personaje: personaje,
		modoOscuro: modoOscuro,
		tiempoOculto: tiempoOculto,
		configBlocker: configBlocker
	})
}

//? 4. NAVEGACIÓN — cambio entre vistas
//* Controla que vista se muestra al usuario
btnEmpezar.addEventListener('click', ()=>{
	//Guarda la configuracion actual del usuario en el archivo JSON
	guardarConfigActual()

	arrancarSesion()
})

//* Prepara y arranca una sesión con la configuración actual
//Se usa al presionar EMPEZAR y al presionar VOLVER A EMPEZAR en la pantalla de logrado
function arrancarSesion() {
	//Reinicia el estado por si venimos de una sesión anterior
	cicloActual = 0
	enDescanso = false
	estadoActual.textContent = 'Concentración'

	//Esconde las vistas de settings y logrado
	vistaSettings.classList.add('oculto');
	vistaLogrado.classList.add('oculto');
	//Muestra la vista del timer
	vistaTimer.classList.remove('oculto');

	//Prepara el timer con el tiempo de concentracion configurado
	segundosRestantes = concentracion * 60
	segundosTotales = concentracion * 60

	//Actualiza el reloj circular al estado inicial
	actualizarReloj()

	//Arranca el timer automaticamente sin esperar que el usuario presiona INICIAR
	btnIniciarPausar.click()
}

//* Cuando el usuario presiona el boton de configuracion en el timer
btnSettings.addEventListener('click', ()=>{
	//Detiene el timer si estaba corriendo
	clearInterval(intervalo)
	corriendo = false
	intervalo = null

	//Resetea el etado del timer
	cicloActual = 0
	enDescanso = false

	//Esconde el timer y muestra el settings
	salirModoMini()
	vistaTimer.classList.add('oculto');
	vistaSettings.classList.remove('oculto');
	calcularTotal()
})

//? 5. MODO CLARO/OSCURO
function toggleModo() {
	//Cambia el valor de la variable
	modoOscuro = !modoOscuro;

	//Agrega o quita la clase dark del body
	document.body.classList.toggle('dark', modoOscuro);

	//Cambia el icono de luna a sol y viceversa en ambas vistas
	const iconoClase = modoOscuro ? 'fa-sun' : 'fa-moon';
	iconoModo.className = `fa-regular ${iconoClase}`;
	iconoModo2.className = `fa-regular ${iconoClase}`;


	//Guarda el modo actual inmediatamente
	guardarConfigActual()
}

//* Conecta el boton del modo en settings y en timer al mismo funcion
btnModo.addEventListener('click', toggleModo);
btnModo2.addEventListener('click', toggleModo);


//? 5.1 EDITOR DE LA PANTALLA DE DESCANSO
// Los controles cambian configBlocker al momento, así la vista previa se ve en vivo.
// configTemporal y personajeTemporal guardan lo anterior por si el usuario cancela.

const colorFondo = document.getElementById('colorFondo')
const sliderDifuminado = document.getElementById('sliderDifuminado')
const valDifuminado = document.getElementById('valDifuminado')
const btnAceptarConfig = document.getElementById('btnAceptarConfig')
const btnCancelarConfig = document.getElementById('btnCancelarConfig')
const togglePantallaCompleta = document.getElementById('togglePantallaCompleta')
const seccionPosicion = document.getElementById('seccionPosicion')
const movimientoOpciones = document.getElementById('movimientoOpciones')
const sliderVelocidad = document.getElementById('sliderVelocidad')
const valVelocidad = document.getElementById('valVelocidad')

// Pestañas principales y sus paneles
const tabConfigImagen = document.getElementById('tabConfigImagen')
const tabConfigFondo = document.getElementById('tabConfigFondo')
const tabConfigTexto = document.getElementById('tabConfigTexto')
const panelConfigImagen = document.getElementById('panelConfigImagen')
const panelConfigFondo = document.getElementById('panelConfigFondo')
const panelConfigTexto = document.getElementById('panelConfigTexto')

// Controles del texto del reloj
const colorTexto = document.getElementById('colorTexto')
const sliderSizeTexto = document.getElementById('sliderSizeTexto')
const valSizeTexto = document.getElementById('valSizeTexto')

function cambiarTabConfig(tabActivo, panelActivo) {
    [tabConfigImagen, tabConfigFondo, tabConfigTexto].forEach(t => t.classList.remove('active'))
    ;[panelConfigImagen, panelConfigFondo, panelConfigTexto].forEach(p => p.classList.add('oculto'))
    tabActivo.classList.add('active')
    panelActivo.classList.remove('oculto')
}

tabConfigImagen.addEventListener('click', () => cambiarTabConfig(tabConfigImagen, panelConfigImagen))
tabConfigFondo.addEventListener('click', () => cambiarTabConfig(tabConfigFondo, panelConfigFondo))
tabConfigTexto.addEventListener('click', () => cambiarTabConfig(tabConfigTexto, panelConfigTexto))

//* Configuración visual del blocker con valores por defecto
let configBlocker = {
    colorFondo: '#000000',
    difuminado: 0,
	tamanoImagen:'mediano',
    posicion: 'middle-center',
    pantallaCompleta: false,
    movimiento: 'ninguno',
    tipoMovimiento: 'atravesar',
    velocidad: 5,
    // Valores por defecto del texto
    textColor: '#5a3e28',
    textSize: 120,
    textPosition: 'middle-center',
    textFont: 'Press Start 2P',
    textFontPath: null,
    // Colores que el usuario añadió con "+" (máximo MAX_COLORES_PROPIOS cada uno)
    coloresFondo: [],
    coloresTexto: []
}

//* Copia temporal para cancelar cambios sin guardar
let configTemporal = {...configBlocker}
let personajeTemporal = null

//* Marca como elegido el botón de un grupo cuyo dataset coincide con el valor
function marcarElegido(selector, campo, valor, clase = 'selected') {
    document.querySelectorAll(selector).forEach(el => el.classList.toggle(clase, el.dataset[campo] === valor))
}

//* Marca la muestra de color que coincide con el color actual (o el "+" si es otro)
function marcarMuestra(grupo, color) {
    const muestras = document.querySelectorAll(`.muestras[data-destino="${grupo}"] .muestra`)
    let alguna = false
    muestras.forEach(m => {
        const igual = m.dataset.color && m.dataset.color === color.toLowerCase()
        m.classList.toggle('elegida', !!igual)
        if (igual) alguna = true
    })
    const otro = document.querySelector(`.muestras[data-destino="${grupo}"] .muestraOtro`)
    otro.classList.toggle('elegida', !alguna)
}

//* Pone en los controles los valores de configBlocker
function cargarControles() {
    const c = configBlocker
    colorFondo.value = c.colorFondo
    agregarColorPropio('colorFondo', c.colorFondo)
    renderizarColoresPropios('colorFondo')
    sliderDifuminado.value = c.difuminado
    valDifuminado.textContent = `${c.difuminado} %`
    marcarElegido('#segTamanoImagen .segmento', 'valor', c.tamanoImagen || 'mediano', 'active')
    marcarElegido('#posicionGrid .posicionZona', 'pos', c.posicion)
    togglePantallaCompleta.classList.toggle('active', !!c.pantallaCompleta)
    marcarElegido('.movimientoOpt', 'mov', c.movimiento, 'active')
    marcarElegido('.movimientoTipo', 'tipo', c.tipoMovimiento || 'atravesar', 'active')
    sliderVelocidad.value = c.velocidad || 5
    valVelocidad.textContent = c.velocidad || 5
    const seMueve = c.movimiento !== 'ninguno'
    movimientoOpciones.classList.toggle('oculto', !seMueve)
    seccionPosicion.classList.toggle('desactivado', seMueve)

    colorTexto.value = c.textColor || '#5a3e28'
    agregarColorPropio('colorTexto', colorTexto.value)
    renderizarColoresPropios('colorTexto')
    sliderSizeTexto.value = c.textSize || 120
    valSizeTexto.value = c.textSize || 120
    marcarElegido('#posicionTextoGrid .posicionZona', 'pos', c.textPosition || 'middle-center')
    marcarElegido('.fuenteOpt', 'fuente', c.textFont || 'Press Start 2P')
}

//* Lee los controles y los aplica a configBlocker; la vista previa se redibuja al momento
function aplicarControles() {
    const elegido = (selector, campo, porDefecto) => {
        const el = document.querySelector(selector)
        return el ? el.dataset[campo] : porDefecto
    }
    const fuente = elegido('.fuenteOpt.selected', 'fuente', 'Press Start 2P')
    configBlocker = {
        ...configBlocker,
        colorFondo: colorFondo.value,
        difuminado: parseInt(sliderDifuminado.value),
        tamanoImagen: elegido('#segTamanoImagen .segmento.active', 'valor', 'mediano'),
        posicion: elegido('#posicionGrid .posicionZona.selected', 'pos', 'middle-center'),
        pantallaCompleta: togglePantallaCompleta.classList.contains('active'),
        movimiento: elegido('.movimientoOpt.active', 'mov', 'ninguno'),
        tipoMovimiento: elegido('.movimientoTipo.active', 'tipo', 'atravesar'),
        velocidad: parseInt(sliderVelocidad.value),
        textColor: colorTexto.value,
        textSize: parseInt(sliderSizeTexto.value),
        textPosition: elegido('#posicionTextoGrid .posicionZona.selected', 'pos', 'middle-center'),
        // Si cambia la fuente, la ruta descargada ya no sirve: se pide de nuevo al guardar
        textFontPath: fuente === configBlocker.textFont ? configBlocker.textFontPath : null,
        textFont: fuente,
    }
    const seMueve = configBlocker.movimiento !== 'ninguno'
    movimientoOpciones.classList.toggle('oculto', !seMueve)
    seccionPosicion.classList.toggle('desactivado', seMueve)
    actualizarPreview()
}

//* Botones de un solo elegido dentro de un grupo (segmentos, posiciones, fuentes)
function grupoElegible(selector, clase) {
    document.querySelectorAll(selector).forEach(boton => {
        boton.addEventListener('click', () => {
            if (boton.disabled) return
            document.querySelectorAll(selector).forEach(b => b.classList.remove(clase))
            boton.classList.add(clase)
            aplicarControles()
        })
    })
}
grupoElegible('#segTamanoImagen .segmento', 'active')
grupoElegible('#posicionGrid .posicionZona', 'selected')
grupoElegible('#posicionTextoGrid .posicionZona', 'selected')
grupoElegible('.movimientoOpt', 'active')
grupoElegible('.movimientoTipo', 'active')
grupoElegible('.fuenteOpt', 'selected')

//* Colores propios: los que el usuario elige con "+" se guardan como muestras nuevas
const MAX_COLORES_PROPIOS = 5
const LISTA_COLORES = { colorFondo: 'coloresFondo', colorTexto: 'coloresTexto' }

function coloresPropios(grupo) {
    const lista = configBlocker[LISTA_COLORES[grupo]]
    return Array.isArray(lista) ? lista.filter(c => /^#[0-9a-f]{6}$/.test(c)) : []
}

//* Añade un color a la lista propia si no es una muestra fija, no está ya y hay sitio
function agregarColorPropio(grupo, valor) {
    const color = (valor || '').toLowerCase()
    if (!/^#[0-9a-f]{6}$/.test(color)) return
    const fija = document.querySelector(`.muestras[data-destino="${grupo}"] > .muestra[data-color="${color}"]`)
    const lista = coloresPropios(grupo)
    if (fija || lista.includes(color) || lista.length >= MAX_COLORES_PROPIOS) return
    configBlocker[LISTA_COLORES[grupo]] = [...lista, color]
}

//* Dibuja las muestras propias de un grupo (antes del "+") y marca la elegida
function renderizarColoresPropios(grupo) {
    const contenedor = document.querySelector(`.muestras[data-destino="${grupo}"]`)
    const otro = contenedor.querySelector('.muestraOtro')
    contenedor.querySelectorAll('.cajaColorPropio').forEach(c => c.remove())

    coloresPropios(grupo).forEach(color => {
        const caja = document.createElement('div')
        caja.className = 'cajaColorPropio'
        caja.innerHTML = `
            <button class="muestra" data-color="${color}" style="background:${color}" aria-label="${color.toUpperCase()}"></button>
            <button class="borrarColor" data-borrar="${color}" aria-label="Borrar color" title="Borrar color"><i class="fa-solid fa-xmark"></i></button>`
        contenedor.insertBefore(caja, otro)
    })

    const lleno = coloresPropios(grupo).length >= MAX_COLORES_PROPIOS
    otro.classList.toggle('lleno', lleno)
    otro.title = lleno
        ? `Tienes ${MAX_COLORES_PROPIOS} colores propios: borra uno para añadir otro`
        : 'Elegir otro color'
    marcarMuestra(grupo, document.getElementById(grupo).value)
}

//* Muestras de color: ponen el color en su input y lo aplican
document.querySelectorAll('.muestras').forEach(contenedor => {
    const grupo = contenedor.dataset.destino
    const input = document.getElementById(grupo)

    contenedor.addEventListener('click', (e) => {
        // Borrar un color propio
        const borrar = e.target.closest('.borrarColor')
        if (borrar) {
            const color = borrar.dataset.borrar
            configBlocker[LISTA_COLORES[grupo]] = coloresPropios(grupo).filter(c => c !== color)
            // Si era el color en uso, vuelve a la primera muestra fija
            if (input.value.toLowerCase() === color) {
                input.value = contenedor.querySelector('.muestra[data-color]').dataset.color
            }
            renderizarColoresPropios(grupo)
            aplicarControles()
            return
        }
        // Elegir una muestra
        const muestra = e.target.closest('.muestra[data-color]')
        if (muestra) {
            input.value = muestra.dataset.color
            marcarMuestra(grupo, input.value)
            aplicarControles()
        }
    })

    // Mientras mueve el selector de color se ve en vivo
    input.addEventListener('input', () => {
        marcarMuestra(grupo, input.value)
        aplicarControles()
    })

    // Al cerrar el selector, el color nuevo queda como muestra propia
    input.addEventListener('change', () => {
        agregarColorPropio(grupo, input.value)
        renderizarColoresPropios(grupo)
        aplicarControles()
    })
})

// Al llegar al límite el "+" no abre el selector
document.querySelectorAll('.muestraOtro').forEach(otro => {
    otro.addEventListener('click', (e) => {
        if (otro.classList.contains('lleno')) e.preventDefault()
    })
})

sliderDifuminado.addEventListener('input', () => {
    valDifuminado.textContent = `${sliderDifuminado.value} %`
    aplicarControles()
})

sliderVelocidad.addEventListener('input', () => {
    valVelocidad.textContent = sliderVelocidad.value
    aplicarControles()
})

//* Tamaño del texto: slider y caja numérica sincronizados
sincronizarSlider(sliderSizeTexto, valSizeTexto, () => aplicarControles())

document.getElementById('optPantallaCompleta').addEventListener('click', () => {
    if (seccionPosicion.classList.contains('desactivado')) return
    togglePantallaCompleta.classList.toggle('active')
    aplicarControles()
})

//* La vista previa (con la captura del escritorio) se usa en las dos pantallas:
//  mientras el editor está abierto vive en su columna izquierda
const ranuraPreviewEditor = document.getElementById('ranuraPreviewEditor')
const tarjetaPreview = document.getElementById('previewBlocker')
const resumenDescanso = document.getElementById('resumenDescanso')

function moverPreview(alEditor) {
    if (alEditor) ranuraPreviewEditor.appendChild(previewCanvas)
    else tarjetaPreview.insertBefore(previewCanvas, resumenDescanso)
    // Al mover un video en la página se pausa: lo reanuda
    const video = document.getElementById('previewEscritorio')
    if (video.srcObject) video.play().catch(() => {})
}

//* Abre el editor con los valores guardados
btnOpciones.addEventListener('click', ()=>{
	vistaSettings.classList.add('oculto')
	vistaConfig.classList.remove('oculto')

	// Copia de seguridad por si cancela
	configTemporal = {...configBlocker}
	personajeTemporal = personaje

	cargarControles()
	abrirPestanaDeImagenActual()
	cambiarTabConfig(tabConfigImagen, panelConfigImagen)

	moverPreview(true)
	actualizarPreview()
	activarPreviewEscritorio()
})

//* Cierra el editor y vuelve a la pantalla principal
function cerrarEditor() {
    vistaConfig.classList.add('oculto')
    vistaSettings.classList.remove('oculto')
    moverPreview(false)
    actualizarPreview()
}

//* Se asegura de que la fuente elegida esté descargada (para la pantalla de bloqueo)
async function prepararFuente() {
    const fuente = configBlocker.textFont
    if (!fuente || fuente === 'Press Start 2P' || configBlocker.textFontPath) return
    try {
        configBlocker.textFontPath = await window.api.descargarFuente(fuente)
    } catch (e) {
        console.error('Error al procesar la fuente:', e)
    }
}

//* GUARDAR — descarga la fuente si hace falta, guarda y vuelve
btnAceptarConfig.addEventListener('click', async () => {
    btnAceptarConfig.disabled = true
    btnAceptarConfig.textContent = 'Guardando...'
    await prepararFuente()
    btnAceptarConfig.disabled = false
    btnAceptarConfig.textContent = 'Guardar cambios'

    guardarConfigActual()
    cerrarEditor()
})

//* CANCELAR y VOLVER — descartan los cambios
function descartarCambiosConfig() {
    configBlocker = { ...configTemporal }
    personaje = personajeTemporal
    cerrarEditor()
}

btnCancelarConfig.addEventListener('click', descartarCambiosConfig)
btnVolverConfig.addEventListener('click', descartarCambiosConfig)

//* PROBAR 10 SEGUNDOS — muestra la pantalla de descanso con lo que se ve en la vista previa.
//  No guarda nada: el editor sigue abierto al terminar (o al pulsar ESC)
const btnProbarDescanso = document.getElementById('btnProbarDescanso')
btnProbarDescanso.addEventListener('click', async () => {
    if (enDescanso || corriendo) return
    btnProbarDescanso.disabled = true
    await prepararFuente()
    window.api.abrirBlocker({
        personaje: personaje,
        segundos: 10,
        configBlocker: configBlocker,
    })
    // Evita abrir varias pruebas seguidas
    setTimeout(() => { btnProbarDescanso.disabled = false }, 2000)
})

//? 5.2 PREVIEW — vista previa del blocker en tiempo real

const previewCanvas = document.getElementById('previewCanvas')
const previewImg = document.getElementById('previewImg')

// Intervalo de animación del preview
let animPreview = null

// Nombres cortos para las 9 posiciones
const NOMBRES_POSICION = {
    'top-left': 'arriba izquierda', 'top-center': 'arriba', 'top-right': 'arriba derecha',
    'middle-left': 'izquierda', 'middle-center': 'centro', 'middle-right': 'derecha',
    'bottom-left': 'abajo izquierda', 'bottom-center': 'abajo', 'bottom-right': 'abajo derecha',
}

// Actualiza el preview con los valores actuales de configBlocker
function actualizarPreview() {
    // Actualiza el tiempo de descanso real configurado
    const tiempoPreview = document.getElementById('previewTiempo')
	if (tiempoPreview) {
		const minutos = String(descanso).padStart(2, '0')
		tiempoPreview.textContent = `${minutos}:00`
	}

    // Aplica color y difuminado
    const hex = configBlocker.colorFondo.replace('#', '')
    const r = parseInt(hex.substring(0, 2), 16)
    const g = parseInt(hex.substring(2, 4), 16)
    const b = parseInt(hex.substring(4, 6), 16)
    const opacidad = configBlocker.difuminado / 100
    previewCanvas.style.background = 'transparent'

    // Aplica el color como overlay encima del video
    let overlay = document.getElementById('previewOverlay')
    if (!overlay) {
        overlay = document.createElement('div')
        overlay.id = 'previewOverlay'
        overlay.style.cssText = `
            position: absolute; top: 0; left: 0;
            width: 100%; height: 100%;
            z-index: 1; pointer-events: none;
        `
        previewCanvas.appendChild(overlay)
    }
    overlay.style.background = `rgba(${r}, ${g}, ${b}, ${opacidad})`

    // Aplica tamaño de imagen: misma proporción del ancho que en la pantalla real
    // (blocker.js usa 50vw / 35vw / 20vw)
    const proporciones = { grande: 0.5, mediano: 0.35, pequeno: 0.2 }
    const proporcion = proporciones[configBlocker.tamanoImagen] || 0.35
    const tamanoPx = Math.round(previewCanvas.offsetWidth * proporcion) + 'px'
    previewImg.style.maxWidth = tamanoPx
    previewImg.style.maxHeight = tamanoPx

    // Con movimiento, la transición CSS frena la animación y hace girar la imagen al voltearse
    previewImg.style.transition = configBlocker.movimiento !== 'ninguno' ? 'none' : ''

    // Aplica posición de imagen (mapa compartido en posiciones.js)
    aplicarPosicion(previewImg, POSICIONES_IMAGEN, configBlocker.posicion, 'middle-center')

    // Aplica imagen del personaje seleccionado
    if (!personaje) {
        // Sin selección — muestra el gato por defecto
        previewImg.src = '../assets/images/animales/gato.png'
    } else if (esGif(personaje) || esPropia(personaje)) {
        // URL de Giphy o ruta absoluta de una imagen propia
        previewImg.src = personaje
    } else {
        // Es un nombre/ruta relativa de assets (ej: 'animales/gato.png')
        previewImg.src = `../assets/images/${personaje}`
    }

    // Aplica estilos del texto al previewTiempo
    if (tiempoPreview) {
        tiempoPreview.style.color = configBlocker.textColor || '#ffffff'
        // Escala el tamaño real al alto de la vista previa
        const ratio = (previewCanvas.offsetHeight || 180) / window.screen.height
        const fuente = configBlocker.textFont || 'Press Start 2P'
        const tamanoReal = tamanoTextoReal(configBlocker.textSize || 120, fuente)
        const tamanoEscalado = Math.max(5, Math.round(tamanoReal * ratio))
        tiempoPreview.style.fontSize = `${tamanoEscalado}px`
        tiempoPreview.style.fontFamily = `'${fuente}', monospace`

        // Posición del texto (mapa compartido en posiciones.js)
        aplicarPosicion(tiempoPreview, POSICIONES_TEXTO, configBlocker.textPosition, 'top-center')
    }

    // Resúmenes en texto: bajo la vista previa principal y en el editor
    if (resumenDescanso) resumenDescanso.textContent = describirDescanso()
    actualizarResumenEditor()

    // Limpia animación anterior si existía
    if (animPreview) {
        clearInterval(animPreview)
        animPreview = null
    }

    // Animación de movimiento en el preview
    if (configBlocker.movimiento !== 'ninguno') {
        // Posición estática desactivada — la animación controla left
        previewImg.style.top = '50%'
        previewImg.style.right = 'auto'
        previewImg.style.bottom = 'auto'
        previewImg.style.transform = 'translateY(-50%)'

        // Misma lógica que la pantalla real (movimiento.js)
        const estado = crearMovimiento(configBlocker)

        animPreview = setInterval(() => {
            const canvasAncho = previewCanvas.offsetWidth
            // Velocidad a escala: la vista previa es una pantalla en miniatura
            const px = (configBlocker.velocidad || 5) * 2 * (canvasAncho / window.screen.width)

            pasoMovimiento(estado, {
                anchoZona: canvasAncho,
                anchoImg: previewImg.offsetWidth, // se mide siempre: el GIF puede cargar tarde
                px,
                tipo: configBlocker.tipoMovimiento
            })

            previewImg.style.left = estado.posX + 'px'
            previewImg.style.transform = estado.volteada
                ? 'translateY(-50%) scaleX(-1)'
                : 'translateY(-50%)'
        }, 16)
    }
}

//* Tipos de imagen elegida
function esGif(p) { return !!p && p.startsWith('http') }
function esPropia(p) { return !!p && (p.includes(':\\') || p.includes('AppData')) }

//* Nombre de la imagen elegida: "Gato", "GIF de GIPHY" o el nombre del archivo propio
function nombreImagen() {
    if (esGif(personaje)) return 'GIF de GIPHY'
    if (esPropia(personaje)) return personaje.split(/[\\/]/).pop()
    const todas = Object.values(imagenesPorCategoria).flat()
    const encontrada = todas.find(img => img.archivo === (personaje || 'animales/gato.png'))
    return encontrada ? encontrada.nombre : 'Gato'
}

//* Describe en pocas palabras el diseño del descanso actual
function describirDescanso() {
    let nombre = nombreImagen()
    if (esPropia(personaje)) nombre = 'Imagen propia'
    const movimientos = { ninguno: 'quieta', ltr: 'camina a la derecha', rtl: 'camina a la izquierda' }
    const movimiento = movimientos[configBlocker.movimiento] || 'quieta'
    return `${nombre} · fondo ${configBlocker.difuminado} % · ${movimiento}`
}

//* Ficha de la izquierda del editor: Imagen, Fondo, Texto y Movimiento
function actualizarResumenEditor() {
    const c = configBlocker
    const origen = esGif(personaje) ? '' : esPropia(personaje) ? ' · propia' : ' · galería'
    const tamanos = { pequeno: 'pequeño', mediano: 'mediano', grande: 'grande' }
    document.getElementById('resumenImagen').textContent =
        `${nombreImagen()}${origen} · ${tamanos[c.tamanoImagen] || 'mediano'}`

    const muestra = document.querySelector(`.muestras[data-destino="colorFondo"] .muestra[data-color="${c.colorFondo.toLowerCase()}"]`)
    const color = muestra ? muestra.getAttribute('aria-label') : c.colorFondo.toUpperCase()
    document.getElementById('resumenFondo').textContent = `${color} · ${c.difuminado} %`

    document.getElementById('resumenTexto').textContent =
        `${c.textFont || 'Press Start 2P'} · ${c.textSize || 120} px · ${NOMBRES_POSICION[c.textPosition] || 'centro'}`

    let movimiento
    if (c.movimiento === 'ninguno') {
        movimiento = `Quieta · ${c.pantallaCompleta ? 'pantalla completa' : (NOMBRES_POSICION[c.posicion] || 'centro')}`
    } else {
        const lado = c.movimiento === 'ltr' ? 'Derecha' : 'Izquierda'
        const tipo = c.tipoMovimiento === 'idaVuelta' ? 'ida y vuelta' : 'atravesar'
        movimiento = `${lado} · ${tipo} · ${c.velocidad || 5}`
    }
    document.getElementById('resumenMovimiento').textContent = movimiento
}

//Captura de pantalla que alimenta la vista previa (una sola a la vez)
let streamEscritorio = null
let iniciandoPreview = false

async function activarPreviewEscritorio() {
    // Si ya hay una captura activa o se está iniciando, no abre otra
    if (iniciandoPreview || (streamEscritorio && streamEscritorio.active)) return
    iniciandoPreview = true

    try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: false
        })

        streamEscritorio = stream
        const video = document.getElementById('previewEscritorio')
        video.srcObject = stream
        video.play()

    } catch(err) {
        console.error('ERROR en activarPreviewEscritorio:', err)
    } finally {
        iniciandoPreview = false
    }
}

// Libera la captura de pantalla al cerrar la ventana
window.addEventListener('beforeunload', () => {
    if (streamEscritorio) streamEscritorio.getTracks().forEach(pista => pista.stop())
})

// Debounce para no disparar animación en cada píxel del slider
let debouncePreview = null
function actualizarPreviewDebounced() {
    // Actualiza el tiempo inmediatamente (sin lag)
    const tiempoPreview = document.getElementById('previewTiempo')
    if (tiempoPreview) {
        const minutos = String(descanso).padStart(2, '0')
        tiempoPreview.textContent = `${minutos}:00`
    }
    // La animación espera a que el usuario suelte el slider
    clearTimeout(debouncePreview)
    debouncePreview = setTimeout(actualizarPreview, 150)
}

// Preview en vivo desde Settings — cuando cambia el descanso
sliderDescanso.addEventListener('input', actualizarPreviewDebounced)

//? 6. IMAGEN — galería, GIF y stickers, mis imágenes
const tabImagenes = document.getElementById('tabImagenes')
const tabGif = document.getElementById('tabGif')
const tabCustom = document.getElementById('tabCustom')

const panelImagenes = document.getElementById('panelImagenes')
const panelGif = document.getElementById('panelGif')
const panelCustom = document.getElementById('panelCustom')

const imagenesGrid = document.getElementById('imagenesGrid')

//* Imágenes por categoría — aquí defines las que tienes
const imagenesPorCategoria = {
    animales: [
		{ nombre: 'Gato',     archivo: 'animales/gato.png' },
        { nombre: 'Perro',    archivo: 'animales/perro.png' },
        { nombre: 'Capibara', archivo: 'animales/capibara.png' },
        { nombre: 'Conejo',   archivo: 'animales/conejo.png' },
        { nombre: 'Pato',   archivo: 'animales/pato.png' },
        { nombre: 'Castor',   archivo: 'animales/castor.png' },
	],
    anime: [
        { nombre: 'Goku',   archivo: 'anime/goku.webp' },
        { nombre: 'Luffy',   archivo: 'anime/luffy.webp' },
        { nombre: 'Naruto',   archivo: 'anime/naruto.webp' },
        { nombre: 'Itadori',   archivo: 'anime/itadori.webp' },
        { nombre: 'Izuku',   archivo: 'anime/izuku.png' },
        { nombre: 'Ichigo',   archivo: 'anime/ichigo.webp' },
    ],
    futbol: [
        { nombre: 'Messi',   archivo: 'futbol/messi.png' },
        { nombre: 'Cristiano',   archivo: 'futbol/cristiano.png' },
        { nombre: 'NeymarJr',   archivo: 'futbol/neymarJr.png' },
        { nombre: 'Maradona',   archivo: 'futbol/maradona.png' },
        { nombre: 'Pele',   archivo: 'futbol/pele.webp' },
        { nombre: 'Johan',   archivo: 'futbol/johan.webp' },
    ],
}

//* Cambia entre Galería, GIF y stickers, Mis imágenes
function cambiarTab(tabActivo, panelActivo) {
    ;[tabImagenes, tabGif, tabCustom].forEach(t => t.classList.remove('active'))
    ;[panelImagenes, panelGif, panelCustom].forEach(p => p.classList.add('oculto'))
    tabActivo.classList.add('active')
    panelActivo.classList.remove('oculto')
}

tabImagenes.addEventListener('click', () => cambiarTab(tabImagenes, panelImagenes))
tabGif.addEventListener('click', () => {
    cambiarTab(tabGif, panelGif)
    inputBuscarGif.focus()
})
tabCustom.addEventListener('click', () => {
    cambiarTab(tabCustom, panelCustom)
    cargarImagenesCustom()
})

//* Al abrir el editor muestra la pestaña de la imagen que ya está elegida
function abrirPestanaDeImagenActual() {
    if (esGif(personaje)) {
        cambiarTab(tabGif, panelGif)
    } else if (esPropia(personaje)) {
        cambiarTab(tabCustom, panelCustom)
        cargarImagenesCustom()
    } else {
        cambiarTab(tabImagenes, panelImagenes)
    }
    // La galería abre en la categoría de la imagen elegida
    const actual = personaje || 'animales/gato.png'
    const categoria = Object.keys(imagenesPorCategoria)
        .find(cat => imagenesPorCategoria[cat].some(img => img.archivo === actual)) || 'animales'
    mostrarCategoria(categoria)
}

//* Muestra las imágenes de una categoría
function mostrarCategoria(categoria) {
    marcarElegido('.categoriaChip', 'categoria', categoria, 'activo')
    imagenesGrid.innerHTML = ''

    ;(imagenesPorCategoria[categoria] || []).forEach(img => {
        const boton = document.createElement('button')
        boton.classList.add('imagenOpt')
        boton.dataset.personaje = img.archivo
        boton.innerHTML = `
            <img src="../assets/images/${img.archivo}" alt="">
            <span>${img.nombre}</span>
            <i class="marcaElegida fa-solid fa-check"></i>
        `
        if ((personaje || 'animales/gato.png') === img.archivo) boton.classList.add('selected')

        boton.addEventListener('click', () => {
            imagenesGrid.querySelectorAll('.imagenOpt').forEach(o => o.classList.remove('selected'))
            boton.classList.add('selected')
            personaje = img.archivo
            actualizarPreview()
        })
        imagenesGrid.appendChild(boton)
    })
}

document.querySelectorAll('.categoriaChip').forEach(chip => {
    chip.addEventListener('click', () => mostrarCategoria(chip.dataset.categoria))
})

//? 6.1 MIS IMÁGENES — imágenes del usuario
const MAX_CUSTOM = 21
const zonaSubir = document.getElementById('zonaSubir')

async function cargarImagenesCustom() {
    const imagenes = await window.api.obtenerImagenesCustom()
    renderizarCustomGrid(imagenes)
}

//* Guarda una imagen nueva y la deja elegida.
//  guardar: función que copia la imagen y devuelve su nombre (o null si no se pudo)
async function agregarImagenCustom(guardar) {
    const actuales = await window.api.obtenerImagenesCustom()
    if (actuales.length >= MAX_CUSTOM) return
    const nombre = await guardar()
    if (!nombre) {
        avisoCustom('No se pudo agregar. Usa una imagen PNG, JPG, GIF o WEBP de hasta 15 MB.')
        return
    }
    avisoCustom('')
    const imagenes = await window.api.obtenerImagenesCustom()
    const nueva = imagenes.find(img => img.nombre === nombre)
    if (nueva) {
        personaje = nueva.ruta
        actualizarPreview()
    }
    renderizarCustomGrid(imagenes)
}

//* Mensaje bajo la zona de subir (vacío lo esconde)
function avisoCustom(texto) {
    let aviso = document.getElementById('avisoCustom')
    if (!aviso) {
        aviso = document.createElement('p')
        aviso.id = 'avisoCustom'
        aviso.className = 'avisoCustom'
        zonaSubir.after(aviso)
    }
    aviso.textContent = texto
    aviso.classList.toggle('oculto', !texto)
}

zonaSubir.addEventListener('click', async () => {
    const ruta = await window.api.seleccionarImagenCustom()
    if (ruta) agregarImagenCustom(() => window.api.guardarImagenCustom(ruta))
})

// Si se suelta un archivo fuera de la zona, la ventana no debe abrirlo
document.addEventListener('dragover', (e) => e.preventDefault())
document.addEventListener('drop', (e) => e.preventDefault())

// Arrastrar y soltar una imagen desde el explorador de archivos
zonaSubir.addEventListener('dragover', (e) => {
    e.preventDefault()
    zonaSubir.classList.add('arrastrando')
})
zonaSubir.addEventListener('dragleave', () => zonaSubir.classList.remove('arrastrando'))
zonaSubir.addEventListener('drop', (e) => {
    e.preventDefault()
    zonaSubir.classList.remove('arrastrando')
    const archivo = e.dataTransfer.files[0]
    if (archivo && !zonaSubir.disabled) agregarImagenCustom(() => window.api.guardarImagenArrastrada(archivo))
})

function renderizarCustomGrid(imagenes) {
    const customGrid = document.getElementById('customGrid')
    customGrid.innerHTML = ''
    document.getElementById('contadorCustom').textContent = `${imagenes.length} de ${MAX_CUSTOM}`

    // Al llegar al límite no deja subir más
    const lleno = imagenes.length >= MAX_CUSTOM
    zonaSubir.disabled = lleno
    zonaSubir.querySelector('strong').textContent = lleno
        ? `Llegaste al límite de ${MAX_CUSTOM} imágenes`
        : 'Arrastra una imagen o haz clic para elegirla'

    if (imagenes.length === 0) {
        customGrid.innerHTML = `<p class="vacioCustom">Aún no subiste imágenes.</p>`
        return
    }

    imagenes.forEach(img => {
        const div = document.createElement('div')
        div.classList.add('customItem')
        if (personaje === img.ruta) div.classList.add('selected')

        div.innerHTML = `
            <img src="${img.ruta}" alt="${img.nombre}">
            <i class="marcaElegida fa-solid fa-check"></i>
            <button class="customEliminar" aria-label="Eliminar ${img.nombre}"><i class="fa-solid fa-xmark"></i></button>
        `

        div.addEventListener('click', (e) => {
            if (e.target.closest('.customEliminar')) return
            customGrid.querySelectorAll('.customItem').forEach(i => i.classList.remove('selected'))
            div.classList.add('selected')
            personaje = img.ruta
            actualizarPreview()
        })

        // Pide confirmación antes de borrar, para no perderla por accidente
        div.querySelector('.customEliminar').addEventListener('click', async () => {
            if (!confirm(`¿Eliminar "${img.nombre}"? No se puede deshacer.`)) return
            await window.api.eliminarImagenCustom(img.nombre)
            if (personaje === img.ruta) {
                personaje = null
                actualizarPreview()
            }
            cargarImagenesCustom()
        })

        customGrid.appendChild(div)
    })
}

//? 6.2 GIF Y STICKERS — búsqueda con la API de Giphy
const inputBuscarGif = document.getElementById('inputBuscarGif');
const gifGrid = document.getElementById('gifGrid');
const btnTabGif = document.getElementById('btnTabGif');
const btnTabSticker = document.getElementById('btnTabSticker');

//* Tipo de busqueda activo - gifs o stickers
let tipoGif = 'gifs';

function cambiarTipoGif(tipo) {
	tipoGif = tipo
	btnTabGif.classList.toggle('active', tipo === 'gifs')
	btnTabSticker.classList.toggle('active', tipo === 'stickers')
	// Si hay texto en el buscador relanza la búsqueda
	if (inputBuscarGif.value.trim()) buscarGif(inputBuscarGif.value.trim())
}
btnTabGif.addEventListener('click', () => cambiarTipoGif('gifs'))
btnTabSticker.addEventListener('click', () => cambiarTipoGif('stickers'))

//* Ideas: rellenan el buscador y buscan al momento
document.querySelectorAll('.ideaGif').forEach(idea => {
	idea.addEventListener('click', () => {
		inputBuscarGif.value = idea.textContent
		clearTimeout(timerBusqueda)
		buscarGif(idea.textContent)
	})
})

//* Busca cuando el usuario deja de escribir - espera 600ms
let timerBusqueda = null;
inputBuscarGif.addEventListener('input', ()=>{
	clearTimeout(timerBusqueda);
	const query = inputBuscarGif.value.trim();

	if(!query){
		mostrarAvisoGif('fa-magnifying-glass', 'Escribe algo o elige una idea')
		return;
	}

	//Espera 600ms antes de buscar para no llamar la API en cada letra
	timerBusqueda = setTimeout(()=> buscarGif(query), 600);
})

function mostrarAvisoGif(icono, texto) {
	gifGrid.innerHTML = `
		<div class="gifPlaceholder">
			<i class="fa-solid ${icono}"></i>
			<span>${texto}</span>
		</div>
	`
}

//* Funcion principal de busqueda
async function buscarGif(query){
	mostrarAvisoGif('fa-spinner fa-spin', 'Buscando...')

	try{
		// La búsqueda se hace desde main.js para evitar bloqueos de seguridad
		const datos = await window.api.buscarGiphy(query, tipoGif)

		if(!datos || !datos.data || datos.data.length === 0){
			mostrarAvisoGif('fa-face-sad-tear', 'Sin resultados')
			return;
		}

		gifGrid.innerHTML = '';
		datos.data.forEach(gif =>{
			const boton = document.createElement('button')
			boton.classList.add('gifItem')
			boton.setAttribute('aria-label', gif.title || 'GIF')
			if (personaje === gif.images.original.url) boton.classList.add('selected')

			const img = document.createElement('img');
			//Usa la version pequeña para cargar mas rapido
			img.src = gif.images.fixed_height_small.url;
			img.alt = '';
			boton.appendChild(img)
			boton.insertAdjacentHTML('beforeend', '<i class="marcaElegida fa-solid fa-check"></i>')

			boton.addEventListener('click', ()=>{
				gifGrid.querySelectorAll('.gifItem').forEach(g => g.classList.remove('selected'));
				boton.classList.add('selected');
				// Guarda la URL del gif como personaje
				personaje = gif.images.original.url;
				actualizarPreview()
			});

			gifGrid.appendChild(boton);
		})

	}catch(error){
		mostrarAvisoGif('fa-wifi', 'Error de conexión')
	}
}

//? 7. TIMER — lógica principal
//*Controla el inicio, pausa y detención del timer
//Guarda el momento exacto en que empezo el timer
let tiempoInicio = null;

// Inicia o reanuda el timer
btnIniciarPausar.addEventListener('click', ()=>{
	// Durante el descanso el temporizador lo maneja la pantalla de bloqueo
	if (enDescanso) return

	if (!corriendo) {
        // Estaba pausado — calcula el nuevo inicio
        // restando los segundos que ya habian pasado
        corriendo = true
        tiempoInicio = Date.now() - ((segundosTotales - segundosRestantes) * 1000)

        intervalo = setInterval(() => {
            // Calcula cuántos segundos han pasado usando el reloj real del sistema
            const transcurrido = Math.floor((Date.now() - tiempoInicio) / 1000)
            // Resta del total para obtener los segundos restantes
            segundosRestantes = segundosTotales - transcurrido

            // Actualiza el reloj visual
            actualizarReloj()

            // Si llegó a cero termina el ciclo
            if (segundosRestantes <= 0) terminarCiclo()
        }, 1000)

        // Cambia el botón a PAUSA
        actualizarBotonPausa()

    } else {
        // Estaba corriendo — pausa y guarda los segundos restantes actuales
        clearInterval(intervalo)
        corriendo = false
        intervalo = null
        tiempoInicio = null

        // Cambia el botón a INICIAR
        actualizarBotonPausa()
    }
});

//* Funcion que se ejecuta cuando termina un ciclo
function terminarCiclo() {
    clearInterval(intervalo)
    corriendo = false
    intervalo = null

    if (!enDescanso) {
        // Termina concentración
        cicloActual++

        // Si era el último ciclo no hay descanso: se muestra la pantalla de logrado
        if (cicloActual >= ciclosTotales) {
            mostrarLogrado()
            return
        }

        // Si quedan ciclos, prepara el descanso
        iniciarDescanso()

    } else {
        // Termina descanso: vuelve a concentración
        terminarDescanso()
        return
    }

    actualizarReloj()
}

//* Pone el timer en descanso y abre la pantalla de bloqueo con el tiempo configurado
function iniciarDescanso() {
    enDescanso = true
    estadoActual.textContent = 'Descanso'
    segundosRestantes = descanso * 60
    segundosTotales = descanso * 60

    // Al cerrarse la pantalla de bloqueo llega 'descanso-terminado'
    window.api.abrirBlocker({
        personaje: personaje,
        segundos: descanso * 60,
        configBlocker: configBlocker,
    })
}

//* Se ejecuta cuando la pantalla de bloqueo se cierra (terminó el descanso o se pulsó ESC)
function terminarDescanso() {
    if (!enDescanso) return

    enDescanso = false

    // Descanso de prueba (SKIP): vuelve directo al inicio, sin felicitación ni notificación
    if (descansoDePrueba) {
        descansoDePrueba = false
        cicloActual = 0
        estadoActual.textContent = 'Concentración'
        salirModoMini()
        vistaTimer.classList.add('oculto')
        vistaLogrado.classList.add('oculto')
        vistaSettings.classList.remove('oculto')
        return
    }

    estadoActual.textContent = 'Concentración'
    segundosRestantes = concentracion * 60
    segundosTotales = concentracion * 60
    actualizarReloj()

    // Sigue con el siguiente ciclo sin esperar que el usuario presione INICIAR
    btnIniciarPausar.click()
}

window.api.alTerminarDescanso(terminarDescanso)

// BOTÓN DE PRUEBA — muestra solo la pantalla de descanso con el tiempo configurado
// Al terminar o con ESC vuelve al inicio. No cuenta ciclos, no felicita ni notifica.
// Solo aparece con npm start; en la app instalada queda oculto
let descansoDePrueba = false
const btnSkip = document.getElementById('btnSkip')
window.api.esDesarrollo().then((esDev) => {
    if (esDev) btnSkip.style.display = ''
})
btnSkip.addEventListener('click', () => {
    // Durante un descanso no hace nada
    if (enDescanso) return

    descansoDePrueba = true
    iniciarDescanso()
})

//? 8. RELOJ, CICLOS Y PROGRESO
const tiempoRestante = document.getElementById('tiempoRestante')
const subtituloReloj = document.getElementById('subtituloReloj')
const relojOculto = document.getElementById('relojOculto')
const proximoDescanso = document.getElementById('proximoDescanso')
const btnOcultarTiempo = document.getElementById('btnOcultarTiempo')
const btnSaltarDescanso = document.getElementById('btnSaltarDescanso')

// Mini ventana
const vistaMini = document.getElementById('vistaMini')
const miniEstado = document.getElementById('miniEstado')
const miniTiempo = document.getElementById('miniTiempo')
const miniOculto = document.getElementById('miniOculto')
const miniProgreso = document.getElementById('miniProgreso')
const miniPausar = document.getElementById('miniPausar')
const miniOcultar = document.getElementById('miniOcultar')
let enModoMini = false

// Circunferencia del anillo: 2 × π × 166 (radio del círculo en timer.html)
const CIRCUNFERENCIA_ANILLO = 2 * Math.PI * 166

//* Segundos a "mm:ss"
function formatearReloj(segundos) {
	const s = Math.max(0, segundos)
	return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

//* Hora del reloj dentro de X segundos: "10:35"
function horaDentroDe(segundos) {
	return new Date(Date.now() + segundos * 1000)
		.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
}

//* Número del ciclo que se está viviendo (1, 2, 3...)
function cicloEnCurso() {
	return Math.min(cicloActual + 1, ciclosTotales)
}

//* Lista de ciclos: hechos, en curso y pendientes con su hora aproximada de inicio
function renderCiclos() {
	ciclosRow.innerHTML = ''
	for (let i = 0; i < ciclosTotales; i++) {
		const li = document.createElement('li')
		const marca = document.createElement('span')
		const nombre = document.createElement('span')
		const estado = document.createElement('span')
		nombre.className = 'cicloNombre'
		nombre.textContent = `Ciclo ${i + 1}`

		if (i < cicloActual) {
			li.className = 'cicloHecho'
			marca.className = 'cicloMarca'
			marca.innerHTML = '<i class="fa-solid fa-check"></i>'
			estado.textContent = 'Hecho'
		} else if (i === cicloActual) {
			li.className = 'cicloActual'
			marca.className = 'cicloMarca'
			estado.textContent = enDescanso ? 'Descanso' : 'En curso'
		} else {
			li.className = 'cicloPendiente'
			marca.className = 'cicloMarca'
			// Lo que falta del tramo actual + descansos y ciclos intermedios
			const intermedios = i - cicloActual - 1
			const segundosHasta = Math.max(0, segundosRestantes)
				+ (enDescanso ? 0 : descanso * 60)
				+ intermedios * (concentracion + descanso) * 60
			estado.textContent = horaDentroDe(segundosHasta)
		}
		li.append(marca, nombre, estado)
		ciclosRow.appendChild(li)
	}
}

//*Actualiza el reloj, el texto, la mini ventana y el progreso
function actualizarReloj() {
	const progreso = segundosTotales ? 1 - (segundosRestantes / segundosTotales) : 0

	// A mayor progreso, menor offset: así el círculo se llena
	ringProgress.style.strokeDasharray = CIRCUNFERENCIA_ANILLO
	ringProgress.style.strokeDashoffset = CIRCUNFERENCIA_ANILLO - (progreso * CIRCUNFERENCIA_ANILLO)

	const tiempo = formatearReloj(segundosRestantes)
	const minutosTramo = Math.round(segundosTotales / 60)
	const ciclo = `ciclo ${cicloEnCurso()} de ${ciclosTotales}`

	tiempoRestante.textContent = tiempo
	subtituloReloj.textContent = tiempoOculto
		? `Tiempo oculto · ${ciclo}`
		: `de ${minutosTramo} min · ${ciclo}`

	// Mini ventana
	miniTiempo.textContent = tiempo
	miniEstado.textContent = `${enDescanso ? 'Descanso' : 'Concentración'} · ${ciclo}`
	miniProgreso.style.width = `${Math.round(progreso * 100)}%`

	// Próximo descanso o fin de la sesión
	if (enDescanso) {
		proximoDescanso.innerHTML = 'Estás en tu <strong>descanso</strong>'
	} else if (cicloEnCurso() >= ciclosTotales) {
		proximoDescanso.innerHTML = `Último ciclo: terminas a las <strong>${horaDentroDe(segundosRestantes)}</strong>`
	} else {
		proximoDescanso.innerHTML = `Próximo descanso: <strong>${descanso} min a las ${horaDentroDe(segundosRestantes)}</strong>`
	}

	renderCiclos()
}

//* Texto e icono de Pausar / Reanudar en la ventana completa y en la mini
function actualizarBotonPausa() {
	if (corriendo) {
		btnIniciarPausar.innerHTML = '<i class="fa-solid fa-pause"></i> Pausar'
		miniPausar.innerHTML = '<i class="fa-solid fa-pause"></i>'
		miniPausar.title = 'Pausar'
	} else {
		btnIniciarPausar.innerHTML = '<i class="fa-solid fa-play"></i> Reanudar'
		miniPausar.innerHTML = '<i class="fa-solid fa-play"></i>'
		miniPausar.title = 'Reanudar'
	}
	miniPausar.setAttribute('aria-label', miniPausar.title)
}

//* Ocultar tiempo: el reloj sigue corriendo pero no muestra los números
function aplicarTiempoOculto() {
	tiempoRestante.classList.toggle('oculto', tiempoOculto)
	relojOculto.classList.toggle('oculto', !tiempoOculto)
	miniTiempo.classList.toggle('oculto', tiempoOculto)
	miniOculto.classList.toggle('oculto', !tiempoOculto)

	const icono = tiempoOculto ? 'fa-eye-slash' : 'fa-eye'
	const texto = tiempoOculto ? 'Mostrar tiempo' : 'Ocultar tiempo'
	btnOcultarTiempo.innerHTML = `<i class="fa-regular ${icono}"></i> <span>${texto}</span>`
	miniOcultar.innerHTML = `<i class="fa-regular ${icono}"></i>`
	miniOcultar.title = texto
	miniOcultar.setAttribute('aria-label', texto)
}

function alternarTiempoOculto() {
	tiempoOculto = !tiempoOculto
	aplicarTiempoOculto()
	actualizarReloj()
	guardarConfigActual()
}

btnOcultarTiempo.addEventListener('click', alternarTiempoOculto)
miniOcultar.addEventListener('click', alternarTiempoOculto)

//* Saltar al descanso: termina la concentración actual antes de tiempo
btnSaltarDescanso.addEventListener('click', () => {
	if (enDescanso) return
	terminarCiclo()
})

//* Mini ventana: la app se encoge y queda siempre encima
function entrarModoMini() {
	enModoMini = true
	vistaTimer.classList.add('oculto')
	vistaMini.classList.remove('oculto')
	window.api.modoMini(true)
}

function salirModoMini() {
	if (!enModoMini) return
	enModoMini = false
	vistaMini.classList.add('oculto')
	vistaTimer.classList.remove('oculto')
	window.api.modoMini(false)
}

document.getElementById('btnMini').addEventListener('click', entrarModoMini)
document.getElementById('btnSalirMini').addEventListener('click', salirModoMini)
miniPausar.addEventListener('click', () => btnIniciarPausar.click())
document.getElementById('miniSaltar').addEventListener('click', () => btnSaltarDescanso.click())
document.getElementById('miniTerminar').addEventListener('click', () => btnSettings.click())

//*Muestra la pantalla de logrado al completar todos lo ciclos
function mostrarLogrado() {
	// Resumen de lo que se logró
	const minutosTotales = ciclosTotales * concentracion
	const horas = Math.floor(minutosTotales / 60)
	const minutos = minutosTotales % 60
	let tiempo = ''
	if (horas > 0) tiempo += horas + 'h '
	if (minutos > 0 || horas === 0) tiempo += minutos + 'min'
	const textoCiclos = ciclosTotales === 1 ? '1 ciclo' : `${ciclosTotales} ciclos`
	document.getElementById('resumenLogrado').textContent =
		`Te concentraste ${tiempo.trim()} en ${textoCiclos}`

	salirModoMini()
	vistaTimer.classList.add('oculto')
	vistaLogrado.classList.remove('oculto')

	// Notificación del sistema y ventana al frente
	window.api.sesionCompletada()
	cicloActual = 0
}

//* Botones de la pantalla de logrado
document.getElementById('btnVolverEmpezar').addEventListener('click', arrancarSesion)
document.getElementById('btnIrInicio').addEventListener('click', () => {
	vistaLogrado.classList.add('oculto')
	vistaSettings.classList.remove('oculto')
})

//? 9. INICIALIZACIÓN — arranque de la app
//* Carga la configuracion guardada al abrir la app
async function inicializar() {
	//Pide la config guardada a main.js a traves del preload
	const config = await window.api.cargarConfig()

	//Aplica los valores guardados a las variables globales
	concentracion = config.concentracion
	descanso = config.descanso
	ciclosTotales = config.ciclosTotales
	//Configs antiguas guardaron solo 'gato' (sin carpeta ni extensión): lo corrige
	personaje = config.personaje === 'gato' ? 'animales/gato.png' : config.personaje
	modoOscuro = config.modoOscuro || false 
	tiempoOculto = config.tiempoOculto || false
	aplicarTiempoOculto()

	// Carga los valores de configBlocker si existen
	if (config.configBlocker) {
		configBlocker = { ...configBlocker, ...config.configBlocker }
	} 

	//Aplica el modo guardado al arrancar
	document.body.classList.toggle('dark', modoOscuro)
	const iconoClase = modoOscuro ? 'fa-sun' : 'fa-moon'
	iconoModo.className = `fa-regular ${iconoClase}`
	iconoModo2.className = `fa-regular ${iconoClase}`


	//Actualiza los sliders con los valores guardados
	sliderConcentracion.value = concentracion
	sliderDescanso.value = descanso
	sliderCiclos.value = ciclosTotales

	//Actualiza los inputs numericos con los valores guardados
	valConcentracion.value = concentracion
	valDescanso.value = descanso
	valCiclos.value = ciclosTotales

	//Calcula el total con los valores cargados
	calcularTotal()

	//Muestra en la vista previa el último diseño guardado del descanso
	await cargarFuenteGuardada()
	actualizarPreview()

	activarPreviewEscritorio()
}

//* Carga la fuente personalizada guardada para que la vista previa la muestre
async function cargarFuenteGuardada() {
	const { textFont, textFontPath } = configBlocker
	if (!textFont || textFont === 'Press Start 2P' || !textFontPath) return

	try {
		const rutaFuente = textFontPath.replace(/\\/g, '/')
		const fuente = new FontFace(textFont, `url("file:///${rutaFuente}")`)
		document.fonts.add(await fuente.load())
	} catch (err) {
		console.error('No se pudo cargar la fuente guardada:', err)
	}
}

//* Arranca la inicializacion
inicializar();