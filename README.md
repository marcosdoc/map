# Mapa de la CAM

Página web para mostrar el mapa de la Comunidad de Madrid con cartografía base del IGN.

## Datos y fuentes

Todas las fuentes y los ficheros de datos de la aplicación se organizan en `web/data/`. Los nuevos ficheros de datos deben ser JSON, sin declaraciones JavaScript ni código ejecutable.

- `web/data/map-sources.json`: servicio y créditos del IGN, servicio y campos del CRTM, límites de la red, capas y colores de las líneas.
- `web/data/metro-line-1-timetable.json`: horarios de referencia, festivos y enlaces a los documentos originales.
- `web/data/metro-line-2-timetable.json`: horarios propios de la línea 2, festivos y fuentes oficiales.
- `web/data/metro-line-<tramo>-timetable.json`: frecuencias y recorridos de las líneas 3 a 12 y el ramal, con archivos independientes para 7a/7b, 9A/9B y 10a/10b.

Los JSON incluyen `description` y `notes` para conservar las explicaciones, ya que el formato no admite comentarios. Los parámetros visuales y técnicos del visor permanecen en `web/src/scripts/config/constants.js`, los estilos CSS en `web/src/styles/` y las funciones de carga, cálculo y representación en las subcarpetas de `web/src/scripts/`.

## Cartografía base

- Capa elegida: `IGNBaseGris` (Mapa Base de España del IGN en escala de grises).
- Servicio de teselas utilizado: `https://tms-ign-base.idee.es/1.0.0/IGNBaseGris/{z}/{x}/{-y}.jpeg`.
- Servicio WMTS: https://www.ign.es/wmts/ign-base
- Fuente: [Servicios oficiales del IGN](https://www.ign.es/web/ide-area-nodo-ide-ign).

El visor utiliza OpenLayers 10.11.0, cargado desde jsDelivr. Permite ampliar y desplazar el mapa.

La vista inicial muestra el espacio ocupado por la red de Metro de Madrid. El encuadre abarca todos los recorridos de las líneas 1 a 12 y el ramal R, y se reajusta al cambiar el tamaño de la ventana.
Las coordenadas se han calculado a partir de los vértices GeoJSON del [servicio oficial de líneas de Metro del CRTM](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer) y quedan guardadas en `metroBounds`, dentro de `web/data/map-sources.json`.

Los cuatro extremos, expresados en grados de longitud y latitud, son:

- Oeste: `-3.875562117`.
- Sur: `40.281632670`.
- Este: `-3.447598922`.
- Norte: `40.559841808`.

El encuadre ajusta tanto el ancho como el alto de la red al tamaño del marco, con un margen de 24 píxeles para separar las líneas de sus bordes. Así se muestra la red completa también en pantallas estrechas.
Los límites de navegación se calculan una sola vez al iniciar la página y coinciden con ese encuadre inicial. Al cambiar las proporciones de la ventana, se conserva visible toda la extensión.
OpenLayers aplica esos límites directamente: al máximo alejamiento el mapa queda fijo y, al acercarlo, se puede desplazar dentro del encuadre inicial. El zoom permite acercarse hasta el nivel 20.
La rotación está desactivada. El mapa se presenta centrado bajo el título, con márgenes y un marco visible. La cartografía ocupa todo el marco.

Los créditos del IGN y la atribución `CC BY 4.0 scne.es` permanecen visibles debajo del marco del mapa, con enlaces al productor y a la licencia.

## Líneas de Metro

El mapa incluye los recorridos y colores oficiales de las líneas 1 a 12 y el ramal Ópera–Príncipe Pío (R), publicados por el CRTM. Las estaciones aparecen al superar el nivel de zoom 11 y sus nombres, al superar el 13.

Encima del mapa hay un botón con el logotipo de cada línea. Todas empiezan activadas; al pulsar un botón se ocultan o muestran su recorrido, sus estaciones y sus nombres, sin cambiar el encuadre. Las líneas 7, 9 y 10 controlan sus dos tramos con un único botón. Los botones de las líneas ocultas aparecen atenuados y con el borde discontinuo.

El botón «Todas», con el mismo formato cuadrado, oculta la red completa cuando todas las líneas están activadas. Si hay alguna oculta, activa todas. Su estado se actualiza al usar los botones individuales: activo, inactivo o parcial (`aria-pressed="mixed"`), según las líneas visibles.

Los botones también se pueden recorrer con Tab y activar con Enter o espacio. Su estado se indica mediante `aria-pressed`. Al recargar la página vuelven a mostrarse todas las líneas.

Los logotipos SVG se guardan en `web/assets/images/metro/` y proceden del [directorio de iconos de Metro de Madrid](https://www.metromadrid.es/themes/custom/buson8/images/icons-line/linea-1.svg). Se utiliza `linea-N.svg` para cada número, excepto las fuentes `linea-6-circular.svg`, `linea-12-metrosur.svg` y `ramal.svg`, guardadas localmente como `linea-6.svg`, `linea-12.svg` y `linea-R.svg`.

Los datos se cargan en línea desde el [servicio oficial de líneas de Metro del CRTM](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer):

| Línea | Recorrido | Color | Tramos | Estaciones |
| --- | --- | --- | --- | --- |
| 1 | Pinar de Chamartín–Valdecarros | `#009de3` | [32](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/4) | [33](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/3) |
| 2 | Las Rosas–Cuatro Caminos | `#f54029` | [19](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/13) | [20](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/12) |
| 3 | El Casar–Moncloa | `#ffbc00` | [18](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/22) | [19](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/21) |
| 4 | Argüelles–Pinar de Chamartín | `#be5416` | [22](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/31) | [23](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/30) |
| 5 | Alameda de Osuna–Casa de Campo | `#8fd400` | [31](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/40) | [32](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/39) |
| 6 | Circular, desde Laguna | `#706f6e` | [28](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/49) | [28](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/48) |
| 7 (7a) | Estadio Metropolitano–Pitis | `#f55c24` | [23](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/58) | [24](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/57) |
| 7 (7b) | Hospital del Henares–Estadio Metropolitano | `#f55c24` | [7](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/61) | [8](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/60) |
| 8 | Nuevos Ministerios–Aeropuerto T-4 | `#eb6095` | [7](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/73) | [8](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/72) |
| 9 (9A) | Paco de Lucía–Puerta de Arganda | `#7b1265` | [23](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/82) | [24](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/81) |
| 9 (9B) | Puerta de Arganda–Arganda del Rey | `#7b1265` | [5](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/85) | [6](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/84) |
| 10 (10a) | Tres Olivos–Puerta del Sur | `#004287` | [20](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/97) | [21](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/96) |
| 10 (10b) | Hospital Infanta Sofía–Tres Olivos | `#004287` | [10](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/100) | [11](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/99) |
| 11 | Plaza Elíptica–La Fortuna | `#009b3a` | [6](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/112) | [7](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/111) |
| 12 | Circular, desde Puerta del Sur | `#9c9100` | [28](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/121) | [28](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/120) |
| R | Ópera–Príncipe Pío | `#000000` | [1](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/130) | [2](https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer/129) |

El CRTM divide las líneas 7, 9 y 10 en dos tramos operativos; se cargan ambas partes con el mismo color. Las cifras de estaciones corresponden a cada tramo e incluyen la estación de enlace en ambas partes. Las líneas 6 y 12 conservan sus recorridos circulares completos. Metro Ligero no está incluido.

Se utiliza el sentido 1 de cada línea. Los tramos están ordenados por `NUMEROORDEN`; las estaciones se representan con los puntos de los andenes publicados por el CRTM.

Las consultas solicitan GeoJSON en EPSG:4326; OpenLayers lo transforma a la proyección del visor. Se conserva el atributo `FECHAACTUAL` de los datos originales. La información consultada corresponde al 13 de abril de 2026.

Los créditos exteriores incluyen «Powered by CRTM» y un enlace a su [licencia de datos estáticos](https://www.crtm.es/licencia-de-uso). La página se sirve por HTTP para cargar los JSON locales y necesita Internet para cargar la cartografía y los datos del CRTM.

## Trenes de toda la red

Las líneas 1 a 12 y el ramal R muestran trenes estimados en ambos sentidos, situados en la última estación prevista a la hora del reloj. Cada tramo utiliza sus propios datos. Al abrir la página, el reloj común sigue la hora actual de `Europe/Madrid` y actualiza las 16 capas de trenes cada segundo, aunque el navegador esté configurado en otro huso horario.

Junto a los botones de las líneas hay un reloj con un deslizador de 00:00 a 23:59, en pasos de un minuto. Al arrastrarlo, la hora queda fijada y los trenes cambian de estación según el horario seleccionado, conservando la fecha local de Madrid. Se indica «Madrid · manual» y el borde pasa a ser discontinuo. Las flechas del teclado permiten ajustar los minutos con precisión. El botón «↺» recupera la hora actual y su actualización automática. En móvil, el reloj y el botón se colocan debajo de los botones de las líneas.

El reloj aplica los cambios de hora de Madrid: una hora inexistente en primavera avanza al siguiente tramo válido; en otoño se conserva la ocurrencia de la hora repetida desde la que se está ajustando.

Debajo de los controles se indican la fecha y el número de trenes estimados de cada tramo. Los estados se distribuyen en columnas y tienen un alto máximo con desplazamiento para conservar espacio para el mapa en móvil. Los vagones tienen una silueta rectangular sencilla con esquinas redondeadas, del color de su línea, inspirada en Mini Metro. Se sitúan sobre el punto de la vía más próximo a la estación y giran con la tangente local del trazado. La ida y la vuelta quedan a lados opuestos de la vía. Cada botón controla también todos los trenes de su línea; «Todas» controla la red completa. Cambiar o reiniciar la hora conserva las líneas ocultas y el encuadre del mapa.

La línea tiene un ancho de referencia visual de **5 metros** y un contorno de 0,75 m por lado. Los vagones utilizan una referencia de **18 × 3,6 m**, un borde de 0,35 m y un hueco de 1 m respecto al trazo. Son proporciones visuales para facilitar la lectura, no medidas de la infraestructura o del material móvil de cada línea.

Estas medidas están en `METRO_DIMENSIONS`, dentro de `config/constants.js`. Se convierten a píxeles con la resolución local de OpenLayers, corrigiendo la distorsión de EPSG:3857 según la latitud. `METRO_VISIBILITY`, en el mismo archivo, limita el ancho de las vías a 1,5–8 px y el de los vagones a 3–9 px: permanecen visibles de lejos y no crecen en exceso de cerca. El borde y el hueco lateral también tienen límites visuales; la separación se calcula a partir de los tamaños dibujados para evitar solapamientos. Los vagones conservan su proporción entre largo y ancho. Las medidas sobre el terreno son constantes únicamente mientras no intervienen estos límites. Los círculos de las estaciones y sus etiquetas conservan su tamaño de interfaz.

Las líneas 7, 9 y 10 mantienen dos servicios independientes: los trenes utilizan únicamente las vías y estaciones de su tramo y no atraviesan los puntos de cambio de tren. Las líneas 6 y 12 incluyen el tramo de cierre de la circular; su orientación utiliza también los vecinos de la estación de origen a través de ese cierre.

Las líneas 3 a 12 y R utilizan el [cuadro general de frecuencias de invierno 26-27.A del CRTM](https://crtm.es/media/rmndt4im/00_intervalos-invierno_26-27a.pdf), consultado el 7 de diciembre de 2026. Se conservan las franjas de laborables, viernes, sábados y domingos/festivos, incluidos los intervalos distintos de los dos andenes de L6 y la regla de viernes festivos de TFM (9B). Las duraciones se aproximan con `LONGITUDTRAMOANTERIOR / VELOCIDADTRAMOANTERIOR × 0,06`, usando los atributos de cada tramo del servicio GeoJSON del CRTM, y se invierten para la vuelta.

Estas nuevas líneas usan el punto medio de cada intervalo, también en las franjas marcadas con asterisco, y una ventana de referencia de salidas de 06:05 a 25:30; el último viaje termina después de completar su recorrido. Son estimaciones por frecuencia: no reproducen las salidas nocturnas exactas, las incorporaciones intermedias de apertura, las fiestas locales adicionales de otros municipios ni las obras y servicios especiales. Los JSON documentan estas aproximaciones y sus fuentes. El GTFS público disponible se descartó por tener un calendario que termina antes de la fecha de consulta.

Las líneas 1 y 2 conservan sus tablas detalladas en `web/data/metro-line-1-timetable.json` y `web/data/metro-line-2-timetable.json`, transcritas de los horarios oficiales del CRTM, edición `26-27.A`, consultados el 7 de diciembre de 2026:

- [Sentido Pinar de Chamartín, 4001H1](https://www.crtm.es/datos_lineas/horarios/4001H1.pdf).
- [Sentido Valdecarros, 4001H2](https://www.crtm.es/datos_lineas/horarios/4001H2.pdf).
- [Línea 2 hacia Cuatro Caminos, 4002H1](https://www.crtm.es/datos_lineas/horarios/4002H1.pdf).
- [Línea 2 hacia Las Rosas, 4002H2](https://www.crtm.es/datos_lineas/horarios/4002H2.pdf).

En la línea 2 se conservan las primeras salidas diferentes de laborables y fines de semana hacia Las Rosas. Sus salidas nocturnas exactas se aplican desde las 23:00, excepto los sábados desde la 01:00; antes se utilizan sus franjas de frecuencia. El último tren parte a la 01:33 de ambas cabeceras y llega a la 01:58. Se conserva el redondeo del PDF que asigna la 01:55 a San Bernardo y Quevedo hacia Cuatro Caminos.

Para las líneas 1 y 2, el cálculo es una estimación por horario, no información en tiempo real:

- De día, las salidas se generan desde las 06:05 usando el punto medio de los rangos de frecuencia publicados. Las incorporaciones desde estaciones intermedias se estiman con las primeras horas de paso del PDF.
- Se utiliza el tiempo relativo entre estaciones de un viaje completo de referencia de cada tabla nocturna. Se aplica también a los viajes diurnos; la duración real puede variar.
- Por la noche se conservan las salidas de cabecera publicadas y se aproximan las horas intermedias con ese viaje de referencia. El último tren utiliza directamente su columna completa de horas por estación.
- Se coloca cada marcador en la última estación con hora de paso menor o igual a la hora del reloj. No se interpola su posición entre estaciones ni se muestran viajes ya finalizados.
- Antes de las 06:00 se utiliza el día de servicio anterior, con sus horarios de viernes, sábado, domingo o festivo. Se tienen en cuenta los cambios de hora de verano e invierno mediante la zona horaria.

Se incluyen los festivos autonómicos y locales de Madrid de 2026 y 2027, publicados por la [Comunidad de Madrid](https://www.comunidad.madrid/empleo/calendario-laboral-comunidad-madrid-municipios), el [calendario autonómico de 2027](https://www.comunidad.madrid/noticias/2026/09/30/comunidad-madrid-aprueba-calendario-laboral-2027-12-festivos-dos-fijaran-ayuntamientos) y el [Ayuntamiento de Madrid](https://sede.madrid.es/portal/site/tramites/menuitem.b4c91589e7f6a5d829da39e5a8a409a0/?numPagina=2&target=texto&vgnextchannel=741d814231ede410VgnVCM1000000b205a0aRCRD&vgnextfmt=pd&vgnextoid=26ed12cc12441a10VgnVCM200000f921e388RCRD). Para otros años se muestra un aviso y no se extrapola el calendario.

Si falla la carga de vías o estaciones de una línea, su fila muestra el aviso y no se dibujan posiciones sin comprobar; la otra línea sigue actualizándose. Las coordenadas proceden de las mismas fuentes oficiales de trazados y estaciones de cada línea; se cargan también cuando la línea o sus círculos están ocultos. Se reutilizan al cambiar la hora, sin repetir la descarga. Si se cambia la hora durante la carga, al terminar se utiliza la última selección. Los horarios se guardan localmente en JSON y se cargan por HTTP, sin nuevas dependencias del navegador.

Las frecuencias, tiempos de referencia y festivos deben revisarse cuando cambien los documentos oficiales. No se modelan retrasos, incidencias, servicios especiales ni cambios estacionales no recogidos en estos datos.

## Estructura

Firebase Hosting utiliza `web/` como raíz pública: contiene la entrada del mapa, sus módulos, estilos, imágenes y datos. La bienvenida original `web/index-firebase.html` se conserva como referencia y se excluye del despliegue.

```text
map/
├── web/
│   ├── index.html          # Entrada del mapa
│   ├── 404.html            # Página de error de Hosting
│   ├── index-firebase.html # Bienvenida original; excluida del despliegue
│   ├── src/
│   │   ├── styles/
│   │   │   ├── main.css        # Única entrada; importa todas las hojas de estilo
│   │   │   ├── base/
│   │   │   │   └── theme.css   # Paleta, tipografía y reglas generales
│   │   │   ├── layout/
│   │   │   │   ├── page.css    # Distribución y alineación de la página
│   │   │   │   └── responsive.css # Adaptación a pantallas estrechas
│   │   │   └── components/
│   │   │       ├── header.css  # Cabecera y título
│   │   │       ├── metro-controls.css # Botones de líneas y control global
│   │   │       ├── metro-clock.css # Reloj, deslizador y botón de reinicio
│   │   │       ├── train-status.css # Fecha y recuento de trenes estimados
│   │   │       ├── map.css     # Marco, filtro del mapa base y controles de zoom
│   │   │       └── attribution.css # Créditos y licencias exteriores
│   │   └── scripts/
│   │       ├── main.js         # Única entrada; importa módulos y coordina el arranque
│   │       ├── config/
│   │       │   └── constants.js # Parámetros visuales, proyecciones y zoom
│   │       ├── loaders/
│   │       │   ├── json.js     # Lectura HTTP de los ficheros JSON
│   │       │   └── openlayers.js # Carga compartida de la biblioteca del mapa
│   │       ├── map/
│   │       │   ├── map.js      # Creación y encuadre del mapa
│   │       │   ├── metro.js    # Fuentes y capas de las líneas
│   │       │   ├── metro-trains.js # Vagones orientados y separados por sentido
│   │       │   ├── metro-track.js  # Posición y tangente local sobre la vía
│   │       │   └── metro-scale.js  # Dimensiones constantes en metros sobre el terreno
│   │       ├── schedule/
│   │       │   ├── clock-time.js # Conversión de horas del reloj a la zona de Madrid
│   │       │   ├── service-time.js # Hora española y calendario del día de servicio
│   │       │   ├── train-schedule.js # Última estación prevista de cada tren
│   │       │   └── frequency-trains.js # Estimaciones por franjas de frecuencia
│   │       └── ui/
│   │           ├── metro-controls.js # Botones de visibilidad de las líneas
│   │           └── metro-clock.js # Hora actual, selección manual y reinicio
│   ├── assets/
│   │   └── images/
│   │       └── metro/          # Logotipos SVG de las líneas de Metro
│   └── data/
│       ├── map-sources.json    # Fuentes cartográficas, límites y líneas de Metro
│       ├── metro-line-1-timetable.json # Horarios de la línea 1 y festivos
│       ├── metro-line-2-timetable.json # Horarios de la línea 2 y festivos
│       └── metro-line-*-timetable.json # Frecuencias y recorridos del resto de tramos
├── firebase.json           # Publica exclusivamente web/
├── package.json            # Módulos ES, pruebas y versión auditada de OpenLayers
├── package-lock.json       # Versiones del árbol auditado
├── .github/                # Workflows, controles de seguridad y Dependabot
└── tests/
    ├── clock-time.test.cjs      # Selección horaria y cambios de hora
    ├── data-loader.test.cjs     # Carga JSON, errores y formato de los datos
    ├── metro-track.test.cjs     # Tangente local y separación de sentidos
    ├── metro-scale.test.cjs     # Escala física constante de vías y vagones
    ├── frequency-trains.test.cjs # Frecuencias, límites y cierre circular
    ├── network-timetables.test.cjs # Cobertura y recorridos de toda la red
    ├── train-schedule.test.cjs  # Fechas, calendario y posiciones de la línea 1
    ├── train-schedule-line-2.test.cjs # Apertura, frecuencias y cierre de la línea 2
    └── security-checks.test.cjs # Controles de bloqueo SAST y versiones auditadas
```

`web/index.html` contiene una sola etiqueta de JavaScript: `web/src/scripts/main.js`, con `defer`. Desde esa entrada se cargan los módulos mediante `import()`, y cada módulo declara sus dependencias con `import` y sus funciones públicas con `export`.

También contiene una sola referencia CSS: `web/src/styles/main.css`. Esta hoja importa con `@import` los estilos de OpenLayers primero y después los de `base`, `layout` y `components`. Los ajustes de `layout/responsive.css` se cargan al final para conservar el comportamiento en móvil.

Los scripts se agrupan por responsabilidad: `config` para constantes técnicas y visuales, `loaders` para cargar recursos, `map` para la cartografía y sus capas, `schedule` para los cálculos horarios y `ui` para los controles. Los ficheros de datos siguen siendo JSON dentro de `web/data/`.

`main.js` lee las fuentes y descarga en paralelo los horarios configurados y OpenLayers antes de crear las capas, los botones, el reloj y el mapa. El campo opcional `timetableUrl` de `metro.lines` habilita los trenes de esa línea y señala su JSON de horarios. `ui/metro-clock.js` comunica la hora elegida a todas las capas de `map/metro-trains.js`, que actualizan sus trenes y estados de forma independiente cuando cambia su última estación prevista. `loaders/openlayers.js` comparte una sola carga de la versión 10.11.0 entre los módulos de representación. Si falla un módulo, la biblioteca o un JSON, se muestra un aviso y no se inicia el visor con recursos incompletos.

Las líneas se configuran en `metro.lines`, dentro de `web/data/map-sources.json`. Las 13 líneas se representan mediante 16 configuraciones, por la separación de las líneas 7, 9 y 10. `map/metro.js` reutiliza las consultas GeoJSON, los créditos y los estilos, y comparte un único estilo de etiquetas y una fuente de estaciones por configuración.
El atributo opcional `lineId` agrupa los tramos bajo el mismo botón; cuando no existe, se utiliza `id`. `metro_.appCreateMetroNetwork` reúne las capas de cada línea y `ui/metro-controls.js` se encarga de su visibilidad. Los controles se crean antes de medir el marco para que el encuadre inicial tenga en cuenta el espacio que ocupan.

## Estética

La interfaz toma como referencia [Mini Metro](https://dinopoloclub.com/press/mini-metro/): fondo claro, tipografía geométrica y controles circulares.
La paleta y la tipografía están en `web/src/styles/base/theme.css`; la distribución y los ajustes de pantalla, en `web/src/styles/layout/`; y la apariencia de cada elemento, en `web/src/styles/components/`. `web/src/styles/main.css` conserva únicamente las importaciones y su orden.

## Convención de funciones

Las funciones propias con nombre llevan el prefijo `app`, tanto si se exportan como si son auxiliares privadas: `appCreateMetroNetwork`, `appMain` o `appShowTime`. Los métodos de las APIs propias también lo usan, como `service.appSetTime(date)`.

Los módulos propios se importan como espacios de nombres con un alias terminado en `_`. Cada llamada entre módulos muestra así su procedencia:

```javascript
import * as metro_ from './map/metro.js';

metro_.appCreateMetroNetwork(config.metro);
```

El arranque conserva sus importaciones dinámicas en paralelo y guarda los módulos completos en alias como `metro_` y `clock_`. Los scripts de Node y sus pruebas siguen la misma convención usando el objeto devuelto por `require`.

Las funciones y métodos externos mantienen sus nombres originales, por ejemplo `document.getElementById(...)` y `openlayers_.ol.proj.getPointResolution(...)`. Las constantes y los datos exportados conservan su nombre; las funciones anónimas y las firmas exigidas por APIs externas no se renombran.

## Comprobaciones

Las pruebas de carga y cálculo se ejecutan con Node.js, sin instalar paquetes:

```powershell
node --test tests/*.test.cjs
```

Las pruebas importan los mismos módulos de la página. `package.json` declara el formato ES y permite ejecutarlas también con el comando de pruebas de npm.

Comprueban la lectura de JSON, los fallos de carga y formato, la hora de Madrid, los cambios de hora, festivos, servicio nocturno, apertura y cierre, última estación del último tren y ausencia de extrapolación para años sin calendario. También verifican que `web/data/` no contenga ficheros de datos JS.

## Seguridad en GitHub Actions

El workflow reutilizable [security.yml](.github/workflows/security.yml) ejecuta dos controles antes del despliegue:

- **SAST:** CodeQL analiza JavaScript con las consultas `security-extended` y publica sus alertas en **Security → Code scanning**. El control de resultados SARIF bloquea hallazgos con severidad de seguridad igual o superior a 7 (altos y críticos), así como errores sin severidad de seguridad. También falla si falta el informe o el análisis está incompleto.
- **SCA:** `npm audit --audit-level=high` consulta vulnerabilidades conocidas del árbol registrado en `package-lock.json`. La versión de OpenLayers se declara en `package.json`; una comprobación exige que el JavaScript y el CSS del CDN usen esa misma versión exacta. Los avisos altos y críticos hacen fallar el job.

Los workflows de producción y de vistas previas dependen de estos dos controles mediante `needs: security`. Un fallo impide ejecutar el despliegue de Firebase. Los jobs de análisis usan permisos limitados y no reciben el secreto de la cuenta de servicio de Firebase. La instalación de npm usa `--ignore-scripts`.

Los análisis se ejecutan al subir cambios a `feature/*` y `features`, en cada PR a través del workflow de vistas previas, y al subir a `main` a través del workflow de producción. También hay una ejecución semanal y otra manual desde Actions. Los avisos de CodeQL por debajo del umbral quedan visibles sin bloquear el despliegue.

[Dependabot](.github/dependabot.yml) propone semanalmente actualizaciones de npm y de las acciones, con PR dirigidas a `features`. Al actualizar OpenLayers hay que mantener sincronizados el manifiesto, el lockfile y ambos enlaces del CDN; las pruebas detectan discrepancias. El navegador sigue cargando OpenLayers desde el CDN y no requiere un paso de compilación.

Para reproducir SCA y las pruebas desde PowerShell:

```powershell
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd test
npm.cmd run security:sca
```

El análisis completo de CodeQL se ejecuta en GitHub Actions. Las pruebas locales verifican el control de resultados SARIF, incluidos los casos de bloqueo y de informe ausente.

## Vista local

Desde PowerShell, en la carpeta del proyecto, inicia un servidor local con Python:

```powershell
python -m http.server 8000 --directory web --bind 127.0.0.1
```

Abre [http://127.0.0.1:8000/](http://127.0.0.1:8000/) en el navegador. Mantén esa terminal abierta y usa `Ctrl+C` para detener el servidor.
La lectura de JSON con `fetch` requiere HTTP: al abrir `web/index.html` directamente como archivo se muestra un aviso para usar el servidor local.

Guarda los cambios y actualiza el navegador para verlos.
Se necesita conexión a Internet para cargar OpenLayers y la cartografía del IGN.
