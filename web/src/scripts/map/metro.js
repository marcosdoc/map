import { METRO_STYLE } from '../config/constants.js';
import { ol } from '../loaders/openlayers.js';
import { getMetroMapDimensions } from './metro-scale.js';

// Centraliza la consulta GeoJSON, la proyección de origen y los créditos del CRTM.
function createMetroSource(metroSource, layerId, fields, orderBy) {
    const parameters = new URLSearchParams({
        where: '1=1',
        outFields: fields,
        outSR: '4326',
        f: 'geojson',
    });
    if (orderBy) {
        parameters.set('orderByFields', orderBy);
    }

    return new ol.source.Vector({
        url: `${metroSource.url}/${layerId}/query?${parameters}`,
        format: new ol.format.GeoJSON(),
        attributions: metroSource.attribution,
        attributionsCollapsible: false,
    });
}

// Reutiliza la misma estructura de capas para cada configuración de línea.
function createMetroLineLayers(line, metroSource) {
    const routeSource = createMetroSource(metroSource, line.routeLayerId, metroSource.fields.route, 'NUMEROORDEN');
    const stationSource = createMetroSource(metroSource, line.stationLayerId, metroSource.fields.stations);
    const classPrefix = `metro-line-${line.id}`;

    // Comparte los estilos y convierte su anchura física a la resolución de cada vista.
    const routeStyles = [
        new ol.style.Style({
            zIndex: 0,
            stroke: new ol.style.Stroke({ color: METRO_STYLE.paper }),
        }),
        new ol.style.Style({
            zIndex: 1,
            stroke: new ol.style.Stroke({ color: line.color }),
        }),
    ];

    const routeLayer = new ol.layer.Vector({
        className: `${classPrefix}-route`,
        source: routeSource,
        zIndex: 10,
        // El contorno claro mantiene el trazado legible sobre la cartografía.
        style: (feature, resolution) => {
            const center = ol.extent.getCenter(feature.getGeometry().getExtent());
            const dimensions = getMetroMapDimensions(resolution, center);
            routeStyles[0].getStroke().setWidth(dimensions.trackOutlineWidth);
            routeStyles[1].getStroke().setWidth(dimensions.trackWidth);
            return routeStyles;
        },
    });

    const stationLayer = new ol.layer.Vector({
        className: `${classPrefix}-stations`,
        source: stationSource,
        zIndex: 11,
        minZoom: METRO_STYLE.stationMinZoom,
        style: new ol.style.Style({
            image: new ol.style.Circle({
                radius: 4,
                fill: new ol.style.Fill({ color: METRO_STYLE.paper }),
                stroke: new ol.style.Stroke({ color: line.color, width: 2 }),
            }),
        }),
    });

    // Comparte un estilo de texto por línea para evitar objetos nuevos en cada repintado.
    const labelStyle = new ol.style.Style({
        text: new ol.style.Text({
            font: METRO_STYLE.labelFont,
            fill: new ol.style.Fill({ color: METRO_STYLE.ink }),
            stroke: new ol.style.Stroke({ color: METRO_STYLE.paper, width: 3 }),
            offsetX: 10,
            textAlign: 'left',
        }),
    });

    // Los nombres se muestran al acercar y se evitan las etiquetas superpuestas.
    const labelLayer = new ol.layer.Vector({
        className: `${classPrefix}-labels`,
        source: stationSource,
        zIndex: 12,
        minZoom: METRO_STYLE.labelMinZoom,
        declutter: true,
        style: (feature) => {
            labelStyle.getText().setText(feature.get('DENOMINACIONESTACION'));
            return labelStyle;
        },
    });

    return [routeLayer, stationLayer, labelLayer];
}

// Agrupa las capas de todos los tramos que pertenecen a la misma línea pública.
export function createMetroNetwork(metroSource) {
    const network = new Map();
    metroSource.lines.forEach((line) => {
        const id = line.lineId || line.id;
        if (!network.has(id)) {
            network.set(id, { id, color: line.color, attribution: metroSource.attribution, layers: [] });
        }
        network.get(id).layers.push(...createMetroLineLayers(line, metroSource));
    });
    return [...network.values()];
}
