// Inicia el mapa una vez cargados OpenLayers, las constantes y las funciones.
const map = createMap('map');
METRO_LINES.forEach((line) => {
    map.getLayers().extend(createMetroLineLayers(line));
});
fitMadrid(map);

// Reajusta el encuadre cuando cambia el tamaño de la ventana o su orientación.
map.on('change:size', () => fitMadrid(map));
