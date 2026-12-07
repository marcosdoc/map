// Margen del encuadre inicial para separar los extremos de las líneas del marco.
export const MAP_PADDING = 24;

export const GEOGRAPHIC_PROJECTION = 'EPSG:4326';
export const MAP_PROJECTION = 'EPSG:3857';
export const MAX_ZOOM = 20;

// Referencias visuales en metros: 4 m para la línea, aproximando un andén.
export const METRO_DIMENSIONS = {
    trackWidth: 4,
    trackBorder: 0.4,
    trainLength: 16,
    trainWidth: 2.4,
    trainBorder: 0.2,
    trainGap: 0.4,
};

// Resolución del SVG de referencia; su escala en el mapa se calcula en metros.
export const METRO_ICON_PIXELS_PER_METER = 10;

// Los parámetros visuales y técnicos se mantienen separados de los datos de data/.
export const METRO_STYLE = {
    paper: '#f4f2eb',
    ink: '#343331',
    labelFont: '11px "Century Gothic", "Trebuchet MS", sans-serif',
    stationMinZoom: 11,
    labelMinZoom: 13,
};
