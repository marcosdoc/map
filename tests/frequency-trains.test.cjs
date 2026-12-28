const test = require('node:test');
const assert = require('node:assert/strict');
let getScheduledMetroTrains;
test.before(async () => {
    ({ getScheduledMetroTrains } = await import('../web/src/scripts/schedule/train-schedule.js'));
});
const timetable = {
    serviceWindow: { firstMinute: 365, lastMinute: 1530 },
    frequencyPeriods: { weekday: [[365, 420, 5, 5], [420, 1440, 3, 5], [1440, 1560, 15, 15]] },
    directions: [{ id: 'test-forward', destination: 'C', stationCodes: ['A', 'B', 'C'], runningMinutes: [0, 5, 10] }],
};
const at = (minute, options = {}) => getScheduledMetroTrains(timetable, {
    dayType: 'weekday', serviceDate: '2026-12-10', calendarKnown: true, seconds: minute * 60, ...options,
});

test('Las frecuencias no generan trenes antes de abrir, después de terminar ni fuera de calendario', () => {
    assert.equal(at(364.99).length, 0);
    assert.equal(at(365).length, 1);
    assert.equal(at(1540).length, 1);
    assert.equal(at(1540.01).length, 0);
    assert.equal(at(480, { calendarKnown: false }).length, 0);
});

test('Las salidas en cambios de franja son únicas y las posiciones no adelantan estaciones', () => {
    const trains = at(424);
    assert.equal(new Set(trains.map((train) => train.id)).size, trains.length);
    assert.equal(trains.filter((train) => train.id.endsWith('-25200')).length, 1);
    assert.equal(trains.find((train) => train.id.endsWith('-25200')).stationCode, 'A');
    assert(trains.every((train) => train.passSeconds <= 424 * 60));
    assert.equal(at(425).find((train) => train.id.endsWith('-25200')).stationCode, 'B');
    assert.deepEqual(trains, at(424));
});

test('Una circular recorre el tramo de cierre y vuelve a su estación de origen', () => {
    const circular = { ...timetable, directions: [{ ...timetable.directions[0], stationCodes: ['A', 'B', 'C', 'A'], runningMinutes: [0, 5, 10, 15] }] };
    const atCircle = (seconds) => getScheduledMetroTrains(circular, { dayType: 'weekday', serviceDate: '2026-12-10', calendarKnown: true, seconds });
    const firstTrip = (train) => train.id.endsWith(`-${365 * 60}`);
    assert.equal(atCircle(379 * 60).find(firstTrip).stationCode, 'C');
    assert.equal(atCircle(380 * 60).find(firstTrip).stationCode, 'A');
    assert(!atCircle(380 * 60 + 1).some(firstTrip));
});

test('Se respetan las ventanas y frecuencias específicas de cada sentido y tipo de día', () => {
    const custom = {
        ...timetable,
        frequencyPeriods: { ...timetable.frequencyPeriods, sunday: [[365, 1560, 10, 10]] },
        directions: [{ ...timetable.directions[0], firstDepartureMinutes: { sunday: 368 }, lastDepartureMinutes: { sunday: 1380 } }],
    };
    const service = (minute) => getScheduledMetroTrains(custom, { dayType: 'sunday', serviceDate: '2026-12-13', calendarKnown: true, seconds: minute * 60 });
    assert.equal(service(365).length, 0);
    assert.equal(service(368).length, 1);
    assert.equal(service(1390.01).length, 0);
});

test('El tramo TFM aplica las frecuencias de sábado en los viernes festivos', () => {
    const custom = {
        ...timetable, fridayHolidayAsSaturday: true,
        frequencyPeriods: { sunday: [[365, 1560, 15, 15]], saturday: [[365, 1560, 5, 5]] },
    };
    const service = { dayType: 'sunday', serviceDate: '2026-12-25', calendarKnown: true, seconds: 375 * 60 };
    assert.equal(getScheduledMetroTrains(custom, service).length, 3);
    assert.equal(getScheduledMetroTrains({ ...custom, fridayHolidayAsSaturday: false }, service).length, 1);
});
