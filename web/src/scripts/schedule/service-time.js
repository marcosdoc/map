import * as clock_ from './clock-time.js';

// Convierte un instante a la hora local y al día de servicio de la red de Metro.
export function appGetMetroServiceTime(date, timeZone, holidays) {
    const values = clock_.appGetZonedTimeParts(date, timeZone);
    const day = new Date(Date.UTC(values.year, values.month - 1, values.day));
    let seconds = values.hour * 3600 + values.minute * 60 + values.second;

    // El servicio nocturno pertenece al día anterior, incluidos sus festivos y fin de semana.
    if (seconds < 6 * 3600) {
        day.setUTCDate(day.getUTCDate() - 1);
        seconds += 24 * 3600;
    }

    const serviceDate = day.toISOString().slice(0, 10);
    const calendar = holidays[day.getUTCFullYear()];
    const weekday = day.getUTCDay();
    const holiday = calendar?.includes(serviceDate.slice(5)) || false;
    let dayType = 'weekday';
    if (holiday || weekday === 0) {
        dayType = 'sunday';
    } else if (weekday === 6) {
        dayType = 'saturday';
    } else if (weekday === 5) {
        dayType = 'friday';
    }

    return { serviceDate, seconds, dayType, calendarKnown: Boolean(calendar) };
}
