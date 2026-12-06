# Mapa de la CAM

Página web para mostrar el mapa de la Comunidad de Madrid con cartografía base del IGN.

## Cartografía base

- Capa elegida: `IGNBaseGris` (Mapa Base de España del IGN en escala de grises).
- Servicio de teselas utilizado: `https://tms-ign-base.idee.es/1.0.0/IGNBaseGris/{z}/{x}/{-y}.jpeg`.
- Servicio WMTS: https://www.ign.es/wmts/ign-base
- Fuente: [Servicios oficiales del IGN](https://www.ign.es/web/ide-area-nodo-ide-ign).

El visor utiliza OpenLayers 10.11.0, cargado desde jsDelivr. Permite ampliar y desplazar el mapa.

La vista inicial encuadra toda la Comunidad de Madrid y se reajusta al cambiar el tamaño de la ventana.
El encuadre usa las coordenadas del [servicio de unidades administrativas de IDEM](https://idem.comunidad.madrid/geoidem/UnidadesAdministrativas/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities), redondeadas hacia fuera.

El desplazamiento queda limitado a ese encuadre rectangular. El zoom permite acercarse hasta el nivel 20 y alejarse hasta ver toda la comunidad, con un límite que se adapta al tamaño de la pantalla.
La rotación está desactivada. Según las proporciones de la pantalla, pueden verse zonas vecinas alrededor del encuadre al mostrar la comunidad completa.

Los créditos del IGN y la atribución `CC BY 4.0 scne.es` permanecen visibles en el mapa, con enlaces al productor y a la licencia.

## Estructura

```text
map/
├── index.html              # Entrada de la página
├── src/
│   ├── styles/
│   │   └── main.css        # Estilos
│   └── scripts/
│       └── main.js         # Código JavaScript
├── assets/
│   └── images/             # Imágenes e iconos
└── data/                   # Datos geográficos y otros datos del mapa
```

Los archivos `.gitkeep` contienen un espacio como reserva.
Los archivos `.gitkeep` permiten incluir en Git las carpetas que aún no tienen contenido.

## Vista local

Abre `index.html` en el navegador. Desde PowerShell, en la carpeta del proyecto:

```powershell
Start-Process .\index.html
```

Guarda los cambios y actualiza el navegador para verlos.
Se necesita conexión a Internet para cargar OpenLayers y la cartografía del IGN.
