// Inicia el mapa una vez cargados OpenLayers, las constantes y las funciones.
// timeOrigin conserva la hora de recarga aunque la cartografía tarde en descargarse.
const loadedAt = new Date(performance.timeOrigin);
const metroLines = createMetroNetwork(METRO_LINES);
const line1 = metroLines.find((line) => line.id === '1');
line1.layers.push(createMetroTrainLayer(line1, LINE_1_TIMETABLE, loadedAt, 'metro-train-status'));
// Prepara los botones antes de medir el espacio disponible para el mapa.
createMetroLineControls('metro-line-controls', metroLines);
const map = createMap('map');
metroLines.forEach((line) => {
    map.getLayers().extend(line.layers);
});
fitMetro(map);

// Reajusta el encuadre cuando cambia el tamaño de la ventana o su orientación.
map.on('change:size', () => fitMetro(map));
