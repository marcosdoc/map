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

// Capas oficiales del CRTM para el sentido Pinar de Chamartín–Valdecarros.
const CRTM_METRO_SERVICE = 'https://services5.arcgis.com/UxADft6QPcvFyDU1/arcgis/rest/services/M4_Lineas/FeatureServer';
const METRO_LINE_1 = {
    color: '#009de3',
    routeUrl: CRTM_METRO_SERVICE + '/4/query?where=1%3D1'
        + '&outFields=OBJECTID,IDTRAMO,NUMEROLINEAUSUARIO,SENTIDO,NUMEROORDEN,DENOMINACION,CODIGOESTACION,FECHAACTUAL'
        + '&orderByFields=NUMEROORDEN&outSR=4326&f=geojson',
    stationsUrl: CRTM_METRO_SERVICE + '/3/query?where=1%3D1'
        + '&outFields=OBJECTID,IDANDEN,CODIGOESTACION,CODIGOANDENCTM,DENOMINACIONESTACION,FECHAACTUAL'
        + '&outSR=4326&f=geojson',
    attribution: '<a href="https://www.crtm.es/">Powered by CRTM</a> '
        + '(<a href="https://www.crtm.es/licencia-de-uso">datos en bruto</a>)',
};
