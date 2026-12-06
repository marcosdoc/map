// Inicia el mapa una vez cargados OpenLayers, las constantes y las funciones.
const map = createMap('map');
fitMadrid(map);
updatePanAvailability(map);

// Activa o bloquea el desplazamiento según el nivel de zoom actual.
map.getView().on('change:resolution', () => updatePanAvailability(map));
map.on('moveend', () => updatePanAvailability(map));

// Reajusta el encuadre cuando cambia el tamaño de la ventana o su orientación.
map.on('change:size', () => {
    fitMadrid(map);
    updatePanAvailability(map);
});
