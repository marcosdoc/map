import { MAP_PROJECTION, METRO_STYLE } from '../config/constants.js';
import { ol } from '../loaders/openlayers.js';
import { getMetroServiceTime } from '../schedule/service-time.js';
import { getScheduledMetroTrains } from '../schedule/train-schedule.js';
import { getMetroStationNeighbours, getMetroTrackPlacement } from './metro-track.js';

// Conserva una sola capa y actualiza sus trenes según la hora elegida en el reloj.
export function createMetroTrains(line, timetable, statusTarget) {
    const status = document.getElementById(statusTarget);
    const lineName = timetable.displayName || (line.id === 'R' ? 'R' : `L${line.id}`);
    const dateFormat = new Intl.DateTimeFormat('es-ES', { timeZone: timetable.timeZone, dateStyle: 'short' });
    const source = new ol.source.Vector({
        attributions: line.attribution,
        attributionsCollapsible: false,
    });
    // Vagón geométrico del color de la línea, con la silueta sencilla de Mini Metro.
    const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="10" viewBox="0 0 24 10">`
        + `<rect x="1" y="1" width="22" height="8" rx="2" fill="${line.color}" stroke="${METRO_STYLE.paper}" stroke-width="2"/></svg>`;
    const iconSource = `data:image/svg+xml,${encodeURIComponent(icon)}`;
    const styles = new Map();
    const styleKey = (train) => `${train.direction}:${train.stationCode}`;
    const layer = new ol.layer.Vector({
        className: `metro-line-${line.id}-trains`,
        source,
        zIndex: 20,
        style: (feature) => styles.get(styleKey(feature.getProperties())),
    });

    const stationSource = line.layers.find((item) => item.getClassName().endsWith('-stations')).getSource();
    const routeSource = line.layers.find((item) => item.getClassName().endsWith('-route')).getSource();
    const requested = new Set();
    const failed = new Set();
    let selectedTime;
    let serviceTime;
    let trains = [];
    let signature = '';

    const showStatus = (text) => {
        // Evita anunciar cambios de segundos: el reloj muestra la hora por separado.
        if (status.textContent !== text) {
            status.textContent = text;
        }
    };
    const clearTrains = () => {
        if (source.getFeatures().length > 0) {
            source.clear();
        }
        signature = '';
    };
    const placeTrains = () => {
        if (!selectedTime) {
            return;
        }
        if (!serviceTime.calendarKnown) {
            clearTrains();
            showStatus(`${lineName} · No hay calendario de horarios para ${serviceTime.serviceDate.slice(0, 4)}`);
            return;
        }
        const summary = `${lineName} · ${trains.length} trenes estimados · ${dateFormat.format(selectedTime)}`;
        if (trains.length === 0) {
            clearTrains();
            showStatus(summary);
            return;
        }
        if (failed.size > 0) {
            clearTrains();
            showStatus(`${lineName} · No se han podido cargar las vías o estaciones de los trenes`);
            return;
        }
        const missingSources = [stationSource, routeSource].filter((item) => item.getFeatures().length === 0);
        if (missingSources.length > 0) {
            clearTrains();
            showStatus(`${lineName} · Cargando trenes estimados…`);
            // Carga también las vías si la línea está oculta al cambiar la hora.
            const projection = ol.proj.get(MAP_PROJECTION);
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
            clearTrains();
            showStatus(`${lineName} · No se han podido localizar todas las estaciones de los trenes`);
            return;
        }
        const nextSignature = trains.map((train) => `${train.id}:${train.stationCode}`).join('|');
        if (nextSignature === signature) {
            showStatus(summary);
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
            const neighbours = getMetroStationNeighbours(stationCodes, train.stationCode, timetable.circular);
            const station = stations.get(train.stationCode).getGeometry().getCoordinates();
            const previous = stations.get(neighbours.previous)?.getGeometry().getCoordinates() || station;
            const next = stations.get(neighbours.next)?.getGeometry().getCoordinates() || station;
            placements.set(train.stationCode, getMetroTrackPlacement(station, paths,
                [next[0] - previous[0], next[1] - previous[1]]));
        }
        if ([...placements.values()].some((placement) => !placement)) {
            clearTrains();
            showStatus(`${lineName} · No se han podido localizar las vías de los trenes`);
            return;
        }
        showStatus(summary);
        signature = nextSignature;
        source.clear();
        source.addFeatures(trains.map((train) => {
            const station = stations.get(train.stationCode);
            const placement = placements.get(train.stationCode);
            const key = styleKey(train);
            if (!styles.has(key)) {
                const reverse = train.direction !== timetable.directions[0].id;
                styles.set(key, new ol.style.Style({
                    image: new ol.style.Icon({
                        src: iconSource,
                        rotation: placement.rotation + (reverse ? Math.PI : 0),
                        rotateWithView: true,
                        // OpenLayers gira este desplazamiento con el icono: queda siempre
                        // perpendicular a la vía y pasa al lado opuesto al invertir la marcha.
                        displacement: [0, -8],
                    }),
                }));
            }
            const feature = new ol.Feature({
                ...train,
                stationName: station.get('DENOMINACIONESTACION'),
                geometry: new ol.geom.Point(placement.coordinate),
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
            placeTrains();
        });
        item.on('featuresloaderror', () => {
            failed.add(item);
            placeTrains();
        });
    }

    const setTime = (date) => {
        selectedTime = new Date(date);
        serviceTime = getMetroServiceTime(selectedTime, timetable.timeZone, timetable.holidays);
        trains = getScheduledMetroTrains(timetable, serviceTime);
        placeTrains();
    };
    return { layer, setTime };
}
