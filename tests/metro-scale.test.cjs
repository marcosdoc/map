const test = require('node:test');
const assert = require('node:assert/strict');
let getMetroStyleDimensions;
let METRO_DIMENSIONS;
let METRO_ICON_PIXELS_PER_METER;
let METRO_VISIBILITY;
test.before(async () => {
    ({ getMetroStyleDimensions } = await import('../web/src/scripts/map/metro-scale.js'));
    ({ METRO_DIMENSIONS, METRO_ICON_PIXELS_PER_METER, METRO_VISIBILITY } = await import('../web/src/scripts/config/constants.js'));
});
const near = (actual, expected) => assert(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

test('Vías y vagones son legibles de lejos y no exceden los límites al acercar', () => {
    for (const metersPerPixel of [0.05, 0.125, 1, 2.5, 20, 100, 1000]) {
        const dimensions = getMetroStyleDimensions(metersPerPixel);
        const wagonWidth = METRO_DIMENSIONS.trainWidth * METRO_ICON_PIXELS_PER_METER * dimensions.trainScale;
        assert(dimensions.trackWidth >= METRO_VISIBILITY.minTrackWidthPixels);
        assert(dimensions.trackWidth <= METRO_VISIBILITY.maxTrackWidthPixels);
        assert(wagonWidth >= METRO_VISIBILITY.minTrainWidthPixels - 1e-10);
        assert(wagonWidth <= METRO_VISIBILITY.maxTrainWidthPixels + 1e-10);
        const wagonLength = METRO_DIMENSIONS.trainLength * METRO_ICON_PIXELS_PER_METER * dimensions.trainScale;
        near(wagonLength / wagonWidth, METRO_DIMENSIONS.trainLength / METRO_DIMENSIONS.trainWidth);
    }
});

test('La separación de ida y vuelta mantiene los vagones fuera del contorno con cualquier zoom', () => {
    for (const metersPerPixel of [0.1, 1, 50]) {
        const dimensions = getMetroStyleDimensions(metersPerPixel);
        const offset = Math.abs(dimensions.trainDisplacement[1]);
        const wagonWidth = METRO_DIMENSIONS.trainWidth * METRO_ICON_PIXELS_PER_METER * dimensions.trainScale;
        const gap = offset - wagonWidth / 2 - dimensions.trackWidth / 2;
        assert(gap >= METRO_VISIBILITY.minGapPixels - 1e-10);
        assert(gap <= METRO_VISIBILITY.maxGapPixels + 1e-10);
        assert(offset - wagonWidth / 2 >= dimensions.trackOutlineWidth / 2 - 1e-10);
    }
});

test('En las escalas intermedias se mantienen las proporciones métricas configuradas', () => {
    for (const metersPerPixel of [0.8, 1]) {
        const dimensions = getMetroStyleDimensions(metersPerPixel);
        const wagonWidth = METRO_DIMENSIONS.trainWidth * METRO_ICON_PIXELS_PER_METER * dimensions.trainScale;
        near(dimensions.trackWidth * metersPerPixel, METRO_DIMENSIONS.trackWidth);
        near(wagonWidth * metersPerPixel, METRO_DIMENSIONS.trainWidth);
    }
});
