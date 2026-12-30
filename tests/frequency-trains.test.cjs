const test = require('node:test');
const assert = require('node:assert/strict');
let schedule_;
test.before(async () => {
    schedule_ = await import('../web/src/scripts/schedule/train-schedule.js');
});
const timetable = {
    serviceWindow: { firstMinute: 365, lastMinute: 1530 },
    frequencyPeriods: { weekday: [[365, 420, 5, 5], [420, 1440, 3, 5], [1440, 1560, 15, 15]] },
    directions: [{ id: 'test-forward', destination: 'C', stationCodes: ['A', 'B', 'C'], runningMinutes: [0, 5, 10] }],
};
const appAt = (minute, options = {}) => schedule_.appGetScheduledMetroTrains(timetable, {
    dayType: 'weekday', serviceDate: '2026-12-10', calendarKnown: true, seconds: minute * 60, ...options,
});

test('Las frecuencias no generan trenes antes de abrir, después de terminar ni fuera de calendario', () => {
    assert.equal(appAt(364.99).length, 0);
    assert.equal(appAt(365).length, 1);
    assert.equal(appAt(1540).length, 1);
    assert.equal(appAt(1540.01).length, 0);
    assert.equal(appAt(480, { calendarKnown: false }).length, 0);
});

test('Las salidas en cambios de franja son únicas y las posiciones no adelantan estaciones', () => {
    const trains = appAt(424);
    assert.equal(new Set(trains.map((train) => train.id)).size, trains.length);
    assert.equal(trains.filter((train) => train.id.endsWith('-25200')).length, 1);
    assert.equal(trains.find((train) => train.id.endsWith('-25200')).stationCode, 'A');
    assert(trains.every((train) => train.passSeconds <= 424 * 60));
    assert.equal(appAt(425).find((train) => train.id.endsWith('-25200')).stationCode, 'B');
    assert.deepEqual(trains, appAt(424));
});

test('Una circular recorre el tramo de cierre y vuelve a su estación de origen', () => {
    const circular = { ...timetable, directions: [{ ...timetable.directions[0], stationCodes: ['A', 'B', 'C', 'A'], runningMinutes: [0, 5, 10, 15] }] };
    const appAtCircle = (seconds) => schedule_.appGetScheduledMetroTrains(circular, { dayType: 'weekday', serviceDate: '2026-12-10', calendarKnown: true, seconds });
    const appFirstTrip = (train) => train.id.endsWith(`-${365 * 60}`);
    assert.equal(appAtCircle(379 * 60).find(appFirstTrip).stationCode, 'C');
    assert.equal(appAtCircle(380 * 60).find(appFirstTrip).stationCode, 'A');
    assert(!appAtCircle(380 * 60 + 1).some(appFirstTrip));
});

test('Se respetan las ventanas y frecuencias específicas de cada sentido y tipo de día', () => {
    const custom = {
        ...timetable,
        frequencyPeriods: { ...timetable.frequencyPeriods, sunday: [[365, 1560, 10, 10]] },
        directions: [{ ...timetable.directions[0], firstDepartureMinutes: { sunday: 368 }, lastDepartureMinutes: { sunday: 1380 } }],
    };
    const appService = (minute) => schedule_.appGetScheduledMetroTrains(custom, { dayType: 'sunday', serviceDate: '2026-12-13', calendarKnown: true, seconds: minute * 60 });
    assert.equal(appService(365).length, 0);
    assert.equal(appService(368).length, 1);
    assert.equal(appService(1390.01).length, 0);
});

test('El tramo TFM aplica las frecuencias de sábado en los viernes festivos', () => {
    const custom = {
        ...timetable, fridayHolidayAsSaturday: true,
        frequencyPeriods: { sunday: [[365, 1560, 15, 15]], saturday: [[365, 1560, 5, 5]] },
    };
    const service = { dayType: 'sunday', serviceDate: '2026-12-25', calendarKnown: true, seconds: 375 * 60 };
    assert.equal(schedule_.appGetScheduledMetroTrains(custom, service).length, 3);
    assert.equal(schedule_.appGetScheduledMetroTrains({ ...custom, fridayHolidayAsSaturday: false }, service).length, 1);
});
