// Los extremos de una circular también tienen una estación anterior y otra siguiente.
export function appGetMetroStationNeighbours(stationCodes, stationCode, circular = false) {
    const codes = [...new Set(stationCodes)];
    const index = codes.indexOf(stationCode);
    return {
        previous: codes[index - 1] ?? (circular ? codes.at(-1) : stationCode),
        next: codes[index + 1] ?? (circular ? codes[0] : stationCode),
    };
}

// Proyecta la estación sobre la vía y obtiene la tangente local en el sentido de ida.
export function appGetMetroTrackPlacement(coordinate, paths, forward) {
    let closest;
    let minimumDistance = Infinity;
    for (const path of paths) {
        for (let index = 1; index < path.length; index += 1) {
            const start = path[index - 1];
            const end = path[index];
            const dx = end[0] - start[0];
            const dy = end[1] - start[1];
            const lengthSquared = dx * dx + dy * dy;
            if (lengthSquared === 0) {
                continue;
            }
            const fraction = Math.max(0, Math.min(1,
                ((coordinate[0] - start[0]) * dx + (coordinate[1] - start[1]) * dy) / lengthSquared,
            ));
            const point = [start[0] + fraction * dx, start[1] + fraction * dy];
            const distance = (coordinate[0] - point[0]) ** 2 + (coordinate[1] - point[1]) ** 2;
            if (distance < minimumDistance) {
                minimumDistance = distance;
                // El orden de los vértices del GeoJSON puede diferir del orden del horario.
                const sign = dx * forward[0] + dy * forward[1] < 0 ? -1 : 1;
                closest = {
                    coordinate: point,
                    // El mapa tiene el eje Y hacia arriba y los iconos giran en sentido horario.
                    rotation: -Math.atan2(sign * dy, sign * dx),
                };
            }
        }
    }
    return closest;
}
