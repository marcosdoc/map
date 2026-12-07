import { MAP_PROJECTION, METRO_DIMENSIONS, METRO_ICON_PIXELS_PER_METER } from '../config/constants.js';
import { ol } from '../loaders/openlayers.js';

// No se aplica un tamaño mínimo en píxeles: todas las dimensiones conservan su escala real.
export function getMetroStyleDimensions(metersPerPixel) {
    const pixelsPerMeter = 1 / metersPerPixel;
    const sideOffset = METRO_DIMENSIONS.trackWidth / 2 + METRO_DIMENSIONS.trainGap
        + METRO_DIMENSIONS.trainWidth / 2;
    return {
        trackWidth: METRO_DIMENSIONS.trackWidth * pixelsPerMeter,
        trackOutlineWidth: (METRO_DIMENSIONS.trackWidth + 2 * METRO_DIMENSIONS.trackBorder) * pixelsPerMeter,
        trainScale: pixelsPerMeter / METRO_ICON_PIXELS_PER_METER,
        trainDisplacement: [0, -sideOffset * pixelsPerMeter],
    };
}

export function getMetroMapDimensions(resolution, coordinate) {
    // EPSG:3857 deforma las distancias según la latitud: usa metros sobre el terreno.
    const metersPerPixel = ol.proj.getPointResolution(MAP_PROJECTION, resolution, coordinate, 'm');
    return getMetroStyleDimensions(metersPerPixel);
}
