const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const timetable = JSON.parse(fs.readFileSync(path.join(__dirname, '../web/data/metro-line-2-timetable.json'), 'utf8'));
let serviceTime_;
let schedule_;

test.before(async () => {
    serviceTime_ = await import('../web/src/scripts/schedule/service-time.js');
    schedule_ = await import('../web/src/scripts/schedule/train-schedule.js');
});
const appAt = (iso) => {
    const time = serviceTime_.appGetMetroServiceTime(new Date(iso), timetable.timeZone, timetable.holidays);
    return schedule_.appGetScheduledMetroTrains(timetable, time);
};

test('L2: las tablas cubren las 20 estaciones en ambos sentidos y todas las franjas horarias', () => {
    assert.deepEqual(timetable.directions[0].stationCodes, timetable.directions[1].stationCodes.toReversed());
    assert.equal(new Set(timetable.directions[0].stationCodes).size, 20);
    for (const direction of timetable.directions) {
        for (const field of ['firstMinutes', 'runningMinutes', 'lastPassMinutes']) {
            for (const values of Object.values(direction[field])) {
                assert.equal(values.length, 20);
                assert(values.every(Number.isFinite));
                if (field !== 'firstMinutes') {
                    assert(values.every((value, index) => index === 0 || value >= values[index - 1]));
                }
            }
        }
        for (const [day, departures] of Object.entries(direction.nightDepartures)) {
            assert(departures.every((value, index) => value >= timetable.nightStarts[day]
                && value < direction.lastPassMinutes.weekday[0]
                && (index === 0 || value > departures[index - 1])));
        }
    }
    for (const ranges of Object.values(timetable.frequencyRanges)) {
        assert.equal(ranges.length, timetable.periodStarts.length);
        assert(ranges.every(([min, max]) => min > 0 && max >= min));
    }
});

test('L2: abre a las 06:05 e incorpora los primeros trenes desde las estaciones publicadas', () => {
    assert.equal(appAt('2026-12-10T05:04:59Z').length, 0);
    const weekday = appAt('2026-12-10T05:05:00Z');
    for (const station of ['325', '322', '29', '33', '38']) {
        assert(weekday.some((train) => train.direction === 'to-cuatro-caminos' && train.stationCode === station));
    }
    for (const station of ['42', '39', '36', '32', '260']) {
        assert(weekday.some((train) => train.direction === 'to-las-rosas' && train.stationCode === station));
    }
    for (const iso of ['2026-12-12T05:05:00Z', '2026-12-13T05:05:00Z', '2026-12-07T05:05:00Z']) {
        const weekend = appAt(iso);
        assert(weekend.some((train) => train.direction === 'to-las-rosas' && train.stationCode === '38'));
        assert(!weekend.some((train) => train.direction === 'to-las-rosas' && train.stationCode === '39'));
    }
});

test('L2: el último tren respeta las horas de paso de ambos PDF en todos los tipos de día', () => {
    for (const date of ['2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14']) {
        const appLast = (clock) => appAt(`${date}T${clock}Z`).filter((train) => train.id.endsWith('/last'));
        assert.deepEqual(appLast('00:33:00').map((train) => train.stationCode), ['325', '42']);
        assert.deepEqual(appLast('00:41:00').map((train) => train.stationCode), ['28', '35']);
        assert.deepEqual(appLast('00:50:00').map((train) => train.stationCode), ['35', '28']);
        assert.deepEqual(appLast('00:54:59').map((train) => train.stationCode), ['38', '322']);
        assert.deepEqual(appLast('00:55:00').map((train) => train.stationCode), ['40', '323']);
        assert.deepEqual(appLast('00:58:00').map((train) => train.stationCode), ['42', '325']);
        assert.equal(appAt(`${date}T00:58:01Z`).length, 0);
    }
});

test('L2: conserva las salidas nocturnas y las diferencias entre viernes y sábados', () => {
    for (const [before, after, direction, departure] of [
        ['2026-12-10T21:59:59Z', '2026-12-10T22:00:00Z', 'to-cuatro-caminos', 1380],
        ['2026-12-11T22:00:59Z', '2026-12-11T22:01:00Z', 'to-cuatro-caminos', 1381],
        ['2026-12-11T22:03:59Z', '2026-12-11T22:04:00Z', 'to-las-rosas', 1384],
        ['2026-12-12T23:59:59Z', '2026-12-13T00:00:00Z', 'to-las-rosas', 1500],
        ['2026-12-13T00:03:59Z', '2026-12-13T00:04:00Z', 'to-cuatro-caminos', 1504],
    ]) {
        const appIsTrip = (train) => train.direction === direction && train.id.endsWith(`/night-${departure}`);
        assert(!appAt(before).some(appIsTrip));
        const train = appAt(after).find(appIsTrip);
        assert(train);
        assert.equal(train.stationCode, timetable.directions.find((item) => item.id === direction).stationCodes[0]);
    }
});

test('L2: utiliza sus frecuencias propias y no adelanta ni duplica viajes', () => {
    const peak = appAt('2026-12-10T07:15:00Z');
    const sunday = appAt('2026-12-13T07:15:00Z');
    assert(peak.length > sunday.length);
    for (const [iso, interval] of [['2026-12-11T12:30:00Z', 4.5], ['2026-12-11T13:30:00Z', 3.5]]) {
        const departures = appAt(iso)
            .filter((train) => train.direction === 'to-cuatro-caminos' && train.id.includes('/estimated-'))
            .map((train) => Number(train.id.split('/estimated-')[1])).sort((a, b) => a - b);
        assert(departures.length > 2);
        assert(departures.every((value, index) => index === 0 || value - departures[index - 1] === interval * 60));
    }
    for (const iso of ['2026-12-10T07:15:00Z', '2026-12-12T00:30:00Z', '2026-12-13T00:20:00Z']) {
        const trains = appAt(iso);
        const time = serviceTime_.appGetMetroServiceTime(new Date(iso), timetable.timeZone, timetable.holidays);
        assert.equal(new Set(trains.map((train) => train.id)).size, trains.length);
        assert(trains.every((train) => train.passSeconds <= time.seconds));
        assert.deepEqual(trains, appAt(iso));
    }
    assert.equal(appAt('2028-07-10T10:00:00Z').length, 0);
});
