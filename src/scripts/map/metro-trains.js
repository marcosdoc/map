import { MAP_PROJECTION, METRO_STYLE } from '../config/constants.js';
import { ol } from '../loaders/openlayers.js';
import { getMetroServiceTime } from '../schedule/service-time.js';
import { getScheduledMetroTrains } from '../schedule/train-schedule.js';

// Conserva una sola capa y actualiza sus trenes según la hora elegida en el reloj.
export function createMetroTrains(line, timetable, statusTarget) {
    const status = document.getElementById(statusTarget);
    const dateFormat = new Intl.DateTimeFormat('es-ES', { timeZone: timetable.timeZone, dateStyle: 'short' });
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

    const stationSource = line.layers.find((item) => item.getClassName().endsWith('-stations')).getSource();
    let selectedTime;
    let serviceTime;
    let trains = [];
    let requested = false;
    let loadFailed = false;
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
            showStatus(`L1 · No hay calendario de horarios para ${serviceTime.serviceDate.slice(0, 4)}`);
            return;
        }
        const summary = `L1 · ${trains.length} trenes estimados · ${dateFormat.format(selectedTime)}`;
        if (trains.length === 0) {
            clearTrains();
            showStatus(summary);
            return;
        }
        if (loadFailed) {
            clearTrains();
            showStatus('L1 · No se han podido cargar las estaciones de los trenes');
            return;
        }
        if (stationSource.getFeatures().length === 0) {
            clearTrains();
            showStatus('L1 · Cargando trenes estimados…');
            if (!requested) {
                requested = true;
                // También se necesitan las estaciones cuando el zoom oculta sus círculos.
                const projection = ol.proj.get(MAP_PROJECTION);
                stationSource.loadFeatures(projection.getExtent(), 1, projection);
            }
            return;
        }
        const stations = new Map(stationSource.getFeatures().map((feature) => [feature.get('CODIGOESTACION'), feature]));
        if (trains.some((train) => !stations.has(train.stationCode))) {
            clearTrains();
            showStatus('L1 · No se han podido localizar todas las estaciones de los trenes');
            return;
        }
        showStatus(summary);
        const nextSignature = trains.map((train) => `${train.id}:${train.stationCode}`).join('|');
        if (nextSignature === signature) {
            return;
        }
        signature = nextSignature;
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

    stationSource.on('featuresloadend', () => {
        loadFailed = false;
        signature = '';
        placeTrains();
    });
    stationSource.on('featuresloaderror', () => {
        loadFailed = true;
        placeTrains();
    });

    const setTime = (date) => {
        selectedTime = new Date(date);
        serviceTime = getMetroServiceTime(selectedTime, timetable.timeZone, timetable.holidays);
        trains = getScheduledMetroTrains(timetable, serviceTime);
        placeTrains();
    };
    return { layer, setTime };
}
