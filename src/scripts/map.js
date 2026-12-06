// Convierte los extremos geográficos a la proyección utilizada por el visor.
function getMadridExtent() {
    return ol.proj.transformExtent(MADRID_BOUNDS, GEOGRAPHIC_PROJECTION, MAP_PROJECTION);
}

// Crea el visor con la cartografía oficial y los límites de navegación de Madrid.
function createMap(target) {
    const extent = getMadridExtent();
    const element = document.getElementById(target);
    const resolution = ol.extent.getHeight(extent) / element.clientHeight;
    const centerX = ol.extent.getCenter(extent)[0];
    const halfWidth = element.clientWidth * resolution / 2;

    // Fija los límites al encuadre visible al iniciar la página.
    const navigationExtent = [centerX - halfWidth, extent[1], centerX + halfWidth, extent[3]];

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
                    url: IGN_TILE_URL,
                    maxZoom: MAX_ZOOM,
                    crossOrigin: 'anonymous',
                    attributions: MAP_ATTRIBUTION,
                    // Mantiene visibles los créditos de la cartografía.
                    attributionsCollapsible: false,
                }),
            }),
        ],
        view: new ol.View({
            // OpenLayers limita el desplazamiento y el zoom dentro del encuadre inicial.
            extent: navigationExtent,
            projection: MAP_PROJECTION,
            // El alejamiento máximo mantiene los bordes norte y sur dentro del marco.
            showFullExtent: false,
            smoothExtentConstraint: false,
            smoothResolutionConstraint: false,
            enableRotation: false,
            maxZoom: MAX_ZOOM,
        }),
    });
}

// Centra la vista en Madrid y ajusta el zoom a los límites norte-sur.
function fitMadrid(map) {
    map.getView().fit(getMadridExtent());
}
