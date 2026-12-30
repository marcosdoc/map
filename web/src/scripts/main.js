// Única entrada del HTML: importa los módulos y coordina el arranque del visor.
async function appMain() {
    const [
        json_,
        openlayers_,
        map_,
        metro_,
        trains_,
        controls_,
        clock_,
    ] = await Promise.all([
        import('./loaders/json.js'),
        import('./loaders/openlayers.js'),
        import('./map/map.js'),
        import('./map/metro.js'),
        import('./map/metro-trains.js'),
        import('./ui/metro-controls.js'),
        import('./ui/metro-clock.js'),
    ]);
    const sources = await json_.appLoadJsonData('./data/map-sources.json');
    const scheduledLines = sources.metro.lines.filter((line) => line.timetableUrl);
    // Los horarios configurados y la biblioteca del mapa se descargan en paralelo.
    const [timetables] = await Promise.all([
        Promise.all(scheduledLines.map((line) => json_.appLoadJsonData(line.timetableUrl))),
        openlayers_.appLoadOpenLayers(),
    ]);
    const metroLines = metro_.appCreateMetroNetwork(sources.metro);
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
        const service = trains_.appCreateMetroTrains(segment, timetables[index], item.id);
        line.layers.push(service.layer);
        return service;
    });
    // Prepara los controles antes de medir el espacio disponible para el mapa.
    controls_.appCreateMetroLineControls('metro-line-controls', metroLines);
    clock_.appCreateMetroClock('metro-time-controls', timetables[0].timeZone, (date) => {
        trains.forEach((service) => service.appSetTime(date));
    });
    const map = map_.appCreateMap('map', sources);
    metroLines.forEach((line) => {
        map.getLayers().extend(line.layers);
    });
    map_.appFitMetro(map, sources.metroBounds);

    // Reajusta el encuadre cuando cambia el tamaño de la ventana o su orientación.
    map.on('change:size', () => map_.appFitMetro(map, sources.metroBounds));
}

appMain().catch((error) => {
    document.getElementById('metro-train-status').textContent = location.protocol === 'file:'
        ? 'Abre esta página desde un servidor local para cargar los datos JSON.'
        : 'No se ha podido iniciar el mapa. Comprueba la conexión y recarga la página.';
    console.error('Error al iniciar el mapa:', error);
});
