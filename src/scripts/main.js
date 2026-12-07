// Única entrada del HTML: importa los módulos y coordina el arranque del visor.
async function main() {
    // Conserva la hora de recarga aunque los JSON o la cartografía tarden en descargarse.
    const loadedAt = new Date(performance.timeOrigin);
    const [
        { loadJsonData },
        { loadOpenLayers },
        { createMap, fitMetro },
        { createMetroNetwork },
        { createMetroTrainLayer },
        { createMetroLineControls },
    ] = await Promise.all([
        import('./loaders/json.js'),
        import('./loaders/openlayers.js'),
        import('./map/map.js'),
        import('./map/metro.js'),
        import('./map/metro-trains.js'),
        import('./ui/metro-controls.js'),
    ]);
    // Los datos y la biblioteca del mapa se descargan en paralelo.
    const [sources, timetable] = await Promise.all([
        loadJsonData('./data/map-sources.json'),
        loadJsonData('./data/metro-line-1-timetable.json'),
        loadOpenLayers(),
    ]);
    const metroLines = createMetroNetwork(sources.metro);
    const line1 = metroLines.find((line) => line.id === '1');
    line1.layers.push(createMetroTrainLayer(line1, timetable, loadedAt, 'metro-train-status'));
    // Prepara los controles antes de medir el espacio disponible para el mapa.
    createMetroLineControls('metro-line-controls', metroLines);
    const map = createMap('map', sources);
    metroLines.forEach((line) => {
        map.getLayers().extend(line.layers);
    });
    fitMetro(map, sources.metroBounds);

    // Reajusta el encuadre cuando cambia el tamaño de la ventana o su orientación.
    map.on('change:size', () => fitMetro(map, sources.metroBounds));
}

main().catch((error) => {
    document.getElementById('metro-train-status').textContent = location.protocol === 'file:'
        ? 'Abre esta página desde un servidor local para cargar los datos JSON.'
        : 'No se ha podido iniciar el mapa. Comprueba la conexión y recarga la página.';
    console.error('Error al iniciar el mapa:', error);
});
