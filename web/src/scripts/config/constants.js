// Margen del encuadre inicial para separar los extremos de las líneas del marco.
export const MAP_PADDING = 24;

export const GEOGRAPHIC_PROJECTION = 'EPSG:4326';
export const MAP_PROJECTION = 'EPSG:3857';
export const MAX_ZOOM = 20;

// Referencias visuales en metros, equilibradas para distinguir vía, borde y vagón.
export const METRO_DIMENSIONS = {
    trackWidth: 5,     // Ancho en metros
    trackBorder: 0.75, // Grosor del borde
    trainLength: 18,   // Largo del vagón
    trainWidth: 3.6,   // Ancho
    trainBorder: 0.35, // Grosor del borde
    trainGap: 1,       // Separación respecto a la vía
};

// Límites de dibujo en píxeles: legibles de lejos y contenidos al acercarse.
export const METRO_VISIBILITY = {
    minTrackWidthPixels: 1.5,
    maxTrackWidthPixels: 8,
    minTrainWidthPixels: 3,
    maxTrainWidthPixels: 9,
    minBorderPixels: 0.4,
    maxBorderPixels: 1.25,
    minGapPixels: 1,
    maxGapPixels: 2.5,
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
