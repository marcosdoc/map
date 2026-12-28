import { GEOGRAPHIC_PROJECTION, MAP_PROJECTION, MAP_PADDING, MAX_ZOOM } from '../config/constants.js';
import { ol } from '../loaders/openlayers.js';

// Convierte los extremos geográficos a la proyección utilizada por el visor.
function getMetroExtent(bounds) {
    return ol.proj.transformExtent(bounds, GEOGRAPHIC_PROJECTION, MAP_PROJECTION);
}

// Crea el visor con la cartografía oficial y los límites de navegación del Metro.
export function createMap(target, sources) {
    const extent = getMetroExtent(sources.metroBounds);
    const element = document.getElementById(target);
    // Ajusta ambas dimensiones para que toda la red quepa también en pantallas estrechas.
    const resolution = Math.max(
        ol.extent.getWidth(extent) / (element.clientWidth - 2 * MAP_PADDING),
        ol.extent.getHeight(extent) / (element.clientHeight - 2 * MAP_PADDING),
    );
    const center = ol.extent.getCenter(extent);
    const halfWidth = element.clientWidth * resolution / 2;
    const halfHeight = element.clientHeight * resolution / 2;

    // Fija los límites al encuadre visible al iniciar la página.
    const navigationExtent = [
        center[0] - halfWidth, center[1] - halfHeight,
        center[0] + halfWidth, center[1] + halfHeight,
    ];

    return new ol.Map({
        target,
        // Muestra los créditos en el pie de página, fuera del marco del mapa.
        controls: ol.control.defaults.defaults({
            attributionOptions: { target: 'map-attribution' },
        }),
        // Permite arrastrar y usar la rueda sin enfocar antes el contenedor.
        interactions: ol.interaction.defaults.defaults({ onFocusOnly: false }),
        layers: [
            new ol.layer.Tile({
                className: 'basemap-layer',
                source: new ol.source.XYZ({
                    url: sources.baseMap.tileUrl,
                    maxZoom: MAX_ZOOM,
                    crossOrigin: 'anonymous',
                    attributions: sources.baseMap.attribution,
                    // Mantiene visibles los créditos de la cartografía.
                    attributionsCollapsible: false,
                }),
            }),
        ],
        view: new ol.View({
            // OpenLayers limita el desplazamiento y el zoom dentro del encuadre inicial.
            extent: navigationExtent,
            projection: MAP_PROJECTION,
            // Conserva toda la red visible aunque cambie la proporción del marco.
            showFullExtent: true,
            smoothExtentConstraint: false,
            smoothResolutionConstraint: false,
            enableRotation: false,
            maxZoom: MAX_ZOOM,
        }),
    });
}

// Centra la vista en la red completa de Metro con un margen respecto al marco.
export function fitMetro(map, bounds) {
    map.getView().fit(getMetroExtent(bounds), { padding: Array(4).fill(MAP_PADDING) });
}
