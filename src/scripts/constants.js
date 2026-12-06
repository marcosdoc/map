// Extremos de la geometría oficial del IGN: oeste, sur, este y norte.
const MADRID_BOUNDS = [-4.579076175, 39.884719334, -3.052983314, 41.165844755];

const GEOGRAPHIC_PROJECTION = 'EPSG:4326';
const MAP_PROJECTION = 'EPSG:3857';
const MAX_ZOOM = 20;

// El servicio TMS numera las filas desde abajo; {-y} invierte la fila.
const IGN_TILE_URL = 'https://tms-ign-base.idee.es/1.0.0/IGNBaseGris/{z}/{x}/{-y}.jpeg';

const MAP_ATTRIBUTION = '<a href="https://www.ign.es/">IGN</a> · '
    + '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> '
    + '<a href="https://www.scne.es/">scne.es</a>';
