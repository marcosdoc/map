import { MAP_PROJECTION, METRO_DIMENSIONS, METRO_ICON_PIXELS_PER_METER, METRO_VISIBILITY } from '../config/constants.js';
import { ol } from '../loaders/openlayers.js';

// Conserva las proporciones métricas dentro de unos límites visuales configurables.
export function getMetroStyleDimensions(metersPerPixel) {
    const pixelsPerMeter = 1 / metersPerPixel;
    const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
    const trackWidth = clamp(METRO_DIMENSIONS.trackWidth * pixelsPerMeter,
        METRO_VISIBILITY.minTrackWidthPixels, METRO_VISIBILITY.maxTrackWidthPixels);
    const trainWidth = clamp(METRO_DIMENSIONS.trainWidth * pixelsPerMeter,
        METRO_VISIBILITY.minTrainWidthPixels, METRO_VISIBILITY.maxTrainWidthPixels);
    const border = clamp(METRO_DIMENSIONS.trackBorder * pixelsPerMeter,
        METRO_VISIBILITY.minBorderPixels, METRO_VISIBILITY.maxBorderPixels);
    const gap = Math.max(border, clamp(METRO_DIMENSIONS.trainGap * pixelsPerMeter,
        METRO_VISIBILITY.minGapPixels, METRO_VISIBILITY.maxGapPixels));
    const sideOffset = trackWidth / 2 + gap + trainWidth / 2;
    return {
        trackWidth,
        trackOutlineWidth: trackWidth + 2 * border,
        trainScale: trainWidth / (METRO_DIMENSIONS.trainWidth * METRO_ICON_PIXELS_PER_METER),
        trainDisplacement: [0, -sideOffset],
    };
}

export function getMetroMapDimensions(resolution, coordinate) {
    // EPSG:3857 deforma las distancias según la latitud: usa metros sobre el terreno.
    const metersPerPixel = ol.proj.getPointResolution(MAP_PROJECTION, resolution, coordinate, 'm');
    return getMetroStyleDimensions(metersPerPixel);
}
