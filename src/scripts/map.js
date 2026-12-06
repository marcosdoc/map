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
            // Conserva los límites norte-sur y permite desplazarse libremente al este y oeste.
            extent: [-Infinity, extent[1], Infinity, extent[3]],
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

// Bloquea el desplazamiento al alejar al máximo, sin desactivar las interacciones de zoom.
function updatePanAvailability(map) {
    const view = map.getView();
    // Espera al final del gesto para no interrumpir un arrastre o un zoom táctil.
    if (view.getInteracting()) {
        return;
    }

    const extent = getMadridExtent();
    const maximumResolution = ol.extent.getHeight(extent) / map.getSize()[1];
    const canPan = view.getResolution() < maximumResolution * (1 - 1e-9);

    map.getInteractions().forEach((interaction) => {
        if (interaction instanceof ol.interaction.DragPan
            || interaction instanceof ol.interaction.KeyboardPan) {
            interaction.setActive(canPan);
        }
    });
}
