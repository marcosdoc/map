const test = require('node:test');
const assert = require('node:assert/strict');
const moduleReady = import('../web/src/scripts/schedule/clock-time.js');
const timeZone = 'Europe/Madrid';

test('Selecciona una hora de Madrid conservando el día local en invierno y verano', async () => {
    const clock_ = await moduleReady;
    const winter = new Date('2026-12-10T11:00:45Z');
    assert.equal(clock_.appGetDateAtClockMinute(winter, 8 * 60 + 15, timeZone).toISOString(), '2026-12-10T07:15:00.000Z');
    assert.equal(winter.toISOString(), '2026-12-10T11:00:45.000Z');
    const summer = new Date('2026-07-06T10:00:00Z');
    assert.equal(clock_.appGetDateAtClockMinute(summer, 8 * 60 + 15, timeZone).toISOString(), '2026-07-06T06:15:00.000Z');
});

test('Permite elegir medianoche y el último minuto sin cambiar de fecha local', async () => {
    const clock_ = await moduleReady;
    const reference = new Date('2026-12-10T23:30:00Z'); // Madrid: 11 de diciembre, 00:30.
    assert.equal(clock_.appGetDateAtClockMinute(reference, 0, timeZone).toISOString(), '2026-12-10T23:00:00.000Z');
    const end = clock_.appGetZonedTimeParts(clock_.appGetDateAtClockMinute(reference, 1439, timeZone), timeZone);
    assert.equal(end.day, 11);
    assert.equal(end.hour, 23);
    assert.equal(end.minute, 59);
});

test('Ajusta una hora inexistente por el cambio de primavera a la siguiente hora válida', async () => {
    const clock_ = await moduleReady;
    const result = clock_.appGetDateAtClockMinute(new Date('2026-03-29T10:00:00Z'), 150, timeZone);
    assert.equal(result.toISOString(), '2026-03-29T01:30:00.000Z'); // 03:30 en Madrid.
});

test('Conserva la ocurrencia de una hora repetida al cambiar a horario de invierno', async () => {
    const clock_ = await moduleReady;
    assert.equal(clock_.appGetDateAtClockMinute(new Date('2026-10-25T00:15:00Z'), 150, timeZone).toISOString(), '2026-10-25T00:30:00.000Z');
    assert.equal(clock_.appGetDateAtClockMinute(new Date('2026-10-25T01:15:00Z'), 150, timeZone).toISOString(), '2026-10-25T01:30:00.000Z');
});

test('Rechaza valores fuera del deslizador en lugar de desplazar la fecha', async () => {
    const clock_ = await moduleReady;
    for (const minute of [-1, 1440, 60.5, NaN]) {
        assert.throws(() => clock_.appGetDateAtClockMinute(new Date(), minute, timeZone), RangeError);
    }
});
