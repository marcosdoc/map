// Convierte los extremos geográficos a la proyección utilizada por el visor.
function getMadridExtent() {
    return ol.proj.transformExtent(MADRID_BOUNDS, GEOGRAPHIC_PROJECTION, MAP_PROJECTION);
}

// Crea el visor con la cartografía oficial y los límites de navegación de Madrid.
function createMap(target) {
    const extent = getMadridExtent();

    return new ol.Map({
        target,
        // Permite arrastrar y usar la rueda sin enfocar antes el contenedor.
        interactions: ol.interaction.defaults.defaults({ onFocusOnly: false }),
        layers: [
            new ol.layer.Tile({
                // Recorta la cartografía en los cuatro extremos oficiales.
                extent,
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
            // Limita la navegación al encuadre de Madrid sin rebote en los bordes.
            extent,
            projection: MAP_PROJECTION,
            showFullExtent: true,
            smoothExtentConstraint: false,
            smoothResolutionConstraint: false,
            enableRotation: false,
            maxZoom: MAX_ZOOM,
        }),
    });
}

// Muestra toda la comunidad dentro de los límites de navegación.
function fitMadrid(map) {
    map.getView().fit(getMadridExtent());
}
