// Estima viajes por las franjas de frecuencia; los tiempos de paso son relativos.
export function appGetFrequencyMetroTrains(timetable, serviceTime) {
    if (!serviceTime.calendarKnown) {
        return [];
    }
    const { seconds, serviceDate } = serviceTime;
    let { dayType } = serviceTime;
    // El panel de TFM asigna a los viernes festivos los intervalos de sábado.
    if (timetable.fridayHolidayAsSaturday && dayType === 'sunday'
        && new Date(`${serviceDate}T12:00:00Z`).getUTCDay() === 5) {
        dayType = 'saturday';
    }
    const trains = [];
    for (const direction of timetable.directions) {
        const periods = direction.frequencyPeriods?.[dayType]
            || timetable.frequencyPeriods[dayType] || timetable.frequencyPeriods.weekday;
        const first = (direction.firstDepartureMinutes?.[dayType] ?? timetable.serviceWindow.firstMinute) * 60;
        const last = (direction.lastDepartureMinutes?.[dayType] ?? timetable.serviceWindow.lastMinute) * 60;
        const offsets = direction.runningMinutes.map((minute) => Math.round(minute * 60));
        const appAddTrip = (departure) => {
            if (seconds < departure || seconds > departure + offsets.at(-1)) {
                return;
            }
            let stationIndex = 0;
            while (stationIndex + 1 < offsets.length && departure + offsets[stationIndex + 1] <= seconds) {
                stationIndex += 1;
            }
            trains.push({
                id: `${serviceDate}/${direction.id}/frequency-${departure}`,
                direction: direction.id,
                destination: direction.destination,
                stationCode: direction.stationCodes[stationIndex],
                passSeconds: departure + offsets[stationIndex],
            });
        };
        for (const [start, end, minimum, maximum] of periods) {
            const interval = (minimum + maximum) / 2 * 60;
            // Cada franja es [inicio, fin): una salida en el límite solo pertenece a una.
            for (let departure = Math.max(start * 60, first); departure < end * 60 && departure < last; departure += interval) {
                appAddTrip(departure);
            }
        }
        // El límite de servicio es una referencia del modelo, no una salida publicada.
        appAddTrip(last);
    }
    return trains;
}
