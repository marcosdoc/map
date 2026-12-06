// OpenLayers se carga desde index.html antes de ejecutar este archivo.
// Encuadre de IDEM redondeado hacia fuera: oeste, sur, este y norte.
const madridExtent = ol.proj.transformExtent(
    [-4.61, 39.87, -3.05, 41.17],
    'EPSG:4326',
    'EPSG:3857',
);

const map = new ol.Map({
    target: 'map',
    // Permite arrastrar y usar la rueda sin enfocar antes el contenedor.
    interactions: ol.interaction.defaults.defaults({ onFocusOnly: false }),
    layers: [
        new ol.layer.Tile({
            source: new ol.source.XYZ({
                // El servicio TMS numera las filas desde abajo; {-y} invierte la fila.
                url: 'https://tms-ign-base.idee.es/1.0.0/IGNBaseTodo/{z}/{x}/{-y}.jpeg',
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
        maxZoom: 20,
    }),
});

// Muestra toda la comunidad y deja margen para los controles y los créditos.
function fitMadrid() {
    map.getView().fit(madridExtent, {
        padding: [24, 24, 40, 24],
    });
}

fitMadrid();
// Reajusta el encuadre cuando cambia el tamaño de la ventana o su orientación.
map.on('change:size', fitMadrid);
