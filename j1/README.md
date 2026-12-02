# Caleb y Sarah: Rescate en Acción

Aventura web de plataformas y acción para uno o dos jugadores, hecha con HTML,
CSS y JavaScript nativo. Caleb y Sarah persiguen a la Corporación Sombra para
rescatar a su papá, el Dr. Frederick.

## Ejecutar localmente

No requiere dependencias ni compilación. Abre `index.html` en un navegador
moderno, o inicia un servidor local desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Visita <http://localhost:8000>. El juego usa un lienzo de 800 × 460 píxeles y
está diseñado para teclado.

## Controles

| Acción | Caleb | Sarah |
| --- | --- | --- |
| Moverse | `A` / `D` | `←` / `→` |
| Saltar | `W` | `↑` |
| Dash | `Q` o `Shift` | — |
| Disparar | `F` | `K` |
| Activar habilidad de mascota | `E` | `E` |
| Volver a posición segura | `R` | `R` |

En conducción, Caleb cambia de carril con `W` y `S`, acelera con `D` y dispara
con `F`. Sarah apunta con `↑` y `↓` y dispara con `K`. En el helicóptero, Caleb
pilota con `W`, `A`, `S`, `D` y dispara con `F`; Sarah pilota con las flechas y
dispara con `K`. En cooperativo, Caleb pilota y Sarah dispara. Primero selecciona jugar
como Caleb, Sarah o ambos; después elige una mascota en las tarjetas visuales y
el capítulo inicial.

En tres consolas opcionales, acércate y pulsa `Enter` para completar una
secuencia de flechas. El reto recompensa con experiencia, gemas y salud. En el
Cuartel del Faro, pulsa `X` cerca de la placa para pedir a tu mascota que la
active; también puedes pisarla. Para escalar, mantén la dirección contra la
pared y pulsa salto.

## Trama y capítulos

La Corporación Sombra irrumpe en casa y secuestra al Dr. Frederick. Caleb y
Sarah se enfrentan a los guardias, encuentran el auto blindado que su padre
preparó y siguen la pista hasta el Director Cero.

La aventura tiene 20 capítulos en siete episodios:

1. **La Carretera del Caos (capítulos 1–6):** el rescate comienza con un combate
   en la ciudad, antes de que los hermanos tomen el auto y persigan a la
   Corporación Sombra. Tras varias zonas exteriores, se enfrentan a **Brutus
   Vance**, el camionero, que lanza llaves y aceite y embiste con su tráiler.
   Brutus revela que Frederick fue trasladado en helicóptero.
2. **Los Túneles de la Corporación (capítulos 7–9):** los hermanos recorren
   túneles secos con ventiladores, vapor intermitente y guardias. La **Capitana
   Hydra** protege las coordenadas de la Torre de los Vientos con arpones y
   drones.
3. **El Ascenso Infinito (capítulos 10–12):** tres niveles verticales de
   escaleras, plataformas y obstáculos conducen hasta la señal del helicóptero.
4. **La Torre de los Vientos (capítulos 13–16):** ráfagas, ventiladores,
   enemigos con jetpacks y esbirros protegen al **Director Cero**. En el
   desenlace revela que busca el origen genético de los niños y escapa llevándose
   a Frederick. **Continuará...**
5. **El último vuelo (capítulos 17–18):** Caleb y Sarah persiguen en helicóptero
   la aeronave del Director Cero, esquivan interceptores y combaten a sus
   escoltas. Tras derribarla, aterrizan en un hangar, desactivan el cierre y
   rescatan a Frederick. La historia deja una pista sobre un tercer nombre.
6. **El Archivo Perdido (capítulo 19):** después del rescate, los hermanos
   atraviesan un laberinto de escalones, camiones y plataformas de nubes. La
   sopa de letras opcional tiene una cuadrícula de 5 × 5 y tres palabras
   sencillas —**PAPA**, **LUZ** y **ECO**— que revelan pistas, gemas,
   experiencia y poderes temporales. No tiene reloj ni penalizaciones; el
   botón **Ver pista fácil** ilumina las letras en orden.
7. **El Cuartel del Faro (capítulo 20):** Frederick lleva a Caleb y Sarah al
   refugio de su hermano Gabriel. Los niños escalan una pared, activan una
   placa para abrir una puerta y pueden pedir ayuda a su mascota. Una señal
   desconocida deja abierta la intriga para la próxima temporada.

El clima, la hora del día y los escenarios cambian entre capítulos. El combate
aéreo, los fondos y el helicóptero de rescate se dibujan con formas pixeladas
originales en el lienzo, sin imágenes ni música de terceros. En el capítulo 17,
usa las flechas o `A`/`D` para volar y el control de disparo para atacar.
En el capítulo 19, acércate a la consola y pulsa `Enter`; toca las letras
iluminadas en orden, de izquierda a derecha. Las nubes rebotan al jugador y
ayudan a cruzar los desniveles.

La música original generada por Web Audio cambia de melodía, ritmo e
instrumentación en cada episodio, con un tema de combate distinto para cada
jefe. El menú tiene una ilustración pixelada animada de los hermanos y Max,
un paisaje al atardecer y una nave misteriosa que proyecta una luz intermitente.

Los jefes cuentan con patrones de ataque y refuerzos. Las frases de Caleb y
Sarah durante la ayuda entre hermanos aparecen en pantalla; esa ayuda automática
solo se activa jugando en solitario. En cooperativo cada persona controla a un
hermano y no se dispara la habilidad de rescate automático.

Hay seis grabaciones de Frederick escondidas en la temporada. Usa el dash de
Caleb contra las cajas marcadas y acerca a Sarah a las grietas que brillan para
encontrar pasajes secretos. Recoge cada grabación para sumar gemas y experiencia;
el contador 📼 del HUD muestra el progreso y cada pista amplía el misterio.

## Mascotas seleccionables

Escoge una mascota antes de empezar. Pulsa `E` para activar su habilidad:

| Mascota | Habilidad | Especialidad |
| --- | --- | --- |
| **Max**, perro robótico | Ladrido sónico que aturde | Encuentra gemas secretas |
| **Luna**, gata ninja | Impulso felino y recuperación de saltos | Más velocidad y saltos |
| **Pico**, halcón cibernético | Ataque aéreo | Reduce la caída con viento |
| **Tortu**, tortuga escudo | Domo que bloquea daño | Aumenta el tiempo de invulnerabilidad |
| **Chispa**, hurón eléctrico | Sobrecarga de trampas y torretas | Recarga armas más rápido en conducción |
| **Burbujas**, nutria ingeniera | Impulso que cura y permite saltar | Da salud adicional al completar mini retos |

Las aves de los niveles exteriores también pueden golpear y lastimar a los
protagonistas, así que observa el cielo al saltar.

## Gráficos, audio y apoyo

Los escenarios tienen fondos y elementos animados por ambiente, personajes y
mascotas pixelados, enemigos y criaturas animadas, obstáculos específicos,
láseres intermitentes, barriles explosivos y efectos de combate. La persecución
incluye árboles, puentes y postes con cableado; el auto blindado tiene una
silueta más compacta. La música por episodio y los temas de jefe se generan en
el navegador con Web Audio; no se necesitan archivos de música externos. La Cacería en el cielo
ahora da más margen para esquivar, con enemigos más lentos, menos disparos,
mejor resistencia del helicóptero y un helicóptero de rescate más compacto.

El menú incluye un enlace de apoyo a
[Ko-fi](https://ko-fi.com/frederickvelasquez). PayPal queda pendiente de la URL
de pago del proyecto.

## Estructura del proyecto

- `index.html`: interfaz, menús, lienzos y controles.
- `style.css`: estilos del juego y del menú.
- `datos.js`: catálogo de mascotas, audio y datos de capítulos.
- `logica.js`: controles, física, combate, progreso y escenas.
- `graficos.js`: fondos, personajes, enemigos, vehículos y efectos.

Los scripts se cargan en este orden: `datos.js`, `logica.js` y `graficos.js`.
Conserva este orden y no añadas `motor.js`: es de una versión anterior y no se
carga en la página actual.

## Publicar en GitHub Pages

1. Sube `index.html`, `style.css`, `datos.js`, `logica.js`, `graficos.js` y
   `README.md` al repositorio, conservando sus rutas.
2. En GitHub, abre **Settings → Pages**.
3. Selecciona la rama y la carpeta que contienen `index.html` (por ejemplo,
   `main` y `/(root)`) y guarda.
4. Cuando Pages publique el sitio, prueba el menú, el selector de mascotas, los
   20 capítulos, la conducción, la persecución aérea, el rescate, el laberinto
   y el Cuartel del Faro.

El diseño de personajes, criaturas, escenarios y sonidos es original y está
dibujado o sintetizado por el juego. La aventura toma ideas generales del
género de plataformas, sin usar personajes, sprites, música ni recursos de
otras franquicias. Antes de publicar, confirma que tienes permiso para
distribuir todos los recursos incluidos. Añade una licencia solo después de
decidir qué permisos quieres conceder a otras personas.
