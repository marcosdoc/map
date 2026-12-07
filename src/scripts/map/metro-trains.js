import { MAP_PROJECTION, METRO_STYLE } from '../config/constants.js';
import { ol } from '../loaders/openlayers.js';
import { getMetroServiceTime } from '../schedule/service-time.js';
import { getScheduledMetroTrains } from '../schedule/train-schedule.js';

// Dibuja una instantánea de los trenes sobre las estaciones oficiales de la línea.
export function createMetroTrainLayer(line, timetable, loadedAt, statusTarget) {
    const status = document.getElementById(statusTarget);
    const serviceTime = getMetroServiceTime(loadedAt, timetable.timeZone, timetable.holidays);
    const trains = getScheduledMetroTrains(timetable, serviceTime);
    const snapshotTime = new Intl.DateTimeFormat('es-ES', {
        timeZone: timetable.timeZone, dateStyle: 'short', timeStyle: 'medium',
    }).format(loadedAt);
    status.textContent = serviceTime.calendarKnown
        ? `L1 · ${trains.length} trenes estimados · ${snapshotTime} (Madrid)`
        : `L1 · No hay calendario de horarios para ${serviceTime.serviceDate.slice(0, 4)}`;

    const source = new ol.source.Vector({
        attributions: line.attribution,
        attributionsCollapsible: false,
    });
    const styles = new Map(timetable.directions.map((direction, index) => {
        // Distintivo de tren con ventanas y flecha; ambos sentidos se separan en píxeles.
        const arrow = index === 0 ? 'M15 5 L18 8 L15 11' : 'M5 5 L2 8 L5 11';
        const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="16" viewBox="0 0 20 16">`
            + `<rect x="1" y="2" width="18" height="12" rx="3" fill="${METRO_STYLE.ink}" stroke="${METRO_STYLE.paper}" stroke-width="2"/>`
            + `<path d="${arrow}" fill="none" stroke="${line.color}" stroke-width="2"/>`
            + `<rect x="7" y="5" width="2" height="6" fill="${METRO_STYLE.paper}"/>`
            + `<rect x="11" y="5" width="2" height="6" fill="${METRO_STYLE.paper}"/></svg>`;
        return [direction.id, new ol.style.Style({
            image: new ol.style.Icon({
                src: `data:image/svg+xml,${encodeURIComponent(icon)}`,
                displacement: [0, index === 0 ? 8 : -8],
            }),
        })];
    }));
    const layer = new ol.layer.Vector({
        className: `metro-line-${line.id}-trains`,
        source,
        zIndex: 20,
        style: (feature) => styles.get(feature.get('direction')),
    });

    if (trains.length === 0) {
        return layer;
    }

    const stationSource = line.layers.find((item) => item.getClassName().endsWith('-stations')).getSource();
    const placeTrains = () => {
        const stations = new Map(stationSource.getFeatures().map((feature) => [feature.get('CODIGOESTACION'), feature]));
        if (trains.some((train) => !stations.has(train.stationCode))) {
            status.textContent = 'L1 · No se han podido localizar todas las estaciones de los trenes';
            return;
        }
        source.clear();
        source.addFeatures(trains.map((train) => {
            const station = stations.get(train.stationCode);
            const feature = new ol.Feature({
                ...train,
                stationName: station.get('DENOMINACIONESTACION'),
                geometry: station.getGeometry().clone(),
            });
            feature.setId(train.id);
            return feature;
        }));
    };

    stationSource.once('featuresloadend', placeTrains);
    stationSource.once('featuresloaderror', () => {
        status.textContent = 'L1 · No se han podido cargar las estaciones de los trenes';
    });
    if (stationSource.getFeatures().length > 0) {
        placeTrains();
    } else {
        // Carga las estaciones también cuando el zoom inicial oculta sus círculos y nombres.
        const projection = ol.proj.get(MAP_PROJECTION);
        stationSource.loadFeatures(projection.getExtent(), 1, projection);
    }
    return layer;
}
