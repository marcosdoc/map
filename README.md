# Mapa de la CAM

Página web para mostrar el mapa de la Comunidad de Madrid con cartografía base del IGN.

## Cartografía base

- Capa elegida: `IGNBaseGris` (Mapa Base de España del IGN en escala de grises).
- Servicio de teselas utilizado: `https://tms-ign-base.idee.es/1.0.0/IGNBaseGris/{z}/{x}/{-y}.jpeg`.
- Servicio WMTS: https://www.ign.es/wmts/ign-base
- Fuente: [Servicios oficiales del IGN](https://www.ign.es/web/ide-area-nodo-ide-ign).

El visor utiliza OpenLayers 10.11.0, cargado desde jsDelivr. Permite ampliar y desplazar el mapa.

La vista inicial se centra en Madrid y ajusta su altura a los extremos norte y sur de la comunidad; se reajusta al cambiar el tamaño de la ventana.
El encuadre se calcula a partir de los vértices de la [geometría oficial de la Comunidad de Madrid del IGN](https://api-features.ign.es/collections/administrativeunit/items/1174523?f=json), con código administrativo `34130000000`.

Los cuatro extremos, expresados en grados de longitud y latitud, son:

- Oeste: `-4.579076175`.
- Sur: `39.884719334`.
- Este: `-3.052983314`.
- Norte: `41.165844755`.

El desplazamiento horizontal se bloquea al alejar el mapa al máximo y se vuelve a activar al acercarlo. El bloqueo se aplica al arrastre con ratón o con gestos táctiles y a las flechas del teclado; los controles de zoom siguen disponibles.
Al acercar el mapa, el desplazamiento no tiene límites al este y oeste, y conserva los límites norte y sur de la comunidad. El zoom permite acercarse hasta el nivel 20; el alejamiento máximo se adapta a la altura del marco para respetar esos límites verticales.
La rotación está desactivada. El mapa se presenta centrado bajo el título, con márgenes y un marco visible. La cartografía ocupa todo el marco, sin recorte horizontal. En pantallas estrechas se puede desplazar el mapa horizontalmente para ver toda la región.

Los créditos del IGN y la atribución `CC BY 4.0 scne.es` permanecen visibles en el mapa, con enlaces al productor y a la licencia.

## Estructura

```text
map/
├── index.html              # Entrada de la página
├── src/
│   ├── styles/
│   │   ├── main.css        # Distribución de la página
│   │   └── theme.css       # Estética y apariencia de los controles
│   └── scripts/
│       ├── constants.js    # Coordenadas, proyecciones y parámetros de la cartografía
│       ├── map.js          # Funciones para crear y encuadrar el mapa
│       └── main.js         # Ejecución principal y conexión de eventos
├── assets/
│   └── images/             # Imágenes e iconos
└── data/                   # Datos geográficos y otros datos del mapa
```

Los archivos `.gitkeep` contienen un espacio como reserva.
Los archivos `.gitkeep` permiten incluir en Git las carpetas que aún no tienen contenido.

`index.html` carga OpenLayers, las constantes, las funciones del mapa y la ejecución principal, en ese orden, mediante scripts con `defer`.

## Estética

La interfaz toma como referencia [Mini Metro](https://dinopoloclub.com/press/mini-metro/): fondo claro, tipografía geométrica y controles circulares.
Los estilos visuales están en `src/styles/theme.css` y la distribución del marco, en `src/styles/main.css`.

## Vista local

Abre `index.html` en el navegador. Desde PowerShell, en la carpeta del proyecto:

```powershell
Start-Process .\index.html
```

Guarda los cambios y actualiza el navegador para verlos.
Se necesita conexión a Internet para cargar OpenLayers y la cartografía del IGN.
