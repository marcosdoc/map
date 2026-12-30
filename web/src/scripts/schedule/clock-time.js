// Lee los componentes de la hora local sin depender del huso horario del navegador.
export function appGetZonedTimeParts(date, timeZone) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }).formatToParts(date);
    return Object.fromEntries(parts.filter((part) => part.type !== 'literal')
        .map((part) => [part.type, Number(part.value)]));
}

// Cambia la hora dentro del mismo día local y devuelve una fecha nueva.
export function appGetDateAtClockMinute(reference, minuteOfDay, timeZone) {
    if (!Number.isInteger(minuteOfDay) || minuteOfDay < 0 || minuteOfDay >= 1440) {
        throw new RangeError('La hora debe estar entre 00:00 y 23:59');
    }
    const appLocalTime = (date) => {
        const parts = appGetZonedTimeParts(date, timeZone);
        return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    };
    const parts = appGetZonedTimeParts(reference, timeZone);
    const target = Date.UTC(parts.year, parts.month - 1, parts.day,
        Math.floor(minuteOfDay / 60), minuteOfDay % 60);
    // Parte del desfase de la referencia para conservar la ocurrencia de una hora repetida.
    let candidate = target - (appLocalTime(reference) - Math.floor(reference.getTime() / 1000) * 1000);
    const attempts = [];
    for (let attempt = 0; attempt < 4; attempt += 1) {
        const observed = appLocalTime(new Date(candidate));
        if (observed === target) {
            return new Date(candidate);
        }
        attempts.push({ candidate, observed });
        candidate += target - observed;
    }
    // En el salto de primavera, una hora inexistente se adelanta por el salto horario.
    const next = attempts.filter((attempt) => attempt.observed > target)
        .sort((a, b) => a.observed - b.observed)[0];
    return new Date(next.candidate);
}
