# FLW E → Google Play (paso a paso)

En esta carpeta (`juego/play/`) está todo lo que hace falta:

| Archivo | Para qué sirve |
|---|---|
| `index.html` | El juego mejorado. Funciona sin internet: three.js y las letras van dentro. |
| `manifest.webmanifest` + `sw.js` | Hacen que el juego sea una app instalable (PWA). |
| `icon-512.png` | Icono de la ficha de Play. |
| `icon-192.png`, `icon-maskable-512.png` | Iconos de la app. |
| `grafico-destacado-1024x500.png` | Gráfico destacado de la ficha. |
| `capturas/*.jpg` | Capturas de pantalla de 1440x720. |
| `privacidad.html` | Política de privacidad (obligatoria). |

## 1. Subir el juego a internet (gratis, 2 minutos)
1. Entra en **app.netlify.com/drop**.
2. Arrastra la carpeta `play` entera. Te dará una dirección del tipo `https://nombre-raro.netlify.app`.
3. Crea una cuenta gratis para que la página no caduque. En "Site settings" puedes cambiarle el nombre, por ejemplo `flwe-juego.netlify.app`.
4. Comprueba en el móvil que el juego abre en esa dirección y que también abre `…/privacidad.html`.

## 2. Convertirlo en app de Android con PWABuilder (sin Android Studio)
1. Entra en **pwabuilder.com** y pega tu dirección de Netlify.
2. Pulsa **Package for stores → Android → Generate Package** y rellena:
   - **Package ID**: `com.chiki.flwe`. No se puede cambiar nunca, elígelo bien.
   - **App name**: `FLW E: Batalla Naval`. **Short name**: `FLW E`.
   - **Display mode**: `Fullscreen`.
   - **Orientation**: `Landscape`.
   - **Signing key**: "Create new".
3. Descarga el ZIP. Dentro vienen:
   - el `.aab`, que es lo que se sube a Play;
   - `signing.keystore` y `signing-key-info.txt`, que son **la llave de tu app: guárdalos en 2 sitios**, porque sin ellos no podrás actualizar la app nunca;
   - `assetlinks.json`.
4. Para que la app se vea sin barra de navegador:
   1. Crea dentro de `play` la carpeta `.well-known` y mete ahí `assetlinks.json`.
   2. Vuelve a arrastrar la carpeta a Netlify, en tu sitio, pestaña "Deploys".
   3. Cuando Play firme la app (ver el punto 3.5), añade también la huella SHA-256 de "Firma de apps de Google Play" (Play Console → Configuración → Integridad de la app) a ese `assetlinks.json`.

## 3. Play Console
1. **Crear aplicación**:
   - tipo **Juego**, **Gratis**, idioma Español (España);
   - acepta las declaraciones.
2. **Ficha de Play Store**:
   - Nombre: `FLW E: Batalla Naval`.
   - Descripción breve (máx. 80): `Hunde a todos los barcos y sé el último capitán en pie. ¡Batalla naval épica!`
   - Descripción completa: está en el apartado de abajo.
   - Icono: `icon-512.png`. Gráfico destacado: `grafico-destacado-1024x500.png`. Capturas: las 4 de `capturas/`.
   - Categoría: **Acción**.
3. **Contenido de la app** (menú "Política"):
   - **Política de privacidad**: `https://TU-SITIO.netlify.app/privacidad.html`.
   - **Anuncios**: No.
   - **Acceso a la app**: toda la funcionalidad está disponible sin restricciones.
   - **Seguridad de los datos**: "No se recogen ni comparten datos". Es verdad: el juego ya no pide correo y todo se guarda en el móvil.
   - **Público objetivo**: **13 años o más**. Si eliges menores de 13, Google pide requisitos extra de familias.
   - **Clasificación de contenido (IARC)**:
     - violencia de dibujos animados (barcos que se hunden), sin sangre;
     - **sí** hay "cajas de botín", pero solo con monedas del juego, sin dinero real. Las probabilidades ya se muestran en la tienda del juego.
4. **Prueba cerrada (obligatoria para cuentas personales nuevas)**:
   1. Ve a "Pruebas → Prueba cerrada" y crea una lista de **al menos 12 testers** (correos de Gmail de amigos o familia).
   2. Sube el `.aab`.
   3. Los testers deben tener la app instalada **14 días seguidos**.
   4. Después pulsa "Solicitar acceso a producción".
5. Al subir el primer `.aab`, Play te dará la **firma de apps de Google Play**. Copia su SHA-256 al `assetlinks.json` (ver el punto 2.4).

## Descripción completa (copiar y pegar)
⚓ ¡Hunde a todos y sé el último capitán en pie!

FLW E es una batalla naval rápida y explosiva: mueve tu barco con el joystick, apunta y dispara cañones, torpedos y rayos, y usa poderes especiales para dar la vuelta a cualquier combate.

🔥 4 MODOS
• Batalla Real: todos contra todos mientras la tormenta cierra el mapa.
• Equipos: coordina el ataque con tu flota.
• Duelo 1 vs 1: solo puede quedar uno.
• Oleadas: ¿cuántas oleadas aguantas?

🚢 12 BARCOS que desbloquear, de la Patrullera al legendario Kraken… y un barco SECRETO.
🎁 Cofres, mejoras de nivel y premio diario que crece cada día.
💥 Rachas de hundimientos: DOBLE, TRIPLE, IMPARABLE… ¡cuantos más seguidos, más monedas!
📴 Se juega sin internet, sin anuncios y sin pedir datos personales.

¿Serás la Leyenda del Mar?

## Otra opción (si tienes ordenador): Capacitor + Android Studio
1. Instala Node y Android Studio.
2. Ejecuta:
   ```
   npm init -y
   npm i @capacitor/core @capacitor/cli @capacitor/android
   ```
3. Ejecuta `npx cap init "FLW E" com.chiki.flwe --web-dir=play`.
4. Ejecuta `npx cap add android` y luego `npx cap open android`.
5. En Android Studio: Build → Generate Signed Bundle → `.aab`.
6. En `AndroidManifest.xml`, pon `android:screenOrientation="sensorLandscape"` en la actividad.
