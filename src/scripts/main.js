// Inicia el mapa una vez cargados OpenLayers, las constantes y las funciones.
const map = createMap('map');
map.getLayers().extend(createMetroLine1Layers());
fitMadrid(map);

// Reajusta el encuadre cuando cambia el tamaño de la ventana o su orientación.
map.on('change:size', () => fitMadrid(map));
