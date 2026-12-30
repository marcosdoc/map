import * as frequency_ from './frequency-trains.js';

// Calcula una instantánea: cada tren queda en la última estación prevista a esa hora.
export function appGetScheduledMetroTrains(timetable, serviceTime) {
    if (timetable.frequencyPeriods) {
        return frequency_.appGetFrequencyMetroTrains(timetable, serviceTime);
    }
    if (!serviceTime.calendarKnown) {
        return [];
    }

    const { dayType, seconds, serviceDate } = serviceTime;
    const trains = [];
    timetable.directions.forEach((direction) => {
        const offsets = direction.runningMinutes[dayType] || direction.runningMinutes.weekday;
        const firstTimes = direction.firstMinutes[dayType] || direction.firstMinutes.weekday;
        const nightStart = timetable.nightStarts[dayType] * 60;

        // Conserva una sola posición por viaje y descarta los que aún no salen o ya terminaron.
        const appAddTrip = (id, times, startIndex = 0) => {
            if (seconds < times[startIndex] || seconds > times.at(-1)) {
                return;
            }
            let stationIndex = startIndex;
            while (stationIndex + 1 < times.length && times[stationIndex + 1] <= seconds) {
                stationIndex += 1;
            }
            trains.push({
                id: `${serviceDate}/${direction.id}/${id}`,
                direction: direction.id,
                destination: direction.destination,
                stationCode: direction.stationCodes[stationIndex],
                passSeconds: times[stationIndex],
            });
        };

        // Los rangos de frecuencia generan salidas estimadas desde el primer tren de cabecera.
        let departure = timetable.openingMinute * 60;
        while (departure < nightStart) {
            const times = offsets.map((offset, index) => Math.max(departure + offset * 60, firstTimes[index] * 60));
            appAddTrip(`estimated-${departure}`, times);
            const period = timetable.periodStarts.findLastIndex((start) => start * 60 <= departure);
            const [minimum, maximum] = timetable.frequencyRanges[dayType][period];
            departure += (minimum + maximum) / 2 * 60;
        }

        // Al abrir hay trenes que se incorporan desde estaciones intermedias, según el PDF.
        const earliest = offsets.map((offset) => (timetable.openingMinute + offset) * 60);
        firstTimes.forEach((minute, index) => {
            if (index === 0 || minute * 60 >= earliest[index]) {
                return;
            }
            const times = offsets.map((offset, stop) => Math.max((minute + offset - offsets[index]) * 60, firstTimes[stop] * 60));
            appAddTrip(`opening-${index}`, times, index);
            for (let stop = index; stop < earliest.length; stop += 1) {
                earliest[stop] = Math.min(earliest[stop], times[stop]);
            }
        });

        // Las salidas nocturnas de cabecera son las publicadas; los tiempos intermedios
        // se aproximan con el viaje de referencia de esa tabla, sin interpolar en el mapa.
        direction.nightDepartures[dayType].forEach((minute) => {
            appAddTrip(`night-${minute}`, offsets.map((offset) => (minute + offset) * 60));
        });

        // El último tren conserva las horas de paso publicadas en todas las estaciones.
        const lastTimes = direction.lastPassMinutes[dayType] || direction.lastPassMinutes.weekday;
        appAddTrip('last', lastTimes.map((minute) => minute * 60));
    });

    return trains;
}
