// OpenLayers se carga desde index.html antes de ejecutar este archivo.
// Extremos de la geometría oficial del IGN: oeste, sur, este y norte.
const madridExtent = ol.proj.transformExtent(
    [-4.579076175, 39.884719334, -3.052983314, 41.165844755],
    'EPSG:4326',
    'EPSG:3857',
);

// Ajusta la proporción del contenedor para mostrar los cuatro extremos sin deformarlos.
document.getElementById('map').style.setProperty(
    '--map-aspect-ratio',
    ol.extent.getWidth(madridExtent) / ol.extent.getHeight(madridExtent),
);

const map = new ol.Map({
    target: 'map',
    // Permite arrastrar y usar la rueda sin enfocar antes el contenedor.
    interactions: ol.interaction.defaults.defaults({ onFocusOnly: false }),
    layers: [
        new ol.layer.Tile({
            // Recorta la cartografía en los cuatro extremos oficiales.
            extent: madridExtent,
            source: new ol.source.XYZ({
                // El servicio TMS numera las filas desde abajo; {-y} invierte la fila.
                url: 'https://tms-ign-base.idee.es/1.0.0/IGNBaseGris/{z}/{x}/{-y}.jpeg',
                maxZoom: 20,
                crossOrigin: 'anonymous',
                attributions: '<a href="https://www.ign.es/">IGN</a> · '
                    + '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> '
                    + '<a href="https://www.scne.es/">scne.es</a>',
                // Mantiene visibles los créditos de la cartografía.
                attributionsCollapsible: false,
            }),
        }),
    ],
    view: new ol.View({
        // Limita la navegación al encuadre de Madrid sin rebote en los bordes.
        extent: madridExtent,
        showFullExtent: true,
        smoothExtentConstraint: false,
        smoothResolutionConstraint: false,
        enableRotation: false,
        maxZoom: 20,
    }),
});

// Muestra toda la comunidad dentro de los límites de navegación.
function fitMadrid() {
    map.getView().fit(madridExtent);
}

fitMadrid();
// Reajusta el encuadre cuando cambia el tamaño de la ventana o su orientación.
map.on('change:size', fitMadrid);
