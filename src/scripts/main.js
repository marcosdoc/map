// Inicia el visor solo después de cargar las fuentes y los horarios JSON.
async function main() {
    // Conserva la hora de recarga aunque los JSON o la cartografía tarden en descargarse.
    const loadedAt = new Date(performance.timeOrigin);
    const [sources, timetable] = await Promise.all([
        loadJsonData('./data/map-sources.json'),
        loadJsonData('./data/metro-line-1-timetable.json'),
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
        : 'No se han podido cargar los datos del mapa. Recarga la página.';
    console.error('Error al iniciar el mapa:', error);
});
