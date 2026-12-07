// Extremos de todos los recorridos de Metro del CRTM: oeste, sur, este y norte.
const METRO_BOUNDS = [-3.875562117, 40.281632670, -3.447598922, 40.559841808];
// Margen del encuadre inicial para separar los extremos de las líneas del marco.
const MAP_PADDING = 24;

const GEOGRAPHIC_PROJECTION = 'EPSG:4326';
const MAP_PROJECTION = 'EPSG:3857';
const MAX_ZOOM = 20;

// El servicio TMS numera las filas desde abajo; {-y} invierte la fila.
const IGN_TILE_URL = 'https://tms-ign-base.idee.es/1.0.0/IGNBaseGris/{z}/{x}/{-y}.jpeg';

const MAP_ATTRIBUTION = '<a href="https://www.ign.es/">IGN</a> · '
    + '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> '
    + '<a href="https://www.scne.es/">scne.es</a>';

// Servicio y parámetros comunes a las líneas de Metro del CRTM.
const CRTM_METRO_SERVICE = 'https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer';
const CRTM_ATTRIBUTION = '<a href="https://www.crtm.es/">Powered by CRTM</a> '
    + '(<a href="https://www.crtm.es/licencia-de-uso">datos en bruto</a>)';
const METRO_FIELDS = {
    route: 'OBJECTID,IDTRAMO,NUMEROLINEAUSUARIO,SENTIDO,NUMEROORDEN,DENOMINACION,CODIGOESTACION,FECHAACTUAL',
    stations: 'OBJECTID,IDANDEN,CODIGOESTACION,CODIGOANDENCTM,DENOMINACIONESTACION,FECHAACTUAL',
};
const METRO_STYLE = {
    paper: '#f4f2eb',
    ink: '#343331',
    labelFont: '11px "Century Gothic", "Trebuchet MS", sans-serif',
    stationMinZoom: 11,
    labelMinZoom: 13,
};

// Capas y color oficiales de cada tramo de la red de Metro.
const METRO_LINES = [
    { id: '1', color: '#009de3', routeLayerId: 4, stationLayerId: 3 },
    { id: '2', color: '#f54029', routeLayerId: 13, stationLayerId: 12 },
    { id: '3', color: '#ffbc00', routeLayerId: 22, stationLayerId: 21 },
    { id: '4', color: '#be5416', routeLayerId: 31, stationLayerId: 30 },
    { id: '5', color: '#8fd400', routeLayerId: 40, stationLayerId: 39 },
    { id: '6', color: '#706f6e', routeLayerId: 49, stationLayerId: 48 },
    // lineId agrupa los dos tramos operativos bajo un único botón por línea.
    { id: '7a', lineId: '7', color: '#f55c24', routeLayerId: 58, stationLayerId: 57 },
    { id: '7b', lineId: '7', color: '#f55c24', routeLayerId: 61, stationLayerId: 60 },
    { id: '8', color: '#eb6095', routeLayerId: 73, stationLayerId: 72 },
    { id: '9A', lineId: '9', color: '#7b1265', routeLayerId: 82, stationLayerId: 81 },
    { id: '9B', lineId: '9', color: '#7b1265', routeLayerId: 85, stationLayerId: 84 },
    { id: '10a', lineId: '10', color: '#004287', routeLayerId: 97, stationLayerId: 96 },
    { id: '10b', lineId: '10', color: '#004287', routeLayerId: 100, stationLayerId: 99 },
    { id: '11', color: '#009b3a', routeLayerId: 112, stationLayerId: 111 },
    { id: '12', color: '#9c9100', routeLayerId: 121, stationLayerId: 120 },
    { id: 'R', color: '#000000', routeLayerId: 130, stationLayerId: 129 },
];
