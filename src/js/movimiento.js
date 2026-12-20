//? MOVIMIENTO.JS — cómo se mueve la imagen en la pantalla de descanso
//  Compartido por timer.js (vista previa) y blocker.js (pantalla real).
//
//  Regla: la dirección elegida (Derecha / Izquierda) es hacia donde MIRA la imagen.
//  Mientras avanza en esa dirección se ve tal cual; solo se voltea cuando
//  va en sentido contrario (al volver en "Ida y vuelta").

//* Crea el estado inicial del movimiento a partir de la configuración guardada
function crearMovimiento(config) {
	const direccionInicial = config.movimiento === 'ltr' ? 1 : -1
	return {
		direccionInicial,
		direccion: direccionInicial,
		posX: null,       // se calcula en el primer paso, cuando ya se conoce el ancho
		volteada: false
	}
}

//* Avanza un paso. anchoZona y anchoImg se miden en cada paso porque una
//  imagen de internet (GIF) puede tardar en cargar y cambiar de tamaño
function pasoMovimiento(estado, { anchoZona, anchoImg, px, tipo }) {
	// Primera vez: entra desde fuera de la pantalla por el lado del que viene
	if (estado.posX === null) {
		estado.posX = estado.direccionInicial > 0 ? -anchoImg : anchoZona
	}

	estado.posX += px * estado.direccion

	if (tipo === 'idaVuelta') {
		if (anchoImg >= anchoZona) {
			// La imagen no cabe para ir y volver: se queda pegada a la izquierda
			estado.posX = 0
		} else if (estado.posX + anchoImg >= anchoZona) {
			// Toca el borde derecho: vuelve hacia la izquierda
			estado.posX = anchoZona - anchoImg
			estado.direccion = -1
		} else if (estado.posX <= 0) {
			// Toca el borde izquierdo: vuelve hacia la derecha
			estado.posX = 0
			estado.direccion = 1
		}
	} else {
		// Atravesar: al salir por un lado reaparece por el otro
		if (estado.direccion > 0 && estado.posX > anchoZona) estado.posX = -anchoImg
		if (estado.direccion < 0 && estado.posX < -anchoImg) estado.posX = anchoZona
	}

	estado.volteada = estado.direccion !== estado.direccionInicial
	return estado
}

// Permite probar estas funciones con Node (en la app no existe "module")
if (typeof module !== 'undefined') module.exports = { crearMovimiento, pasoMovimiento }
