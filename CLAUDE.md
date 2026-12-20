# App de piano para mi hija: "Toca la tecla"

## Qué construimos

Una app web (PWA) para que una niña de 4 años practique sus canciones en un piano
digital. La app enciende en pantalla la tecla que hay que tocar y **espera** a que
ella la toque en el piano real antes de pasar a la siguiente nota ("modo espera").
El ritmo lo marca ella, no la música.

- Idioma de la interfaz: español. Notas en solfeo: Do, Re, Mi, Fa, Sol, La, Si.
- Se publica en **GitHub Pages** (HTTPS, necesario para Web MIDI).
- Más adelante, quizá se empaquete como app Android (TWA o Capacitor). No es parte
  de la primera versión, pero no tomes decisiones que lo impidan.

## Hardware

- Piano: **Casio Privia PX-770**. Tiene puerto USB to Host (USB-B) y funciona
  como dispositivo USB-MIDI estándar. No tiene Bluetooth integrado.
- Conexión a Android: cable USB A-B desde el piano + adaptador OTG (USB-C o
  micro-B, según la tablet o el móvil). Casio documenta exactamente esa conexión.
- Navegador: **Chrome en Android** (soporta Web MIDI). Safari y todos los
  navegadores de iPad/iPhone NO soportan Web MIDI, así que en iOS la app solo
  podrá funcionar en modo táctil.
- En ordenador: Chrome o Edge con el piano por USB también sirve, y es lo más
  cómodo para probar.

## Funciones de la primera versión

1. **Elegir canción**: pantalla inicial con tarjetas grandes, una por canción,
   con su dificultad (1 a 3 puntos) y si es de una mano o dos. Estrellas ganadas
   por canción, guardadas en localStorage.
2. **Modo espera** (el principal):
   - Se enciende la tecla de la nota actual en el teclado de pantalla, en naranja
     (mano derecha) o azul (mano izquierda).
   - Encima, la fila de notas de la frase actual: nombre (Do, Re...) y figura
     (negra = corta, blanca = larga; ver "Figuras").
   - Al recibir por MIDI el note-on correcto: la tecla se marca como acertada,
     se pasa a la siguiente nota.
   - Nota equivocada: se ignora. Nada de rojo ni sonidos de error. Como mucho,
     la tecla pulsada se ve en gris claro un instante.
   - Pista: si pasan ~4 s sin acertar, la tecla correcta parpadea suave.
   - Anti-aporreo: si en una ventana de ~150 ms llegan varias notas distintas,
     no cuenta como acierto aunque una sea la correcta.
   - Blancas (opción del adulto, por defecto activada): hay que mantener la tecla
     pulsada ~1 s (usar note-off). Mientras la mantiene, la tecla se rellena
     poco a poco y aparece "1, 2". Si la suelta antes, la tecla sigue encendida y
     vuelve a intentarlo.
   - Al terminar: una estrella grande y animación corta (respetar
     prefers-reduced-motion). Sin puntuaciones ni porcentajes.
3. **Escuchar**: botón que toca la canción con un sintetizador Web Audio
   (sonido tipo piano simple) mientras se encienden las teclas, como en los vídeos.
   Tempo lento (negra = 60/bpm × 1,5 s) o normal (negra = 60/bpm s).
4. **Modo táctil**: si no hay MIDI, ella puede tocar la tecla en la pantalla (suena
   con el sintetizador). Sirve también para probar sin piano.
5. **Panel del adulto**, escondido (por ejemplo, mantener pulsado un icono 2 s):
   estado de la conexión MIDI y dispositivo detectado, tempo de Escuchar,
   blancas sí/no, retraso de la pista, reiniciar estrellas.
6. **PWA**: manifest + service worker para instalar en la pantalla de inicio y
   funcionar sin conexión.

## Reglas de diseño (es para una niña de 4 años que aún no lee)

- Botones grandes (mínimo 64 px en la vista de la niña), pocas palabras.
- El teclado de pantalla se ve desde arriba, igual que en sus vídeos de
  referencia (`reference/screens/`): teclas blancas con el nombre de la nota y un
  punto de color en las teclas que usa la canción; teclas negras dibujadas pero
  sin usar; marca "Do central".
- Colores fijos: naranja #FF8A1F mano derecha, azul #2E86FF mano izquierda.
  Fondo oscuro como en los vídeos (#16141A).
- Pantalla horizontal en tablet; que también funcione en móvil.
- Sin dependencias pesadas: HTML, CSS y JavaScript sin framework está bien.
  Nada de backend.

## Datos de las canciones: `data/songs.json`

Ocho canciones de dominio público ya transcritas y verificadas (se usaron para
los vídeos). Formato de cada canción:

```json
{"id": "navidad", "title": "Navidad, Navidad", "sub": "Jingle Bells",
 "bpm": 60, "split": 60, "low": 48, "high": 72, "count": 4,
 "lines": [[[64, 1.0], [64, 1.0], [64, 2.0]], ...]}
```

- `lines`: frases; cada nota es `[midi, tiempos]`. 60 = Do central.
- `split`: notas por debajo de este número son mano izquierda (azul); iguales o
  por encima, mano derecha (naranja).
- `low` / `high`: rango del teclado de pantalla (notas MIDI, incluidas).
- `count`: tiempos de la cuenta inicial (3 en Noche de paz, que va en 3/4).
- Figuras: `tiempos >= 1.5` se muestra como **blanca**; lo demás como **negra**
  (la niña solo conoce cortas y largas).

Orden de las tarjetas y dificultad (1 = más fácil):

| Nº | id | Manos | Dificultad |
| --- | --- | --- | --- |
| 1 | navidad | derecha | 2 |
| 2 | maria | derecha | 1 |
| 3 | granja | dos, por turnos | 2 |
| 4 | estrellita | dos, por turnos | 2 |
| 5 | alegria | derecha | 1 |
| 6 | mundo | dos, por turnos | 2 |
| 7 | paz | dos, por turnos | 3 |
| 8 | pollitos | dos, por turnos | 1 |

Ojo: en el JSON `pollitos` va antes que `paz`; ordena por la tabla.
Nunca se tocan dos notas a la vez: cada nota es de una sola mano.

## Material de referencia: `reference/`

- `screens/`: fotogramas de los vídeos que la niña ya usa. La app debe sentirse
  como "el vídeo, pero que me espera".
- `make_video.py`: el script que generó esos vídeos (dibujo del teclado, colores,
  figuras, síntesis del sonido de piano). Útil para copiar geometría y el sonido.
- `videos-page.html`: la página de vídeos actual (solo referencia visual).

## Cómo probar

1. Sin piano: modo táctil en el navegador del ordenador.
2. Con el piano por USB en el ordenador (Chrome): comprobar que aparece el
   dispositivo MIDI, que el note-on avanza, que las blancas piden mantener y que
   aporrear varias teclas no cuenta.
3. En la tablet Android con OTG y Chrome, desde la URL de GitHub Pages; instalar
   en la pantalla de inicio y probar sin conexión.
4. Escribir unos tests mínimos de la lógica (avance, anti-aporreo, blancas)
   separados del dibujo.

## Fuera de esta versión

- Detección por micrófono (para iPad o piano acústico): posible más adelante,
  comprobando solo la frecuencia de la nota esperada.
- Modo con ritmo (la música no espera).
- App en Google Play.
