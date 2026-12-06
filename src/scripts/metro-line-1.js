// Carga el trazado y las posiciones oficiales de los andenes de las 33 estaciones.
function createMetroLine1Layers() {
    const routeSource = new ol.source.Vector({
        url: METRO_LINE_1.routeUrl,
        format: new ol.format.GeoJSON(),
        attributions: METRO_LINE_1.attribution,
        attributionsCollapsible: false,
    });
    const stationSource = new ol.source.Vector({
        url: METRO_LINE_1.stationsUrl,
        format: new ol.format.GeoJSON(),
        attributions: METRO_LINE_1.attribution,
        attributionsCollapsible: false,
    });

    const routeLayer = new ol.layer.Vector({
        className: 'metro-line-1-route',
        source: routeSource,
        zIndex: 10,
        // El contorno claro mantiene el trazado legible sobre la cartografía.
        style: [
            new ol.style.Style({
                zIndex: 0,
                stroke: new ol.style.Stroke({ color: '#f4f2eb', width: 8 }),
            }),
            new ol.style.Style({
                zIndex: 1,
                stroke: new ol.style.Stroke({ color: METRO_LINE_1.color, width: 5 }),
            }),
        ],
    });

    const stationLayer = new ol.layer.Vector({
        className: 'metro-line-1-stations',
        source: stationSource,
        zIndex: 11,
        minZoom: 11,
        style: new ol.style.Style({
            image: new ol.style.Circle({
                radius: 4,
                fill: new ol.style.Fill({ color: '#f4f2eb' }),
                stroke: new ol.style.Stroke({ color: METRO_LINE_1.color, width: 2 }),
            }),
        }),
    });

    // Los nombres se muestran al acercar y se evitan las etiquetas superpuestas.
    const labelLayer = new ol.layer.Vector({
        className: 'metro-line-1-labels',
        source: stationSource,
        zIndex: 12,
        minZoom: 13,
        declutter: true,
        style: (feature) => new ol.style.Style({
            text: new ol.style.Text({
                text: feature.get('DENOMINACIONESTACION'),
                font: '11px "Century Gothic", "Trebuchet MS", sans-serif',
                fill: new ol.style.Fill({ color: '#343331' }),
                stroke: new ol.style.Stroke({ color: '#f4f2eb', width: 3 }),
                offsetX: 10,
                textAlign: 'left',
            }),
        }),
    });

    return [routeLayer, stationLayer, labelLayer];
}
