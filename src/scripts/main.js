// OpenLayers se carga desde index.html antes de ejecutar este archivo.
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
                attributions: '<a href="https://www.scne.es/">CC BY 4.0 scne.es</a>',
                // Mantiene visibles los créditos de la cartografía.
                attributionsCollapsible: false,
            }),
        }),
    ],
    view: new ol.View({
        // Convierte longitud y latitud a EPSG:3857, la proyección del visor.
        center: ol.proj.fromLonLat([-3.7038, 40.4168]),
        zoom: 9,
        maxZoom: 20,
    }),
});
