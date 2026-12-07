const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Los scripts clásicos de la página se prueban sin navegador ni dependencias adicionales.
const root = path.resolve(__dirname, '..');
const code = ['src/scripts/service-time.js', 'src/scripts/train-schedule.js']
    .map((file) => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
const api = vm.runInNewContext(`${code}\n({ getMetroServiceTime, getScheduledMetroTrains })`);
const timetable = JSON.parse(fs.readFileSync(path.join(root, 'data/metro-line-1-timetable.json'), 'utf8'));
const at = (iso) => {
    const time = api.getMetroServiceTime(new Date(iso), timetable.timeZone, timetable.holidays);
    return { time, trains: api.getScheduledMetroTrains(timetable, time) };
};

test('Usa Europe/Madrid y el día anterior después de medianoche', () => {
    const summer = at('2026-07-06T10:00:00Z').time;
    assert.equal(summer.seconds, 12 * 3600);
    assert.equal(summer.dayType, 'weekday');
    const winter = at('2026-12-10T11:00:00Z').time;
    assert.equal(winter.seconds, 12 * 3600);
    assert.equal(winter.dayType, 'weekday');

    const night = at('2026-12-12T00:45:00Z').time;
    assert.equal(night.serviceDate, '2026-12-11');
    assert.equal(night.dayType, 'friday');
    assert.equal(night.seconds, 25 * 3600 + 45 * 60);
});

test('Aplica los festivos de Madrid y conserva el calendario del servicio nocturno', () => {
    for (const date of ['2026-12-07T10:00:00Z', '2026-11-09T10:00:00Z', '2027-03-19T10:00:00Z']) {
        assert.equal(at(date).time.dayType, 'sunday');
    }
    const night = at('2026-12-09T00:15:00Z').time;
    assert.equal(night.serviceDate, '2026-12-08');
    assert.equal(night.dayType, 'sunday');
    assert.equal(at('2026-12-12T11:00:00Z').time.dayType, 'saturday');
});

test('Respeta los cambios de hora de verano e invierno sin fijar un desfase UTC', () => {
    assert.equal(at('2026-03-29T00:59:00Z').time.seconds, 25 * 3600 + 59 * 60);
    assert.equal(at('2026-03-29T01:00:00Z').time.seconds, 27 * 3600);
    assert.equal(at('2026-03-29T01:00:00Z').trains.length, 0);
    assert.equal(at('2026-10-25T00:15:00Z').time.seconds, 26 * 3600 + 15 * 60);
    assert.equal(at('2026-10-25T01:15:00Z').time.seconds, 26 * 3600 + 15 * 60);
});

test('No muestra trenes antes de la apertura ni después de acabar sus viajes', () => {
    for (const iso of [
        '2026-12-10T03:00:00Z', '2026-12-10T05:04:59Z',
        '2026-12-11T01:28:01Z', '2026-12-12T01:24:01Z', '2026-12-13T01:26:01Z',
    ]) {
        assert.equal(at(iso).trains.length, 0, iso);
    }
    const opening = at('2026-12-10T05:05:00Z').trains;
    assert(opening.some((train) => train.direction === 'to-valdecarros' && train.stationCode === '263'));
    assert(opening.some((train) => train.direction === 'to-pinar' && train.stationCode === '295'));
    assert(opening.length > 2, 'Faltan las incorporaciones desde estaciones intermedias');
});

test('El último tren coincide con horas y estaciones publicadas en los PDF', () => {
    // Laborables: hacia Valdecarros, Bambú a la 01:35; antes sigue en Pinar.
    const before = at('2026-12-11T00:34:59Z').trains.find((train) => train.id.endsWith('/to-valdecarros/last'));
    const after = at('2026-12-11T00:35:00Z').trains.find((train) => train.id.endsWith('/to-valdecarros/last'));
    assert.equal(before.stationCode, '263');
    assert.equal(after.stationCode, '262');

    // A las 02:02:30: Estación del Arte hacia Valdecarros y Sol hacia Pinar.
    const late = at('2026-12-11T01:02:30Z').trains;
    assert.equal(late.find((train) => train.id.endsWith('/to-valdecarros/last')).stationCode, '15');
    assert.equal(late.find((train) => train.id.endsWith('/to-pinar/last')).stationCode, '12');
    const end = at('2026-12-11T01:28:00Z').trains;
    assert.equal(end.length, 1);
    assert.equal(end[0].stationCode, '263');
});

test('Las posiciones son deterministas, únicas y nunca adelantan una estación', () => {
    for (const iso of ['2026-12-10T07:15:30Z', '2026-12-11T16:00:00Z', '2026-12-12T10:00:00Z', '2026-12-13T23:15:00Z']) {
        const { time, trains } = at(iso);
        assert(trains.length > 0 && trains.length < 80);
        assert.equal(new Set(trains.map((train) => train.id)).size, trains.length);
        assert(trains.every((train) => train.passSeconds <= time.seconds));
        assert(trains.every((train) => timetable.directions.some((direction) => direction.id === train.direction && direction.stationCodes.includes(train.stationCode))));
        assert.equal(JSON.stringify(trains), JSON.stringify(at(iso).trains));
    }
    const peak = at('2026-12-10T07:15:00Z').trains.length;
    const sunday = at('2026-12-13T07:15:00Z').trains.length;
    assert(peak > sunday, 'Las frecuencias de laborable y domingo no se diferencian');
});

test('No extrapola festivos cuando falta el calendario de un año', () => {
    const { time, trains } = at('2028-07-10T10:00:00Z');
    assert.equal(time.calendarKnown, false);
    assert.equal(trains.length, 0);
});
