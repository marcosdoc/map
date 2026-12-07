// Inicia el mapa una vez cargados OpenLayers, las constantes y las funciones.
const metroLines = createMetroNetwork(METRO_LINES);
// Prepara los botones antes de medir el espacio disponible para el mapa.
createMetroLineControls('metro-line-controls', metroLines);
const map = createMap('map');
metroLines.forEach((line) => {
    map.getLayers().extend(line.layers);
});
fitMetro(map);

// Reajusta el encuadre cuando cambia el tamaño de la ventana o su orientación.
map.on('change:size', () => fitMetro(map));
