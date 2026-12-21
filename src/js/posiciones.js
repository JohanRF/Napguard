//? POSICIONES.JS — las 9 zonas de la pantalla de descanso
//  Compartido por timer.js (vista previa) y blocker.js (pantalla real),
//  para que ambos coloquen la imagen y el texto exactamente igual.

//* Zonas para la imagen (pegada a los bordes)
const POSICIONES_IMAGEN = {
	'top-left':      { top: '0',    left: '0',    right: 'auto', bottom: 'auto', transform: 'none' },
	'top-center':    { top: '0',    left: '50%',  right: 'auto', bottom: 'auto', transform: 'translateX(-50%)' },
	'top-right':     { top: '0',    left: 'auto', right: '0',    bottom: 'auto', transform: 'none' },
	'middle-left':   { top: '50%',  left: '0',    right: 'auto', bottom: 'auto', transform: 'translateY(-50%)' },
	'middle-center': { top: '50%',  left: '50%',  right: 'auto', bottom: 'auto', transform: 'translate(-50%, -50%)' },
	'middle-right':  { top: '50%',  left: 'auto', right: '0',    bottom: 'auto', transform: 'translateY(-50%)' },
	'bottom-left':   { top: 'auto', left: '0',    right: 'auto', bottom: '0',    transform: 'none' },
	'bottom-center': { top: 'auto', left: '50%',  right: 'auto', bottom: '0',    transform: 'translateX(-50%)' },
	'bottom-right':  { top: 'auto', left: 'auto', right: '0',    bottom: '0',    transform: 'none' }
}

//* Zonas para el texto del tiempo (con un pequeño margen)
const POSICIONES_TEXTO = {
	'top-left':      { top: '2%',   left: '1%',   right: 'auto', bottom: 'auto', transform: 'none' },
	'top-center':    { top: '2%',   left: '50%',  right: 'auto', bottom: 'auto', transform: 'translateX(-50%)' },
	'top-right':     { top: '2%',   left: 'auto', right: '1%',   bottom: 'auto', transform: 'none' },
	'middle-left':   { top: '50%',  left: '1%',   right: 'auto', bottom: 'auto', transform: 'translateY(-50%)' },
	'middle-center': { top: '50%',  left: '50%',  right: 'auto', bottom: 'auto', transform: 'translate(-50%, -50%)' },
	'middle-right':  { top: '50%',  left: 'auto', right: '1%',   bottom: 'auto', transform: 'translateY(-50%)' },
	'bottom-left':   { top: 'auto', left: '1%',   right: 'auto', bottom: '2%',   transform: 'none' },
	'bottom-center': { top: 'auto', left: '50%',  right: 'auto', bottom: '2%',   transform: 'translateX(-50%)' },
	'bottom-right':  { top: 'auto', left: 'auto', right: '1%',   bottom: '2%',   transform: 'none' }
}

//* Aplica una zona a un elemento. Si la zona no existe usa la zona por defecto
function aplicarPosicion(elemento, mapa, zona, zonaPorDefecto) {
	const coords = mapa[zona] || mapa[zonaPorDefecto]
	elemento.style.top = coords.top
	elemento.style.left = coords.left
	elemento.style.right = coords.right
	elemento.style.bottom = coords.bottom
	elemento.style.transform = coords.transform
}

//* Press Start 2P es una fuente de píxeles muy ancha: con los mismos px el "05:00"
//  sale casi el doble de ancho que con las demás. Este factor la iguala a las otras.
const FACTOR_TAMANO_FUENTE = { 'Press Start 2P': 0.6 }

//* Tamaño en px que se aplica al reloj según el tamaño elegido y la fuente que se usa
function tamanoTextoReal(tamano, fuente) {
	return Math.round(tamano * (FACTOR_TAMANO_FUENTE[fuente] || 1))
}
