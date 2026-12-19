# PROJECT STRUCTURE — NAPGUARD

## ¿Qué es este documento?
El mapa del proyecto. Explica qué hace cada archivo y por qué existe.
Consultar cuando se retome el proyecto o algo no tenga sentido.

---

## Estructura de carpetas
NapGuard/
│
├── PROJECT_DISCOVERY.md        → Contexto y decisiones del proyecto
├── PROJECT_STRUCTURE.md        → Este archivo. Mapa del proyecto
├── DEVELOPMENT_LOG.md          → Bitácora de desarrollo
├── package.json                → Identidad de la app para Node, Electron y electron-builder
├── .env                        → GIPHY_API_KEY (no se sube a git)
├── main.js                     → Cerebro. Ventanas, archivos, Giphy, notificaciones
├── preload.js                  → Puente seguro entre main.js y las ventanas (window.api)
│
└── /src
    ├── /windows
    │   ├── timer.html          → Ventana principal con vistas: configuración, editor del
    │   │                         descanso, timer y sesión completada (el JS decide cuál se ve)
    │   └── blocker.html        → Pantalla de bloqueo durante el descanso
    │
    ├── /css
    │   ├── timer.css           → Estilos de la ventana principal
    │   └── blocker.css         → Estilos de la pantalla de bloqueo
    │
    ├── /js
    │   ├── timer.js            → Configuración, editor, vista previa y lógica del timer
    │   ├── blocker.js          → Cuenta regresiva, diseño y movimiento del descanso
    │   └── posiciones.js       → Las 9 zonas de imagen/texto, compartidas por timer y blocker
    │
    └── /assets
        ├── /images             → Galería (animales, anime, fútbol...) e icono de la app
        └── /sounds             → Sonidos (versiones futuras)

---

## Dónde se guardan los datos del usuario
No se guardan en el proyecto, sino en la carpeta de datos de la app
(`app.getPath('userData')`, en Windows dentro de AppData):

- `user-settings.json` → tiempos, modo oscuro, imagen elegida y diseño del descanso
- `/custom-images`     → imágenes propias subidas por el usuario (máx. 21)
- `/custom-fonts`      → fuentes de Google descargadas para usarlas sin internet

---

## Relación entre archivos clave

main.js crea las ventanas y hace todo lo que toca el sistema (archivos, red, notificaciones)
preload.js expone a las ventanas solo las funciones permitidas en `window.api`
Cada ventana HTML tiene su CSS y JS con el mismo nombre
timer.js avisa a main.js para abrir el blocker; main.js avisa a timer.js cuando el descanso termina

---

## Concepto clave — Los 3 procesos de Electron

MAIN PROCESS (main.js)
→ Corre en Node.js
→ Habla con Windows directamente
→ Controla ventanas, archivos y llamadas a Giphy

PRELOAD (preload.js)
→ Es el puente seguro
→ Pasa mensajes en ambas direcciones
→ No tiene lógica propia

RENDERER PROCESS (los HTML)
→ Es lo que el usuario ve
→ HTML + CSS + JS normal
→ No puede hablar con Windows directamente
