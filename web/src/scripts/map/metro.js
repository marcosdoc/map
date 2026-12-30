import * as constants_ from '../config/constants.js';
import * as openlayers_ from '../loaders/openlayers.js';
import * as scale_ from './metro-scale.js';

// Centraliza la consulta GeoJSON, la proyección de origen y los créditos del CRTM.
function appCreateMetroSource(metroSource, layerId, fields, orderBy) {
    const parameters = new URLSearchParams({
        where: '1=1',
        outFields: fields,
        outSR: '4326',
        f: 'geojson',
    });
    if (orderBy) {
        parameters.set('orderByFields', orderBy);
    }

    return new openlayers_.ol.source.Vector({
        url: `${metroSource.url}/${layerId}/query?${parameters}`,
        format: new openlayers_.ol.format.GeoJSON(),
        attributions: metroSource.attribution,
        attributionsCollapsible: false,
    });
}

// Reutiliza la misma estructura de capas para cada configuración de línea.
function appCreateMetroLineLayers(line, metroSource) {
    const routeSource = appCreateMetroSource(metroSource, line.routeLayerId, metroSource.fields.route, 'NUMEROORDEN');
    const stationSource = appCreateMetroSource(metroSource, line.stationLayerId, metroSource.fields.stations);
    const classPrefix = `metro-line-${line.id}`;

    // Comparte los estilos y convierte su anchura física a la resolución de cada vista.
    const routeStyles = [
        new openlayers_.ol.style.Style({
            zIndex: 0,
            stroke: new openlayers_.ol.style.Stroke({ color: constants_.METRO_STYLE.paper }),
        }),
        new openlayers_.ol.style.Style({
            zIndex: 1,
            stroke: new openlayers_.ol.style.Stroke({ color: line.color }),
        }),
    ];

    const routeLayer = new openlayers_.ol.layer.Vector({
        className: `${classPrefix}-route`,
        source: routeSource,
        zIndex: 10,
        // El contorno claro mantiene el trazado legible sobre la cartografía.
        style: (feature, resolution) => {
            const center = openlayers_.ol.extent.getCenter(feature.getGeometry().getExtent());
            const dimensions = scale_.appGetMetroMapDimensions(resolution, center);
            routeStyles[0].getStroke().setWidth(dimensions.trackOutlineWidth);
            routeStyles[1].getStroke().setWidth(dimensions.trackWidth);
            return routeStyles;
        },
    });

    const stationLayer = new openlayers_.ol.layer.Vector({
        className: `${classPrefix}-stations`,
        source: stationSource,
        zIndex: 11,
        minZoom: constants_.METRO_STYLE.stationMinZoom,
        style: new openlayers_.ol.style.Style({
            image: new openlayers_.ol.style.Circle({
                radius: 4,
                fill: new openlayers_.ol.style.Fill({ color: constants_.METRO_STYLE.paper }),
                stroke: new openlayers_.ol.style.Stroke({ color: line.color, width: 2 }),
            }),
        }),
    });

    // Comparte un estilo de texto por línea para evitar objetos nuevos en cada repintado.
    const labelStyle = new openlayers_.ol.style.Style({
        text: new openlayers_.ol.style.Text({
            font: constants_.METRO_STYLE.labelFont,
            fill: new openlayers_.ol.style.Fill({ color: constants_.METRO_STYLE.ink }),
            stroke: new openlayers_.ol.style.Stroke({ color: constants_.METRO_STYLE.paper, width: 3 }),
            offsetX: 10,
            textAlign: 'left',
        }),
    });

    // Los nombres se muestran al acercar y se evitan las etiquetas superpuestas.
    const labelLayer = new openlayers_.ol.layer.Vector({
        className: `${classPrefix}-labels`,
        source: stationSource,
        zIndex: 12,
        minZoom: constants_.METRO_STYLE.labelMinZoom,
        declutter: true,
        style: (feature) => {
            labelStyle.getText().setText(feature.get('DENOMINACIONESTACION'));
            return labelStyle;
        },
    });

    return [routeLayer, stationLayer, labelLayer];
}

// Agrupa las capas de todos los tramos que pertenecen a la misma línea pública.
export function appCreateMetroNetwork(metroSource) {
    const network = new Map();
    metroSource.lines.forEach((line) => {
        const id = line.lineId || line.id;
        if (!network.has(id)) {
            network.set(id, { id, color: line.color, attribution: metroSource.attribution, layers: [] });
        }
        network.get(id).layers.push(...appCreateMetroLineLayers(line, metroSource));
    });
    return [...network.values()];
}
