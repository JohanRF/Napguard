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
document.querySelectorAll('.chips').forEach(grupo => {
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

	document.getElementById('iconoModoConfig').className = `fa-regular ${iconoClase}`;

	//Guarda el modo actual inmediatamente
	guardarConfigActual()
}

//* Conecta el boton del modo en settings y en timer al mismo funcion
btnModo.addEventListener('click', toggleModo);
btnModo2.addEventListener('click', toggleModo);

document.getElementById('btnModoConfig').addEventListener('click', toggleModo);

//? 5.1 CONFIG VISUAL — Fondo y Texto

const colorFondo = document.getElementById('colorFondo')
const sliderDifuminado = document.getElementById('sliderDifuminado')
const valDifuminado = document.getElementById('valDifuminado')
const btnAceptarConfig = document.getElementById('btnAceptarConfig')
const btnCancelarConfig = document.getElementById('btnCancelarConfig')
const togglePantallaCompleta = document.getElementById('togglePantallaCompleta')

// Referencias a los tabs de Configuración
const tabConfigImagen = document.getElementById('tabConfigImagen')
const tabConfigFondo = document.getElementById('tabConfigFondo')
const tabConfigTexto = document.getElementById('tabConfigTexto')

// Referencias a los paneles de Configuración
const panelConfigImagen = document.getElementById('panelConfigImagen')
const panelConfigFondo = document.getElementById('panelConfigFondo')
const panelConfigTexto = document.getElementById('panelConfigTexto')

// Referencias a los nuevos controles del Tab TEXTO
const colorTexto = document.getElementById('colorTexto')
const sliderSizeTexto = document.getElementById('sliderSizeTexto')
const valSizeTexto = document.getElementById('valSizeTexto')
const selectFuenteTexto = document.getElementById('selectFuenteTexto')

// Función para alternar tabs de configuración
function cambiarTabConfig(tabActivo, panelActivo) {
    [tabConfigImagen, tabConfigFondo, tabConfigTexto].forEach(t => {
        t.classList.remove('active');
    });
    [panelConfigImagen, panelConfigFondo, panelConfigTexto].forEach(p => {
        p.classList.add('oculto');
    });
    tabActivo.classList.add('active');
    panelActivo.classList.remove('oculto');
}

// Eventos para cambiar tabs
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
    textFontPath: null
}

//* Copia temporal para cancelar cambios sin guardar
let configTemporal = {...configBlocker}
let personajeTemporal = null

//* Al abrir Config carga los valores actuales en los controles
btnOpciones.addEventListener('click', ()=>{
	vistaSettings.classList.add('oculto');
	vistaConfig.classList.remove('oculto');

	// La imagen elegida también se puede cancelar
	personajeTemporal = personaje

	// Al abrir, siempre mostramos la pestaña de Imagen por defecto
	cambiarTabConfig(tabConfigImagen, panelConfigImagen);

	// Aplica valores guardados a los controles visuales del FONDO
	colorFondo.value = configBlocker.colorFondo
	sliderDifuminado.value = configBlocker.difuminado
	valDifuminado.textContent = `${configBlocker.difuminado}%`

    // ... todo tu código existente de carga de valores ...
	configTemporal = {...configBlocker};

    // 👇 Solo agrega estas dos líneas al final
	actualizarPreview()
	activarPreviewEscritorio()

	// Marca posicion activa del fondo
	document.querySelectorAll('#posicionGrid .posicionZona').forEach(z =>{
		z.classList.toggle('selected', z.dataset.pos === configBlocker.posicion);
	})

	// Marca movimiento activo
	document.querySelectorAll('.movimientoOpt').forEach(m =>{
		m.classList.toggle('selected', m.dataset.mov === configBlocker.movimiento);
	})

	// Toggle pantalla completa
	togglePantallaCompleta.classList.toggle('active', configBlocker.pantallaCompleta);

	// Muestra mini opciones de mov solo si el movimiento no es 'ninguno
	if (configBlocker.movimiento !== 'ninguno') {
		movimientoOpciones.classList.remove('oculto');
		document.getElementById('seccionPosicion').classList.add('desactivado')
	}else{
		movimientoOpciones.classList.add('oculto');
		document.getElementById('seccionPosicion').classList.remove('desactivado')
	}

	document.querySelectorAll('.movimientoTipo').forEach(t =>{
		t.classList.toggle('selected', t.dataset.tipo === configBlocker.tipoMovimiento);
	})

	sliderVelocidad.value = configBlocker.velocidad || 5;
	valVelocidad.textContent = configBlocker.velocidad || 5;
	
	// Aplica valores guardados a los controles del TEXTO
	colorTexto.value = configBlocker.textColor || '#5a3e28'
	sliderSizeTexto.value = configBlocker.textSize || 120
	valSizeTexto.value = configBlocker.textSize || 120

	// Marca posicion activa de texto
	document.querySelectorAll('#posicionTextoGrid .posicionZonaTexto').forEach(z =>{
		z.classList.toggle('selected', z.dataset.pos === (configBlocker.textPosition || 'middle-center'));
	})

	// Carga la fuente seleccionada
	selectFuenteTexto.value = configBlocker.textFont || 'Press Start 2P'

	//Guarda copia por si cancela
	configTemporal = {...configBlocker};
})

//* Actualiza el porcentaje de difuminado en tiempo real
sliderDifuminado.addEventListener('input', () => {
    valDifuminado.textContent = `${sliderDifuminado.value}%`
})

//* Sincroniza el slider y caja de texto de tamaño de fuente
sincronizarSlider(sliderSizeTexto, valSizeTexto, () => {})

//* Selección de posición del fondo
document.querySelectorAll('#posicionGrid .posicionZona').forEach(zona => {
    zona.addEventListener('click', () => {
        document.querySelectorAll('#posicionGrid .posicionZona').forEach(z => z.classList.remove('selected'))
        zona.classList.add('selected')
    })
})

//* Selección de posición del texto
document.querySelectorAll('#posicionTextoGrid .posicionZonaTexto').forEach(zona => {
    zona.addEventListener('click', () => {
        document.querySelectorAll('#posicionTextoGrid .posicionZonaTexto').forEach(z => z.classList.remove('selected'))
        zona.classList.add('selected')
    })
})

//* Toggle pantalla completa
togglePantallaCompleta.addEventListener('click', () => {
    togglePantallaCompleta.classList.toggle('active')
})

//* Referencia a las mini opciones de movimiento
const movimientoOpciones = document.getElementById('movimientoOpciones');
const sliderVelocidad = document.getElementById('sliderVelocidad');
const valVelocidad = document.getElementById('valVelocidad'); 

// Seleccion de movimiento -- muestra u oculta mini opciones:
document.querySelectorAll('.movimientoOpt').forEach(opt => {
    opt.addEventListener('click', () => {
        document.querySelectorAll('.movimientoOpt').forEach(o => o.classList.remove('selected'))
        opt.classList.add('selected')

        const seccionPosicion = document.getElementById('seccionPosicion')

		//Si elige Ninguno oculta las mini opciones y reactiva posición
		if (opt.dataset.mov === 'ninguno') {
			movimientoOpciones.classList.add('oculto')
            seccionPosicion.classList.remove('desactivado')
		} else {
            // Muestra mini opciones y desactiva posición
			movimientoOpciones.classList.remove('oculto')
            seccionPosicion.classList.add('desactivado')
		}
    })
})

//Selecciona de tipo -- Atravesar o Ida y vuelta
document.querySelectorAll('.movimientoTipo').forEach(tipo =>{
	tipo.addEventListener('click', ()=>{
		document.querySelectorAll('.movimientoTipo').forEach(t => t.classList.remove('selected'));
		tipo.classList.add('selected');
	})
})

//Actualiza el valor de velocidad en tiempo real
sliderVelocidad.addEventListener('input', ()=>{
	valVelocidad.textContent = sliderVelocidad.value;
})

//* ACEPTAR — guarda los cambios y vuelve a settings
btnAceptarConfig.addEventListener('click', async () => {
    const posSeleccionada = document.querySelector('#posicionGrid .posicionZona.selected')
    const posTextoSeleccionada = document.querySelector('#posicionTextoGrid .posicionZonaTexto.selected')
    const movSeleccionado = document.querySelector('.movimientoOpt.selected')

	const tipoSeleccionado = document.querySelector('.movimientoTipo.selected')
	const movActivo = movSeleccionado ? movSeleccionado.dataset.mov : 'ninguno'

    // Fuente seleccionada
    const fuenteElegida = selectFuenteTexto.value
    let fontPathLocal = null

    // Desactivamos temporalmente el botón de aceptar para evitar doble clic mientras se descarga la fuente
    btnAceptarConfig.disabled = true
    btnAceptarConfig.textContent = 'DESCARGANDO FUENTE...'

    try {
        if (fuenteElegida !== 'Press Start 2P') {
            fontPathLocal = await window.api.descargarFuente(fuenteElegida)
        }
    } catch (e) {
        console.error('Error al procesar la fuente:', e)
    }

    btnAceptarConfig.disabled = false
    btnAceptarConfig.textContent = 'ACEPTAR'

    // Guarda todos los valores actuales
    configBlocker = {
        colorFondo: colorFondo.value,
        difuminado: parseInt(sliderDifuminado.value),
		tamanoImagen: document.getElementById('selectSizeImagen').value,
        posicion: posSeleccionada ? posSeleccionada.dataset.pos : 'middle-center',
        pantallaCompleta: togglePantallaCompleta.classList.contains('active'),
        movimiento: movActivo,
		tipoMovimiento: tipoSeleccionado ? tipoSeleccionado.dataset.tipo : 'atravesar',
		velocidad: parseInt(sliderVelocidad.value),
        // Nuevos campos de texto
        textColor: colorTexto.value,
        textSize: parseInt(sliderSizeTexto.value),
        textPosition: posTextoSeleccionada ? posTextoSeleccionada.dataset.pos : 'middle-center',
        textFont: fuenteElegida,
        textFontPath: fontPathLocal
    }

    // Persistimos en disco para que no se pierdan las configuraciones
    guardarConfigActual()

    vistaConfig.classList.add('oculto')
    vistaSettings.classList.remove('oculto')
    actualizarPreview()
})

//* CANCELAR y VOLVER — descartan cambios
function descartarCambiosConfig() {
    configBlocker = { ...configTemporal }
    personaje = personajeTemporal
    vistaConfig.classList.add('oculto')
    vistaSettings.classList.remove('oculto')
    actualizarPreview()
}

btnCancelarConfig.addEventListener('click', descartarCambiosConfig)
btnVolverConfig.addEventListener('click', descartarCambiosConfig)

//? 5.2 PREVIEW — vista previa del blocker en tiempo real

const previewCanvas = document.getElementById('previewCanvas')
const previewImg = document.getElementById('previewImg')

// Intervalo de animación del preview
let animPreview = null

// Actualiza el preview con los valores actuales de los controles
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
    } else if (personaje.startsWith('http')) {
        // Es una URL de Giphy
        previewImg.src = personaje
    } else if (personaje.includes(':\\') || personaje.includes('AppData')) {
        // Es una ruta absoluta local de Custom
        previewImg.src = personaje
    } else {
        // Es un nombre/ruta relativa de assets (ej: 'animales/gato.png')
        previewImg.src = `../assets/images/${personaje}`
    }

    // Aplica estilos del texto al previewTiempo
    if (tiempoPreview) {
        tiempoPreview.style.color = configBlocker.textColor || '#ffffff'
        const ratio = 180 / window.screen.height
        const tamanoEscalado = Math.max(8, Math.round((configBlocker.textSize || 120) * ratio))
        tiempoPreview.style.fontSize = `${tamanoEscalado}px`
        tiempoPreview.style.fontFamily = configBlocker.textFont
            ? `'${configBlocker.textFont}', monospace`
            : "'Press Start 2P', monospace"

        // Posición del texto (mapa compartido en posiciones.js)
        aplicarPosicion(tiempoPreview, POSICIONES_TEXTO, configBlocker.textPosition, 'top-center')
    }

    // Resumen en texto bajo la vista previa: "Gato · fondo 75 % · quieta"
    const resumen = document.getElementById('resumenDescanso')
    if (resumen) resumen.textContent = describirDescanso()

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

//* Describe en pocas palabras el diseño del descanso actual
function describirDescanso() {
    let nombre = 'Gato'
    if (personaje && personaje.startsWith('http')) {
        nombre = 'GIF de Giphy'
    } else if (personaje && (personaje.includes(':\\') || personaje.includes('AppData'))) {
        nombre = 'Imagen propia'
    } else if (personaje) {
        const todas = Object.values(imagenesPorCategoria).flat()
        const encontrada = todas.find(img => img.archivo === personaje)
        if (encontrada) nombre = encontrada.nombre
    }
    const movimientos = { ninguno: 'quieta', ltr: 'camina a la derecha', rtl: 'camina a la izquierda' }
    const movimiento = movimientos[configBlocker.movimiento] || 'quieta'
    return `${nombre} · fondo ${configBlocker.difuminado} % · ${movimiento}`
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

// Preview en vivo desde Config — cuando cambia cualquier opción
colorFondo.addEventListener('input', actualizarPreview)
sliderDifuminado.addEventListener('input', actualizarPreview)
document.getElementById('selectSizeImagen').addEventListener('change', actualizarPreview)

//? 6. DISEÑO DE DESCANSO - navegacion entre casillas
//* Referencias a los tabs
const tabImagenes = document.getElementById('tabImagenes')
const tabGif = document.getElementById('tabGif')
const tabCustom = document.getElementById('tabCustom')

//* Referencias a los paneles
const panelImagenes = document.getElementById('panelImagenes')
const panelGif = document.getElementById('panelGif')
const panelCustom = document.getElementById('panelCustom')

//* Referencias a las vistas de imágenes
const vistaCategorias = document.getElementById('vistaCategorias')
const vistaImagenesCat = document.getElementById('vistaImagenesCat')
const imagenesGrid = document.getElementById('imagenesGrid')
const tituloCategoriaActual = document.getElementById('tituloCategoriaActual')
const btnVolverCategorias = document.getElementById('btnVolverCategorias')

const btnAgregarCustom = document.getElementById('btnAgregarCustom');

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
    Paisaje: [
        
    ]
}

//* Función para cambiar de tab
function cambiarTab(tabActivo, panelActivo) {
    // Quita active de todos los tabs
    ;[tabImagenes, tabGif, tabCustom].forEach(t => t.classList.remove('active'))
    // Oculta todos los paneles
    ;[panelImagenes, panelGif, panelCustom].forEach(p => p.classList.add('oculto'))
    // Activa el tab y panel seleccionado
    tabActivo.classList.add('active')
    panelActivo.classList.remove('oculto')
}

//* Eventos de los tabs
tabImagenes.addEventListener('click', () => cambiarTab(tabImagenes, panelImagenes))
tabGif.addEventListener('click', () => cambiarTab(tabGif, panelGif))
tabCustom.addEventListener('click', () => cambiarTab(tabCustom, panelCustom))

//* Función para mostrar imágenes de una categoría
function mostrarCategoria(categoria) {
    const imagenes = imagenesPorCategoria[categoria] || []


    // Limpia el grid
    imagenesGrid.innerHTML = ''

    // Si no hay imágenes muestra mensaje
    if (imagenes.length === 0) {
        imagenesGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 1rem; font-size: 7px; color: var(--textoSecundario); font-family: 'Press Start 2P', monospace;">
                Próximamente
            </div>`
        return
    }

    // Genera las imágenes
    imagenes.forEach(img => {
        const div = document.createElement('div')
        div.classList.add('imagenOpt')
        div.dataset.personaje = img.archivo
        div.innerHTML = `
            <img src="../assets/images/${img.archivo}" alt="${img.nombre}">
            <span>${img.nombre}</span>
        `
        // Marca como seleccionada si es la activa
        if (personaje === img.archivo) {
            div.classList.add('selected')
        }
        // Al hacer clic selecciona el personaje
        div.addEventListener('click', () => {
            imagenesGrid.querySelectorAll('.imagenOpt').forEach(o => o.classList.remove('selected'))
            div.classList.add('selected')
            personaje = div.dataset.personaje
            actualizarPreview()
        })
        imagenesGrid.appendChild(div)
    })
}

//* Eventos de las categorías
document.querySelectorAll('.categoriaOpt').forEach(cat => {
    cat.addEventListener('click', () => {
        const categoria = cat.dataset.categoria
        tituloCategoriaActual.textContent = cat.querySelector('span').textContent
        // Oculta categorías y muestra imágenes
        vistaCategorias.classList.add('oculto')
        vistaImagenesCat.classList.remove('oculto')
        // Carga las imágenes de esa categoría
        mostrarCategoria(categoria)
    })
})

//* Volver a la lista de categorías
btnVolverCategorias.addEventListener('click', () => {
    vistaImagenesCat.classList.add('oculto')
    vistaCategorias.classList.remove('oculto')
})

//? 6.1 CUSTOM — imágenes del usuario
// Máximo de imágenes permitidas
const MAX_CUSTOM = 21

// Carga y muestra las imágenes custom guardadas
async function cargarImagenesCustom() {
    const imagenes = await window.api.obtenerImagenesCustom()
    renderizarCustomGrid(imagenes)
}

// Renderiza el grid de custom
function renderizarCustomGrid(imagenes) {
    const customGrid = document.getElementById('customGrid')
    customGrid.innerHTML = ''

    // Botón +Agregar — solo si no llegó al límite
    if (imagenes.length < MAX_CUSTOM) {
        const btnAgregar = document.createElement('div')
        btnAgregar.classList.add('customItem', 'customAgregar')
        btnAgregar.innerHTML = `<i class="fa-solid fa-plus"></i><span>Agregar</span>`
        btnAgregar.addEventListener('click', async () => {
            // Abre el explorador de archivos
            const rutaOrigen = await window.api.seleccionarImagenCustom()
            if (!rutaOrigen) return
            // Guarda la imagen
            const nombre = await window.api.guardarImagenCustom(rutaOrigen)
            if (!nombre) return
            // Recarga el grid
            cargarImagenesCustom()
        })
        customGrid.appendChild(btnAgregar)
    }

    // Muestra cada imagen guardada
    imagenes.forEach(img => {
        const div = document.createElement('div')
        div.classList.add('customItem')

        // Marca como seleccionada si es la activa
        if (personaje === img.ruta) div.classList.add('selected')

        div.innerHTML = `
            <img src="${img.ruta}" alt="${img.nombre}">
            <button class="customEliminar" title="Eliminar">×</button>
        `

        // Selecciona la imagen al hacer clic
        div.addEventListener('click', (e) => {
            // Si hizo clic en la X no selecciona
            if (e.target.classList.contains('customEliminar')) return
            customGrid.querySelectorAll('.customItem').forEach(i => i.classList.remove('selected'))
            div.classList.add('selected')
            personaje = img.ruta
            actualizarPreview()
        })

        // Elimina la imagen al hacer clic en la X
        div.querySelector('.customEliminar').addEventListener('click', async () => {
            await window.api.eliminarImagenCustom(img.nombre)
            // Si era la seleccionada limpia el personaje
            if (personaje === img.ruta) personaje = null
            cargarImagenesCustom()
        })

        customGrid.appendChild(div)
    })
}

// Carga las imágenes al cambiar al tab Custom
tabCustom.addEventListener('click', () => {
    cargarImagenesCustom()
})


//? 6.2 GIF/STICKERS - Busqueda con API de Giphy
//* Referencias
const inputBuscarGif = document.getElementById('inputBuscarGif');
const gifGrid = document.getElementById('gifGrid');
const btnTabGif = document.getElementById('btnTabGif');
const btnTabSticker = document.getElementById('btnTabSticker');

//* Tipo de busqueda activo - gifs o stickers
let tipoGif = 'gifs';

//* Cambia entre GIF y Sticker
btnTabGif.addEventListener('click', ()=>{
	tipoGif = 'gifs';
	//Quita active del sticker y lo pone en gif
	btnTabSticker.classList.remove('active');
	btnTabGif.classList.add('active');

	//Si hay texto en el buscador relanza la busqueda
	if(inputBuscarGif.value.trim()) buscarGif(inputBuscarGif.value.trim());
})

btnTabSticker.addEventListener('click', ()=>{
	tipoGif = 'stickers';
	// Quita active del gif y lo pone en sticker
	btnTabGif.classList.remove('active');
	btnTabSticker.classList.add('active');
	// Si hay texto en el buscador relanza la búsqueda
    if (inputBuscarGif.value.trim()) buscarGif(inputBuscarGif.value.trim());
})

//* Busca cuando el usuario deja de escribir - espera 600ms
let timerBusqueda = null;
inputBuscarGif.addEventListener('input', ()=>{
	//Cancela la busqueda anterior si el usuario sigue escribiendo
	clearTimeout(timerBusqueda);
	const query = inputBuscarGif.value.trim();

	if(!query){
		//Si borra todo muestra el placeholder
		gifGrid.innerHTML = `
			<div class="gifPlaceholder">
				<i class="fa-solid fa-magnifying-glass"></i>
				<span>Buscar</span>
			</div>
		`;
		return;
	}

	//Espera 600ms antes de buscar para no llamar la API en cada letra
	timerBusqueda = setTimeout(()=> buscarGif(query), 600);
})

//* Funcion principal de busqueda
async function buscarGif(query){
	//Muestra loading mientras carga
	gifGrid.innerHTML =`
		<div class="gifPlaceholder">
			<i class="fa-solid fa-spinner fa-spin"></i>
			<span>Buscando...</span>	
		</div>
	`;

	try{
		// La búsqueda se hace desde main.js para evitar bloqueos de seguridad
		const datos = await window.api.buscarGiphy(query, tipoGif)

		//Si no hay resultados
		if(datos.data.length === 0){
			gifGrid.innerHTML = `
				<div class="gifPlaceholder">
					<i class="fa-solid fa-face-sad-tear"></i>
					<span>Sin resultados</span>
				</div>
			`;

			return;
		}

		//Limpia el grid y muestra los resultados
		gifGrid.innerHTML = '';
		datos.data.forEach(gif =>{
			const img = document.createElement('img');
			img.classList.add('gifItem');
			//Usa la version pequeña para cargar mas rapido
			img.src = gif.images.fixed_height_small.url;
			img.alt = gif.title;

			//Al hacer clic seleciona este gif
			img.addEventListener('click', ()=>{
				gifGrid.querySelectorAll('.gifItem').forEach(g => g.classList.remove('selected'));
				img.classList.add('selected');
				// Guarda la URL del gif como personaje
				personaje = gif.images.original.url;
				actualizarPreview()
			});

			gifGrid.appendChild(img);
		})

	}catch(error){
		//Si hay un error de red;
		gifGrid.innerHTML = `
			<div class="gifPlaceholder">
				<i class="fa-solid fa-wifi"></i>
				<span>Error de conexión</span>
			</div>
		`;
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

	document.getElementById('iconoModoConfig').className = `fa-regular ${iconoClase}`;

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