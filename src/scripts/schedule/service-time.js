// Convierte un instante a la hora local y al día de servicio de la red de Metro.
export function getMetroServiceTime(date, timeZone, holidays) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const day = new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day)));
    let seconds = Number(values.hour) * 3600 + Number(values.minute) * 60 + Number(values.second);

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
