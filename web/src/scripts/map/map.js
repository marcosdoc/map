import * as constants_ from '../config/constants.js';
import * as openlayers_ from '../loaders/openlayers.js';

// Convierte los extremos geográficos a la proyección utilizada por el visor.
function appGetMetroExtent(bounds) {
    return openlayers_.ol.proj.transformExtent(bounds, constants_.GEOGRAPHIC_PROJECTION, constants_.MAP_PROJECTION);
}

// Crea el visor con la cartografía oficial y los límites de navegación del Metro.
export function appCreateMap(target, sources) {
    const extent = appGetMetroExtent(sources.metroBounds);
    const element = document.getElementById(target);
    // Ajusta ambas dimensiones para que toda la red quepa también en pantallas estrechas.
    const resolution = Math.max(
        openlayers_.ol.extent.getWidth(extent) / (element.clientWidth - 2 * constants_.MAP_PADDING),
        openlayers_.ol.extent.getHeight(extent) / (element.clientHeight - 2 * constants_.MAP_PADDING),
    );
    const center = openlayers_.ol.extent.getCenter(extent);
    const halfWidth = element.clientWidth * resolution / 2;
    const halfHeight = element.clientHeight * resolution / 2;

    // Fija los límites al encuadre visible al iniciar la página.
    const navigationExtent = [
        center[0] - halfWidth, center[1] - halfHeight,
        center[0] + halfWidth, center[1] + halfHeight,
    ];

    return new openlayers_.ol.Map({
        target,
        // Muestra los créditos en el pie de página, fuera del marco del mapa.
        controls: openlayers_.ol.control.defaults.defaults({
            attributionOptions: { target: 'map-attribution' },
        }),
        // Permite arrastrar y usar la rueda sin enfocar antes el contenedor.
        interactions: openlayers_.ol.interaction.defaults.defaults({ onFocusOnly: false }),
        layers: [
            new openlayers_.ol.layer.Tile({
                className: 'basemap-layer',
                source: new openlayers_.ol.source.XYZ({
                    url: sources.baseMap.tileUrl,
                    maxZoom: constants_.MAX_ZOOM,
                    crossOrigin: 'anonymous',
                    attributions: sources.baseMap.attribution,
                    // Mantiene visibles los créditos de la cartografía.
                    attributionsCollapsible: false,
                }),
            }),
        ],
        view: new openlayers_.ol.View({
            // OpenLayers limita el desplazamiento y el zoom dentro del encuadre inicial.
            extent: navigationExtent,
            projection: constants_.MAP_PROJECTION,
            // Conserva toda la red visible aunque cambie la proporción del marco.
            showFullExtent: true,
            smoothExtentConstraint: false,
            smoothResolutionConstraint: false,
            enableRotation: false,
            maxZoom: constants_.MAX_ZOOM,
        }),
    });
}

// Centra la vista en la red completa de Metro con un margen respecto al marco.
export function appFitMetro(map, bounds) {
    map.getView().fit(appGetMetroExtent(bounds), { padding: Array(4).fill(constants_.MAP_PADDING) });
}
