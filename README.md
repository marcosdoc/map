# Mapa de la CAM

Página web para mostrar el mapa de la Comunidad de Madrid con cartografía base del IGN.

## Cartografía base

- Capa elegida: `IGNBaseTodo` (Mapa Base de España del IGN).
- Servicio de teselas utilizado: `https://tms-ign-base.idee.es/1.0.0/IGNBaseTodo/{z}/{x}/{-y}.jpeg`.
- Servicio WMTS: https://www.ign.es/wmts/ign-base
- Fuente: [Servicios oficiales del IGN](https://www.ign.es/web/ide-area-nodo-ide-ign).

El visor utiliza OpenLayers 10.11.0, cargado desde jsDelivr. Permite ampliar y desplazar el mapa.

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
