import * as constants_ from '../config/constants.js';
import * as openlayers_ from '../loaders/openlayers.js';

// Conserva las proporciones métricas dentro de unos límites visuales configurables.
export function appGetMetroStyleDimensions(metersPerPixel) {
    const pixelsPerMeter = 1 / metersPerPixel;
    const appClamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
    const trackWidth = appClamp(constants_.METRO_DIMENSIONS.trackWidth * pixelsPerMeter,
        constants_.METRO_VISIBILITY.minTrackWidthPixels, constants_.METRO_VISIBILITY.maxTrackWidthPixels);
    const trainWidth = appClamp(constants_.METRO_DIMENSIONS.trainWidth * pixelsPerMeter,
        constants_.METRO_VISIBILITY.minTrainWidthPixels, constants_.METRO_VISIBILITY.maxTrainWidthPixels);
    const border = appClamp(constants_.METRO_DIMENSIONS.trackBorder * pixelsPerMeter,
        constants_.METRO_VISIBILITY.minBorderPixels, constants_.METRO_VISIBILITY.maxBorderPixels);
    const gap = Math.max(border, appClamp(constants_.METRO_DIMENSIONS.trainGap * pixelsPerMeter,
        constants_.METRO_VISIBILITY.minGapPixels, constants_.METRO_VISIBILITY.maxGapPixels));
    const sideOffset = trackWidth / 2 + gap + trainWidth / 2;
    return {
        trackWidth,
        trackOutlineWidth: trackWidth + 2 * border,
        trainScale: trainWidth / (constants_.METRO_DIMENSIONS.trainWidth * constants_.METRO_ICON_PIXELS_PER_METER),
        trainDisplacement: [0, -sideOffset],
    };
}

export function appGetMetroMapDimensions(resolution, coordinate) {
    // EPSG:3857 deforma las distancias según la latitud: usa metros sobre el terreno.
    const metersPerPixel = openlayers_.ol.proj.getPointResolution(constants_.MAP_PROJECTION, resolution, coordinate, 'm');
    return appGetMetroStyleDimensions(metersPerPixel);
}
