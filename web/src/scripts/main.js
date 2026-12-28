// Única entrada del HTML: importa los módulos y coordina el arranque del visor.
async function main() {
    const [
        { loadJsonData },
        { loadOpenLayers },
        { createMap, fitMetro },
        { createMetroNetwork },
        { createMetroTrains },
        { createMetroLineControls },
        { createMetroClock },
    ] = await Promise.all([
        import('./loaders/json.js'),
        import('./loaders/openlayers.js'),
        import('./map/map.js'),
        import('./map/metro.js'),
        import('./map/metro-trains.js'),
        import('./ui/metro-controls.js'),
        import('./ui/metro-clock.js'),
    ]);
    const sources = await loadJsonData('./data/map-sources.json');
    const scheduledLines = sources.metro.lines.filter((line) => line.timetableUrl);
    // Los horarios configurados y la biblioteca del mapa se descargan en paralelo.
    const [timetables] = await Promise.all([
        Promise.all(scheduledLines.map((line) => loadJsonData(line.timetableUrl))),
        loadOpenLayers(),
    ]);
    const metroLines = createMetroNetwork(sources.metro);
    const status = document.getElementById('metro-train-status');
    const trains = scheduledLines.map((config, index) => {
        const line = metroLines.find((item) => item.id === (config.lineId || config.id));
        // Los tramos comparten botón, pero cada servicio usa solo sus vías y estaciones.
        const segment = {
            ...line,
            id: config.id,
            layers: line.layers.filter((layer) => layer.getClassName().startsWith(`metro-line-${config.id}-`)),
        };
        const item = document.createElement('span');
        item.id = `metro-line-${config.id}-train-status`;
        status.append(item);
        const service = createMetroTrains(segment, timetables[index], item.id);
        line.layers.push(service.layer);
        return service;
    });
    // Prepara los controles antes de medir el espacio disponible para el mapa.
    createMetroLineControls('metro-line-controls', metroLines);
    createMetroClock('metro-time-controls', timetables[0].timeZone, (date) => {
        trains.forEach((service) => service.setTime(date));
    });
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
