const test = require('node:test');
const assert = require('node:assert/strict');
let scale_;
let constants_;

test.before(async () => {
    scale_ = await import('../web/src/scripts/map/metro-scale.js');
    constants_ = await import('../web/src/scripts/config/constants.js');
});
const appNear = (actual, expected) => assert(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

test('Vías y vagones son legibles de lejos y no exceden los límites al acercar', () => {
    for (const metersPerPixel of [0.05, 0.125, 1, 2.5, 20, 100, 1000]) {
        const dimensions = scale_.appGetMetroStyleDimensions(metersPerPixel);
        const wagonWidth = constants_.METRO_DIMENSIONS.trainWidth * constants_.METRO_ICON_PIXELS_PER_METER * dimensions.trainScale;
        assert(dimensions.trackWidth >= constants_.METRO_VISIBILITY.minTrackWidthPixels);
        assert(dimensions.trackWidth <= constants_.METRO_VISIBILITY.maxTrackWidthPixels);
        assert(wagonWidth >= constants_.METRO_VISIBILITY.minTrainWidthPixels - 1e-10);
        assert(wagonWidth <= constants_.METRO_VISIBILITY.maxTrainWidthPixels + 1e-10);
        const wagonLength = constants_.METRO_DIMENSIONS.trainLength * constants_.METRO_ICON_PIXELS_PER_METER * dimensions.trainScale;
        appNear(wagonLength / wagonWidth, constants_.METRO_DIMENSIONS.trainLength / constants_.METRO_DIMENSIONS.trainWidth);
    }
});

test('La separación de ida y vuelta mantiene los vagones fuera del contorno con cualquier zoom', () => {
    for (const metersPerPixel of [0.1, 1, 50]) {
        const dimensions = scale_.appGetMetroStyleDimensions(metersPerPixel);
        const offset = Math.abs(dimensions.trainDisplacement[1]);
        const wagonWidth = constants_.METRO_DIMENSIONS.trainWidth * constants_.METRO_ICON_PIXELS_PER_METER * dimensions.trainScale;
        const gap = offset - wagonWidth / 2 - dimensions.trackWidth / 2;
        assert(gap >= constants_.METRO_VISIBILITY.minGapPixels - 1e-10);
        assert(gap <= constants_.METRO_VISIBILITY.maxGapPixels + 1e-10);
        assert(offset - wagonWidth / 2 >= dimensions.trackOutlineWidth / 2 - 1e-10);
    }
});

test('En las escalas intermedias se mantienen las proporciones métricas configuradas', () => {
    for (const metersPerPixel of [0.8, 1]) {
        const dimensions = scale_.appGetMetroStyleDimensions(metersPerPixel);
        const wagonWidth = constants_.METRO_DIMENSIONS.trainWidth * constants_.METRO_ICON_PIXELS_PER_METER * dimensions.trainScale;
        appNear(dimensions.trackWidth * metersPerPixel, constants_.METRO_DIMENSIONS.trackWidth);
        appNear(wagonWidth * metersPerPixel, constants_.METRO_DIMENSIONS.trainWidth);
    }
});
