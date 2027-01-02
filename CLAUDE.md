# Canal chiki (@chiki2225) — reglas para los Shorts nuevos

Shorts verticales 1080x1920, 40-75 s, animación stickman en español, hechos con Remotion.
Temas: "¿Qué pasaría si...?" y poderes imposibles, con peligro, escalada y giro final.

## Personaje (desde noviembre 2026)
- Usar **`StickmanV2`** (`src/StickmanV2.tsx`): cara seria, chaqueta azul ajustada, capucha bajada.
- **No tocar** `src/Stickman.tsx` ni los videos ya hechos (`src/videos/mentiras|reflejo|mentes|tierra`).
- Los personajes no hablan: solo bocadillos de texto. Sangre solo de dibujos.

## Gancho: los primeros 3 segundos (lo más importante)
El espectador tiene que quedar enganchado desde el primer fotograma:
1. **Frame 0 = acción en marcha.** Nada de intro ni presentación: explosión, caída, persecución o algo rompiéndose ya en pantalla, con golpe de sonido en el frame 0.
2. **Avance del clímax primero.** Enseñar 1 s del momento más loco del video (flash-forward) y luego cortar a "¿cómo he llegado aquí?" o similar.
3. **Primera frase de impacto de 1-1,5 s**: una amenaza, un dato brutal o una pregunta imposible ("Tienes 3 segundos antes de que...", "Esto te pasa ahora mismo y no lo sabes").
4. **Texto gigante antes del frame 6** (0,2 s) con el dato clave.
5. **Cortes muy rápidos en el gancho**: un cambio visual cada 0,5-0,8 s los primeros 3 s (zoom, flash, sacudida, cambio de plano).
6. **Bucle abierto**: dejar una promesa sin resolver ("y lo peor llegó al final...") que solo se cierra con el giro.
7. **Subtítulos karaoke desde el frame 0.**
8. Si se puede, **final que enlaza con el principio** para que el Short se repita en bucle.

## Resto del video
- Un cambio visual cada 1-2 s, textos grandes con los datos clave y escalada constante.
- Final con pregunta para comentarios + flecha hacia los comentarios.
- Voz Speko con este formato exacto:
  `{"text":"...","intent":{"language":"es"},"voice":"Adrian","constraints":{"allowedProviders":{"tts":["soniox"]}}}`
- Tiempos de cada palabra: `audio.transcribe` de Speko con `word_timestamps`.
- Música y efectos sintetizados por código (`scripts/audio.py`), sin copyright. Mezcla a -14 LUFS.

## Publicar
- Render: `scripts/final.sh <video> <Composicion> <Miniatura>`; revisar con `scripts/preview.sh`.
- Subir a Cloudinary (`sign-upload` + `scripts/upload.sh`) y programar en Metricool (blogId 7977063, Europe/Madrid, YouTube Short, categoría FILM_ANIMATION, `madeForKids: false`).
- La mejor hora suele ser el miércoles a las 16:00 (consultar `getBestTimeToPostByNetwork`).
- Entregar: MP4, miniatura, título, descripción, etiquetas y comentario para fijar (en `PUBLICAR.md`).

## Estilo nuevo (desde el 11 nov 2026): CINE
- Referencia: canal Ifverse ("What If Your Reaction Time Was 10x Faster?").
- Todo (Shorts y largos) con el kit de cine `src/videos/futuro/kit.tsx`: fondo desenfocado, luz suave, partículas, viñeta, letra Montserrat, subtítulos limpios.
- Los Shorts verticales reutilizan las escenas apaisadas dentro de un marco vertical (marco `V` en `src/videos/nivel0/Main.tsx`).
- Ideas con gancho fuerte: número que escala ("Día 1… Día 30"), protagonista débil que resulta ser el más peligroso, dilemas imposibles, un rival que siempre va un paso por delante.
- Cada idea: Short (50-60 s) + vídeo largo (8-10 min).
- Miniaturas de los vídeos largos: en INGLÉS.
- Nada de temas de "dato curioso" sin historia (el usuario los ha borrado por aburridos).
- No todos los vídeos necesitan personajes: si sale un personaje, es StickmanV2; pero también valen vídeos sin personas (espacio, planetas, mapas, objetos, animales, máquinas, datos visuales...).

## Formato favorito (desde el 13 nov 2026): CURIOSO QUE TE HACE PENSAR
- Lo que más le gusta: "Si paras el tiempo, mueres" y "11 días sin dormir". Informan y atraen a la vez.
- Fórmula: algo que parece genial o normal → datos REALES que lo dan la vuelta (paso a paso: 1, 2, 3… o Día 1… Día 11) → giro final inquietante → pregunta que haga pensar.
- Siempre ciencia o hechos reales, con algún dato concreto (cifras, fechas, casos reales).
- Se puede mezclar con más acción y tensión en el gancho, pero lo principal es que sea curioso.
- NO: finales tipo truco para niños ("no escribas X en los comentarios"), historias tontas de poderes sin ciencia (el de "mi nombre" no gustó), ni temas que solo describen sin sorprender (el de océanos no pareció curioso).

## Objetivo: 500 suscriptores (desde el 13 nov 2026)
- Serie fija **«¿Cuánto aguantarías? #N»** (`src/videos/serie/kit.tsx`): etiqueta `SerieTag` siempre visible y tarjeta final `FollowCard` ("MAÑANA · EPISODIO #N+1" + botón SUSCRIBIRSE que se pulsa solo).
- Cada episodio acaba anunciando el siguiente ("Mañana: … Sígueme para no perdértelo").
- Siempre StickmanV2 azul, mismo estilo, títulos con «#N».
- Hechos ya: #1 Sin agua, #2 Espacio sin traje, #3 Fondo del mar, #4 Marte, #5 Volcán, #6 Venus (20 nov), #7 Júpiter (22 nov), #8 Antártida (23 nov), #9 Huracán (28 nov), #10 Everest (29 nov), #11 Sáhara (4 dic), #12 Agujero negro (10 dic), #13 Dentro del Sol (11 dic), #14 Estrella de neutrones (12 dic), #15 Tornado (13 dic), #16 Rayo (14 dic), #17 Avalancha (15 dic), #18 Arenas movedizas (16 dic), #19 Tsunami (17 dic), #20 Incendio forestal (21 dic), #21 Terremoto (24 dic), #22 Meteorito (25 dic), #23 Lago helado (26 dic), #24 Oscuridad total (27 dic), #25 Selva (28 dic), #26 A la deriva (29 dic), #27 Atrapado en una mina (30 dic), #28 Isla desierta (31 dic), #29 Barco hundido (1 ene 2027), #30 Ascensor (2 ene). Siguiente prometido: #31 en un coche enterrado en la nieve (caso real: Peter Skyllberg, Suecia, 2012; comprobar). Hoja de fotogramas: `COMP=<Comp> scripts/hoja.sh <salida.png> <tiempos…>`. Voz: `scripts/voz_serie.py`.
- HUSS (17 dic 2026): el usuario dice que los estamos QUEMANDO y que los de objetos sueltos (snowboard, pez, dron…) son sosos y no tienen gracia.
  Máximo 1 HUSS cada 2-3 días y solo con una idea GRACIOSA de verdad (giro absurdo, situación con la que la gente se ríe), nunca "everybody has <objeto>" a secas.
  Los huecos diarios se llenan con más episodios/Shorts curiosos y de acción. El usuario borró él mismo los HUSS sosos.
  Idea que SÍ le gusta (17 dic): «everybody has rights… except me» con el que bota la pelota NEGRO (`derechos` en `src/videos/huss/Main.tsx`, `meLook`).
- IMPORTANTE: subir algo TODOS los días (el usuario se queja si un día no hay vídeos). Acción hechos: corro x10, salto x10.
- Alternar con shorts de ACCIÓN y poder (ej. «Cada día corro x10 más rápido»): protagonista poderoso + escalada + ciencia real + giro.
- 15 nov 2026: Metricool devolvió "You have reached your Metricool account limit" (límite del plan). Antes de programar, comprobar con getScheduledPosts que los anteriores no están en ERROR; si hay límite, avisar al usuario y mandarle los MP4 para subir a mano.

## Shorts 3D con IA (desde el 18 nov 2026)
- Formato que gusta: escenas 3D cartoon generadas por IA y animadas en Remotion (`src/videos/rueda/IA.tsx`, `src/videos/avion/IA.tsx`).
- Al usuario le gustan los personajes ESQUELETO. Truco sin créditos de generación: subir la escena a Cloudinary y pedir
  `e_gen_replace:from_boy;to_funny cartoon skeleton ...;preserve-geometry_true` (la 1ª petición da 423 = procesando; reintentar ~45 s).
- Canva generate-image da muy pocas imágenes; la exportación a tamaño real se hace con un diseño copiado + `insert_fill` + export → Cloudinary `upload-asset`.
- El usuario NO quiere "fotos con zoom": quiere que se MUEVA. Método que funciona (sin créditos): en Cloudinary `e_extract:prompt_(personaje)/f_png` (recorte con transparencia) + `e_gen_remove:prompt_(personaje)` (fondo limpio), y animar las capas en Remotion (saltos, caídas, alas que aletean cortando la imagen con clip-path, hélices, fondo que pasa). Ejemplo: `PlumasAnim` y `VuelaAnim` en `src/videos/avion/IA.tsx`. La generación de vídeo de Cloudinary da "invalid scope" (no disponible).

## Publicar en YouTube con vidIQ (desde el 19 nov 2026)
- Canal conectado a vidIQ (platformAccountId `UCEicgwfbawJbHNZM3nNw4Rw`). Publicar gratis: `vidiq_video_upload` (localFile → ejecutar el comando de subida, p. ej. con `scratchpad/vup.sh`) → `vidiq_social_post_draft_create` (YOUTUBE, categoryId 1 o 20, privacyStatus public) → `vidiq_social_post_publish`.
- Si se programa con publishAt, debe ser futuro. Sustituye a Metricool (sin cupo).
- Renders: `scripts/final_fast.sh` (escala 0.75 y reescalado, más rápido). Borrar `/tmp/*_raw.mp4` y `/tmp/remotion-webpack-bundle-*` para no llenar el disco. El worker se reinicia a menudo: comprobar la cola y relanzarla.
- Ideas en inglés: mismo kit con voz Adrian y `intent.language: en`.

## Edición "dopamina" (desde el 29 nov 2026)
- El usuario pide más innovación en la edición y ganchos de dopamina. Usar SIEMPRE el envoltorio `Dopa` de `src/videos/dopa.tsx` en los Shorts nuevos:
  zoom de golpe en palabras clave (`punches`, con `wordTimes`), barrido con desenfoque en cada corte (`cuts`), aberración cromática + sacudida en impactos (`impacts`),
  líneas de velocidad, pegatinas emoji con rebote (`stickers`) y barra de progreso arriba. Ejemplo: `src/videos/gtatrucos4/Main.tsx`.

## Formato que ENCANTA (desde el 8 dic 2026): historias emotivas 3D con IA
- "La gatita de Nochebuena" (`src/videos/gatita/Main.tsx`): escenas 3D tipo Pixar animadas de verdad con IA (Canva H3 Max / vidIQ MiniMax H3),
  voces Speko por personaje (Adrian narrador, Emma gatita, Daniel abuelo), karaoke, `Dopa`, música de cajita.
- Animales + emoción + giro final. Funciona dividirlo en PARTE 1 (cliffhanger "¿le abrirá?" + "Parte 2 mañana · suscríbete") y PARTE 2.

## Serie «En este pueblo… / In this town…» (desde el 8 dic 2026) — al usuario le ENCANTA
- Referencia: canal Rulevale ("In This Town, Everyone Can See Your Search History"). Regla absurda del pueblo + historias rápidas + giro final.
- SIEMPRE con el kit `src/videos/pueblo/kit.tsx`: personajes de bloques 3D estilo juego de bloques (cabezas REDONDEADAS, plástico, cara pintada),
  iglesia/escenarios de ladrillo, etiquetas flotantes sobre la cabeza, subtítulo de UNA palabra en el centro. Ejemplo: `src/videos/pueblo/Main.tsx`.
- Voz: ElevenLabs "Adam" vía Speko (voice `pNInz6obpgDQGcFmaJgB`, allowedProviders `elevenlabs`), acelerada x1.22 con atempo. Dos versiones: EN y ES.
- Historias originales (no copiar las del canal de referencia). Sin logo ni nombre de la marca del juego.
- Estilo corregido (9 dic 2026, tras quejas): personajes QUIETOS (nada de bailar; solo respirar y gestos puntuales), voz Adam casi x2
  (pausas comprimidas + atempo ~1.5, ~4 palabras/s), música alegre de fondo SIEMPRE (`bouncy` en `scripts/audio.py`),
  subtítulo de una palabra amarillo-lima en minúscula (estilo goopie), escenarios exteriores luminosos (`src/videos/pueblo/town.tsx`).
  Referencia: PartBlox "In This Town, Every Time Someone Says Your Name, You Get $1". Solo versión en INGLÉS.
- Con el usuario se habla SIEMPRE en español. Vista previa rápida de fotogramas: `node .stills.mjs <Comp> <dir> frames...`.
- Música de la serie (9 dic 2026): el usuario quiere "Numbers" de TEMPOREX (con copyright, no se puede meter por código).
  Entregar SIEMPRE una versión SIN música (`NOMUSIC=1 python3 scripts/audio.py <nombre>` → `public/<nombre>/mezcla_sinmusica.wav`, mux con el MP4)
  y el usuario la sube desde la app de YouTube añadiendo "Numbers" bajita (15-20 %). No programarla por vidIQ.
  · El usuario pasó el mp3 (30 s): guardado PRIVADO en Cloudinary `chiki/musica/numbers_temporex` (resource video, type private; descargar con la API firmada).
    Mezcla: `mezcla_sinmusica.wav` + Numbers en bucle a volumen 0,30 + loudnorm -14 → `out/<n>/chiki_<n>_NUMBERS.mp4` (gitignored, no subir por vidIQ).
- Feedback 9 dic 2026 (al usuario le ENCANTÓ «saltar»). Para los PRÓXIMOS episodios: cámara más alejada (planos medios/generales
  la mayor parte del tiempo, primeros planos de cara solo en momentos clave) y pueblo MÁS GRANDE (muchas más casas, calles, no solo 4 casas).
- Feedback 9 dic 2026 tras «muralla» (le gustó la historia). Para los PRÓXIMOS episodios:
  1. Casas MÁS CLARAS y bonitas: formas reconocibles (tejado a dos aguas bien marcado, puerta, ventanas con marco, colores distintos por casa),
     nada de bloques raros u oscuros; escenarios bien iluminados donde se entienda qué es cada cosa.
  2. Personajes VISIBLES desde el primer segundo: el gancho siempre con el protagonista en plano (no planos vacíos de paisaje/objetos).
  3. Voz a "x1,75" en vez de "x2": un poco más lenta que muralla (4,4 pal/s) → ~3,8 palabras/s
     (mismas pausas comprimidas, atempo ~1,3 en vez de 1,5).
- ESTUDIO de los virales «In this town» (9 dic 2026, el usuario dice que a los nuestros "les falta la esencia, se ven raros"). Aplicar SIEMPRE:
  · HISTORIA (8 pasos): 1) la regla en la primera frase; 2) 3-6 ejemplos rápidos y graciosos de la regla en distintos vecinos;
    3) "pero yo…" (el narrador es la excepción, un niño con nombre y edad); 4) un problema con un detalle pequeño sembrado pronto;
    5) un descubrimiento; 6) un plan con fracasos graciosos (Día 1, Día 2…); 7) giro/reversión al final; 8) última frase que repite la primera.
    Siempre un corazón emocional (mamá, abuelo, amigo) — no solo un misterio. Una frase corta por plano, sin pausas.
  · Una PALABRA-SONIDO repetida como coletilla (tipo "ding", "huss huss") que sale en subtítulo grande amarillo.
  · Duración real de los virales: 2-2:40 min (los Shorts admiten hasta 3 min). Un subtítulo nuevo cada ~2 s.
  · PERSONAJES estilo juego de bloques fieles: piernas juntas sin hueco, brazos de una pieza SIN cubos de mano, cabeza cilindro redondeado,
    movimiento rígido solo en hombros y caderas. Colores vivos.
  · LUZ de juguete: sombras suaves, luz de cielo (hemisférica), algo de oclusión ambiental; nada de noches marrones/oscuras ni muros gigantes llenando la pantalla.
  · CÁMARA: en cada corte el plano empieza un poco más abierto y "encaja" en 3 fotogramas, luego empuje lento hacia dentro.
  · SUBTÍTULOS: una palabra cada vez, cambio seco sin animación, BLANCO extra-negrita con borde oscuro, un poco por debajo del centro; la coletilla en amarillo grande.
  · VOZ del género: voz normal acelerada ~20 % y +4 semitonos (aguda); un único narrador lee también las frases de los personajes.
  · Antes de renderizar: hoja con un fotograma de cada plano y revisar (cámara dentro de una casa, personaje tapando, plano vacío).
- VOZ EN ESPAÑOL (10 dic 2026): el usuario odia "Rafa". Elegida **Álvaro** (ElevenLabs `3xATW5paiEuC6JI5e3fg`, acento de España, NO latino),
  con tono +6 semitonos (`asetrate=24000*2^(6/12),aresample,atempo=1/2^(6/12)`) y velocidad **x1,5** (RMIN 1.45 / RMAX 1.6 en `scripts/align_es.py`).

## Historias REALES en 3D (desde el 29 dic 2026)
- Petición del usuario: «Quiero más vídeos en 3D como los que hacíamos antes del huss huss pero con historias reales».
- Mismo estilo de bloques 3D que «In this town» (`src/videos/pueblo/kit.tsx`), en ESPAÑOL con la voz de Álvaro. Nº 1: Hachi (`src/videos/hachiko`).
- SIEMPRE hechos comprobados (dos fuentes) antes de grabar. Corazón emocional + coletilla sonora repetida («¡chu, chu!») + última escena que cierra la primera.
- Voz: trozos en `assets/<n>/capNN.wav` → `python3 scripts/voz_3d.py <n> 1.4 "<inicio 0>" "<inicio 1>"` (comprime pausas, +6 semitonos, crea `words.json`). Música propia (sin Numbers), así que se puede publicar por vidIQ.
- MÚSICA (30 dic 2026, petición del usuario: «ponme la canción de numbers de fondo, desde ahora siempre»): TODAS las historias 3D llevan «Numbers» de Temporex.
  `scripts/numbers.sh <nombre> <numbers.mp3>` crea `out/<n>/chiki_<n>_NUMBERS.mp4` (ignorado por git; el mp3 está privado en Cloudinary `chiki/musica/numbers_temporex`).
  Tiene copyright: se le ENTREGA al usuario y lo sube él; no publicarla por vidIQ. En el repositorio queda la versión con música propia.
- Nº 2: Togo (`src/videos/togo`, 30 dic 2026): perro del trineo de Nome, 1925. Coletilla «¡Guau, guau!». `set.tsx` tiene nieve, cabañas, trineo con perros, mar helado, Nome y Nueva York; `Hachi` acepta `col`, `mask`, `eye`, `harness`, `bark`. Siguiente idea: Juliane Koepcke.
- Reutilizable en `src/videos/hachiko/set.tsx`: perro `Hachi` (sit/stand/lie, cachorro, viejo, bronce), estación con tren de vapor y 4 estaciones del año, casas japonesas, despacho, periódico, tumbas, universidad.

## Pruebas en primera persona 3D (29 dic 2026)
- Prueba de alpinismo: `src/videos/alpino/Main.tsx` (bastones, guantes, huellas, giro de cabeza) + `inst.tsx` con «procedural instancing» (el usuario lo pidió así):
  miles de rocas, pinos, crestas, grumos y copos con `THREE.InstancedMesh` colocados por ruido/altura/pendiente, y montañas con detalle por píxel (`farMat`). Sonido: `scripts/audio_alpino.py`.
- Feedback (29 dic 2026): quiere REALISMO: pocas piedras, coníferas nevadas (`conifer()` en `inst.tsx`) y bosque al fondo; nada de llenar la escena de rocas.
- Versión 3 (`Alpino3Short`): NUBLADO con luz direccional suave (`CloudySky`, `SoftSun`, `farMat.uniforms.uC`). Es la más realista; usarla de base para lo siguiente.
- Versión 4 (`Alpino4Short`): + texturas PBR propias (`scripts/pbr_alpino.py` hornea albedo/normal/ORM de nieve, roca, agujas y tela; `src/videos/alpino/pbr.tsx` las aplica en triplanar con `pbrMat`). Base para lo siguiente.
- Manos (29 dic 2026): NADA de dedos tipo «morcilla» hechos con cápsulas. Usar la mano humana con esqueleto (malla rigged de 25 huesos, MIT, `assets/alpino/mano_right.glb`): `scripts/mano_rig.py` la suaviza, le pone guante fino y calcula el agarre (`public/alpino/mano.bin` + `src/videos/alpino/mano.json`); el componente `Hand` la anima con `SkinnedMesh`. Dedos finos, proporciones normales.
- Renders 3D pesados: `scripts/render_paralelo.sh <Comp> <fotogramas> <audio> <salida>` (4 procesos; ~4 veces más rápido).
- Versión 6 (29 dic 2026): brazos FIRMES y enteros (tubo muñeca-codo-hombro con cinemática inversa: `makeArm`/`shapeArm`/`solveElbow`; nada de mangas blandas), luz volumétrica (`VOLGLSL` en `pbr.tsx`: rayos entre nubes por raymarching en montañas, cielo, nieve y árboles), desenfoque al girar y águila (`Eagle`).
- Versión 7 (29 dic 2026): COLOR GRADING de cine (`scripts/color_alpino.py` crea el LUT `assets/alpino/cine_nieve.cube`; `scripts/grade.sh <entrada> <salida>` lo aplica con resplandor, viñeta y grano; vale también para PNG de prueba). Nieve con relieve suave (no «moqueta»), copos difuminados, bastón que se hunde y deja agujero, neblina solo a lo lejos, águila con plumas. Antes de entregar: revisar fotogramas GRANDES y buscar fallos.
- Versión 8 (29 dic 2026): tras «no lo veo nada realista… no hagas las montañas tan planas»: montañas con EROSIÓN simulada (`scripts/montanas_alpino.py`, numba: gotas de agua, derrumbes, estratos; hornea alturas, normales, sombra proyectada, oclusión y roca en `public/alpino/mont*`; `farH` las lee con `montH`) y texturas PBR rehechas (granito, nieve con costra y grumos a 3 escalas, corcho). REGLA: nada de superficies lisas ni ruido suave; relieve erosionado + textura a varias escalas + nieve solo en repisas y canales.
- Versión 9 (29 dic 2026): al usuario le ENCANTAN las montañas con erosión (no tocarlas). Brazos: chaqueta con arrugas de geometría + normal, tira reflectante, codos pegados al cuerpo; guantes de punto con refuerzos de cuero (`scripts/pbr_ropa.py`: tela, guante, cuero); copitos posados en la ropa por shader (`pbr.tsx`, solo donde mira hacia arriba y cada vez más); reflejos HDR (sol intenso en `EnvLight`, metal pulido) y mapeo HDR local en `scripts/grade.sh`.
- Versión 10 (29 dic 2026): el usuario dijo que el pájaro estaba «fatal hecho» y el caminar «muy falso». Águila ELIMINADA (no añadir animales ni extras que no pida). Andar nuevo (`gait`, `poleAt`, `handAt`): velocidad a tirones, caída y hundimiento en cada pisada, peso de un pie a otro, bastón contrario al pie que se queda clavado mientras el cuerpo lo adelanta, ruido de pulso. El sonido (`audio_alpino.py`) usa los mismos PER/STOP: cambiarlos a la vez. `REMOTION_LITE=1` = vista previa ligera del movimiento; comprobar SIEMPRE el movimiento, no solo fotos.
- Publicado en YouTube el 29 dic la versión 9 con título «🏔️» (W_q-8RNiOA0).
