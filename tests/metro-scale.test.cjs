const test = require('node:test');
const assert = require('node:assert/strict');
let getMetroStyleDimensions;
let METRO_DIMENSIONS;
let METRO_ICON_PIXELS_PER_METER;
test.before(async () => {
    ({ getMetroStyleDimensions } = await import('../src/scripts/map/metro-scale.js'));
    ({ METRO_DIMENSIONS, METRO_ICON_PIXELS_PER_METER } = await import('../src/scripts/config/constants.js'));
});
const near = (actual, expected) => assert(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

test('Vías y vagones conservan sus medidas en metros a todas las resoluciones, sin mínimos en píxeles', () => {
    for (const metersPerPixel of [0.05, 0.125, 1, 2.5, 20, 100, 1000]) {
        const dimensions = getMetroStyleDimensions(metersPerPixel);
        near(dimensions.trackWidth * metersPerPixel, 4);
        near(dimensions.trackOutlineWidth * metersPerPixel, 4.8);
        near(160 * dimensions.trainScale * metersPerPixel, 16);
        near(24 * dimensions.trainScale * metersPerPixel, 2.4);
        near(Math.abs(dimensions.trainDisplacement[1]) * metersPerPixel, 3.6);
    }
});

test('La separación de ida y vuelta conserva el hueco físico respecto a la línea y su contorno', () => {
    const { trackWidth, trackBorder, trainWidth, trainGap } = METRO_DIMENSIONS;
    for (const metersPerPixel of [0.1, 1, 50]) {
        const dimensions = getMetroStyleDimensions(metersPerPixel);
        const offset = Math.abs(dimensions.trainDisplacement[1]);
        const wagonWidth = METRO_DIMENSIONS.trainWidth * METRO_ICON_PIXELS_PER_METER * dimensions.trainScale;
        near((offset - wagonWidth / 2 - dimensions.trackWidth / 2) * metersPerPixel, trainGap);
        assert(offset - wagonWidth / 2 >= dimensions.trackOutlineWidth / 2 - 1e-10);
        near(offset * metersPerPixel, trackWidth / 2 + trainWidth / 2 + trainGap);
        assert(trainGap >= trackBorder);
    }
});
