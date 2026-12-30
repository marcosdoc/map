import * as constants_ from '../config/constants.js';
import * as openlayers_ from '../loaders/openlayers.js';
import * as serviceTime_ from '../schedule/service-time.js';
import * as schedule_ from '../schedule/train-schedule.js';
import * as track_ from './metro-track.js';
import * as scale_ from './metro-scale.js';

// Conserva una sola capa y actualiza sus trenes según la hora elegida en el reloj.
export function appCreateMetroTrains(line, timetable, statusTarget) {
    const status = document.getElementById(statusTarget);
    const lineName = timetable.displayName || (line.id === 'R' ? 'R' : `L${line.id}`);
    const dateFormat = new Intl.DateTimeFormat('es-ES', { timeZone: timetable.timeZone, dateStyle: 'short' });
    const source = new openlayers_.ol.source.Vector({
        attributions: line.attribution,
        attributionsCollapsible: false,
    });
    // Vagón geométrico del color de la línea, con la silueta sencilla de Mini Metro.
    const { trainLength: length, trainWidth: width, trainBorder: border } = constants_.METRO_DIMENSIONS;
    const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="${length * constants_.METRO_ICON_PIXELS_PER_METER}" height="${width * constants_.METRO_ICON_PIXELS_PER_METER}" viewBox="0 0 ${length} ${width}">`
        + `<rect x="${border / 2}" y="${border / 2}" width="${length - border}" height="${width - border}" rx="${width / 4}" fill="${line.color}" stroke="${constants_.METRO_STYLE.paper}" stroke-width="${border}"/></svg>`;
    const iconSource = `data:image/svg+xml,${encodeURIComponent(icon)}`;
    const styles = new Map();
    const appStyleKey = (train) => `${train.direction}:${train.stationCode}`;
    const layer = new openlayers_.ol.layer.Vector({
        className: `metro-line-${line.id}-trains`,
        source,
        zIndex: 20,
        style: (feature, resolution) => {
            const style = styles.get(appStyleKey(feature.getProperties()));
            if (style) {
                const dimensions = scale_.appGetMetroMapDimensions(resolution, feature.getGeometry().getCoordinates());
                style.getImage().setScale(dimensions.trainScale);
                style.getImage().setDisplacement(dimensions.trainDisplacement);
            }
            return style;
        },
    });

    const stationSource = line.layers.find((item) => item.getClassName().endsWith('-stations')).getSource();
    const routeSource = line.layers.find((item) => item.getClassName().endsWith('-route')).getSource();
    const requested = new Set();
    const failed = new Set();
    let selectedTime;
    let serviceTime;
    let trains = [];
    let signature = '';

    const appShowStatus = (text) => {
        // Evita anunciar cambios de segundos: el reloj muestra la hora por separado.
        if (status.textContent !== text) {
            status.textContent = text;
        }
    };
    const appClearTrains = () => {
        if (source.getFeatures().length > 0) {
            source.clear();
        }
        signature = '';
    };
    const appPlaceTrains = () => {
        if (!selectedTime) {
            return;
        }
        if (!serviceTime.calendarKnown) {
            appClearTrains();
            appShowStatus(`${lineName} · No hay calendario de horarios para ${serviceTime.serviceDate.slice(0, 4)}`);
            return;
        }
        const summary = `${lineName} · ${trains.length} trenes estimados · ${dateFormat.format(selectedTime)}`;
        if (trains.length === 0) {
            appClearTrains();
            appShowStatus(summary);
            return;
        }
        if (failed.size > 0) {
            appClearTrains();
            appShowStatus(`${lineName} · No se han podido cargar las vías o estaciones de los trenes`);
            return;
        }
        const missingSources = [stationSource, routeSource].filter((item) => item.getFeatures().length === 0);
        if (missingSources.length > 0) {
            appClearTrains();
            appShowStatus(`${lineName} · Cargando trenes estimados…`);
            // Carga también las vías si la línea está oculta al cambiar la hora.
            const projection = openlayers_.ol.proj.get(constants_.MAP_PROJECTION);
            for (const item of missingSources) {
                if (!requested.has(item)) {
                    requested.add(item);
                    item.loadFeatures(projection.getExtent(), 1, projection);
                }
            }
            return;
        }
        const stations = new Map(stationSource.getFeatures().map((feature) => [feature.get('CODIGOESTACION'), feature]));
        if (trains.some((train) => !stations.has(train.stationCode))) {
            appClearTrains();
            appShowStatus(`${lineName} · No se han podido localizar todas las estaciones de los trenes`);
            return;
        }
        const nextSignature = trains.map((train) => `${train.id}:${train.stationCode}`).join('|');
        if (nextSignature === signature) {
            appShowStatus(summary);
            return;
        }
        const paths = routeSource.getFeatures().flatMap((feature) => {
            const geometry = feature.getGeometry();
            return geometry.getType() === 'MultiLineString' ? geometry.getCoordinates()
                : geometry.getType() === 'LineString' ? [geometry.getCoordinates()] : [];
        });
        const stationCodes = timetable.directions[0].stationCodes;
        const placements = new Map();
        for (const train of trains) {
            if (placements.has(train.stationCode)) {
                continue;
            }
            const neighbours = track_.appGetMetroStationNeighbours(stationCodes, train.stationCode, timetable.circular);
            const station = stations.get(train.stationCode).getGeometry().getCoordinates();
            const previous = stations.get(neighbours.previous)?.getGeometry().getCoordinates() || station;
            const next = stations.get(neighbours.next)?.getGeometry().getCoordinates() || station;
            placements.set(train.stationCode, track_.appGetMetroTrackPlacement(station, paths,
                [next[0] - previous[0], next[1] - previous[1]]));
        }
        if ([...placements.values()].some((placement) => !placement)) {
            appClearTrains();
            appShowStatus(`${lineName} · No se han podido localizar las vías de los trenes`);
            return;
        }
        appShowStatus(summary);
        signature = nextSignature;
        source.clear();
        source.addFeatures(trains.map((train) => {
            const station = stations.get(train.stationCode);
            const placement = placements.get(train.stationCode);
            const key = appStyleKey(train);
            if (!styles.has(key)) {
                const reverse = train.direction !== timetable.directions[0].id;
                styles.set(key, new openlayers_.ol.style.Style({
                    image: new openlayers_.ol.style.Icon({
                        src: iconSource,
                        rotation: placement.rotation + (reverse ? Math.PI : 0),
                        rotateWithView: true,
                        // El estilo convierte tamaño y separación física a píxeles al dibujar.
                        // El giro también invierte el lado ocupado por la vuelta.
                    }),
                }));
            }
            const feature = new openlayers_.ol.Feature({
                ...train,
                stationName: station.get('DENOMINACIONESTACION'),
                geometry: new openlayers_.ol.geom.Point(placement.coordinate),
            });
            feature.setId(train.id);
            return feature;
        }));
    };

    for (const item of [stationSource, routeSource]) {
        item.on('featuresloadend', () => {
            failed.delete(item);
            styles.clear();
            signature = '';
            appPlaceTrains();
        });
        item.on('featuresloaderror', () => {
            failed.add(item);
            appPlaceTrains();
        });
    }

    const appSetTime = (date) => {
        selectedTime = new Date(date);
        serviceTime = serviceTime_.appGetMetroServiceTime(selectedTime, timetable.timeZone, timetable.holidays);
        trains = schedule_.appGetScheduledMetroTrains(timetable, serviceTime);
        appPlaceTrains();
    };
    return { layer, appSetTime };
}
