const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../web');
const ids = ['3', '4', '5', '6', '7a', '7b', '8', '9A', '9B', '10a', '10b', '11', '12', 'R'];
const timetables = new Map(ids.map((id) => [id, JSON.parse(fs.readFileSync(path.join(root, `data/metro-line-${id}-timetable.json`), 'utf8'))]));
let schedule_;
let serviceTime_;

test.before(async () => {
    schedule_ = await import('../web/src/scripts/schedule/train-schedule.js');
    serviceTime_ = await import('../web/src/scripts/schedule/service-time.js');
});

test('Las trece líneas públicas y sus dieciséis tramos tienen un horario activado', () => {
    const config = JSON.parse(fs.readFileSync(path.join(root, 'data/map-sources.json'), 'utf8'));
    assert.equal(config.metro.lines.length, 16);
    assert.equal(new Set(config.metro.lines.map((line) => line.lineId || line.id)).size, 13);
    for (const line of config.metro.lines) {
        assert(line.timetableUrl);
        const timetable = JSON.parse(fs.readFileSync(path.resolve(root, line.timetableUrl), 'utf8'));
        assert.equal(timetable.timeZone, 'Europe/Madrid');
        assert.equal(timetable.directions.length, 2);
    }
});

for (const [id, timetable] of timetables) {
    test(`L${id}: datos completos, recorridos válidos y posiciones previstas en ambos sentidos`, () => {
        assert.equal(timetable.directions.length, 2);
        assert.deepEqual(timetable.directions[0].stationCodes, timetable.directions[1].stationCodes.toReversed());
        const circular = ['6', '12'].includes(id);
        assert.equal(timetable.circular, circular);
        for (const direction of timetable.directions) {
            assert.equal(direction.runningMinutes.length, direction.stationCodes.length);
            assert.equal(direction.runningMinutes[0], 0);
            assert(direction.runningMinutes.every((value, index, values) => Number.isFinite(value)
                && (index === 0 || value > values[index - 1])));
            const codes = direction.stationCodes;
            assert.equal(codes[0] === codes.at(-1), circular);
            assert.equal(new Set(codes).size, codes.length - (circular ? 1 : 0));
        }
        for (const profile of [timetable.frequencyPeriods, ...timetable.directions.map((direction) => direction.frequencyPeriods).filter(Boolean)]) {
            assert.equal(Object.keys(profile).length, 4);
            for (const periods of Object.values(profile)) {
                assert.equal(periods[0][0], 365);
                assert.equal(periods.at(-1)[1], 1560);
                assert(periods.every(([start, end, min, max], index) => start < end && min > 0 && max >= min
                    && (index === 0 || periods[index - 1][1] === start)));
            }
        }
        for (const date of ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-25']) {
            const time = serviceTime_.appGetMetroServiceTime(new Date(`${date}T11:00:00Z`), timetable.timeZone, timetable.holidays);
            const trains = schedule_.appGetScheduledMetroTrains(timetable, time);
            assert(trains.length > 0 && trains.length < 100);
            assert.equal(new Set(trains.map((train) => train.id)).size, trains.length);
            assert.equal(new Set(trains.map((train) => train.direction)).size, 2);
            assert(trains.every((train) => train.passSeconds <= time.seconds
                && timetable.directions.find((direction) => direction.id === train.direction).stationCodes.includes(train.stationCode)));
            assert.deepEqual(trains, schedule_.appGetScheduledMetroTrains(timetable, time));
        }
        for (const iso of ['2026-12-10T03:00:00Z', '2026-12-10T05:04:59Z', '2028-07-10T10:00:00Z']) {
            const time = serviceTime_.appGetMetroServiceTime(new Date(iso), timetable.timeZone, timetable.holidays);
            assert.equal(schedule_.appGetScheduledMetroTrains(timetable, time).length, 0);
        }
    });
}

test('Los tres cambios de tren conservan el enlace, pero utilizan frecuencias y recorridos propios', () => {
    for (const [first, second, shared] of [['7b', '7a', '286'], ['9A', '9B', '182'], ['10b', '10a', '274']]) {
        const a = timetables.get(first);
        const b = timetables.get(second);
        const codesA = a.directions[0].stationCodes;
        const codesB = b.directions[0].stationCodes;
        assert.equal(codesA.at(-1), shared);
        assert.equal(codesB[0], shared);
        assert.deepEqual(codesA.filter((code) => codesB.includes(code)), [shared]);
        assert.notDeepEqual(a.frequencyPeriods, b.frequencyPeriods);
    }
});
