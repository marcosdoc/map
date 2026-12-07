const test = require('node:test');
const assert = require('node:assert/strict');

let getMetroTrackPlacement;
let getMetroStationNeighbours;
let getMetroStyleDimensions;
test.before(async () => {
    ({ getMetroTrackPlacement, getMetroStationNeighbours } = await import('../src/scripts/map/metro-track.js'));
    ({ getMetroStyleDimensions } = await import('../src/scripts/map/metro-scale.js'));
});

test('La orientación de las circulares conecta ambos extremos sin perder ni repetir vecinos', () => {
    const codes = ['A', 'B', 'C', 'A'];
    assert.deepEqual(getMetroStationNeighbours(codes, 'A', true), { previous: 'C', next: 'B' });
    assert.deepEqual(getMetroStationNeighbours(codes, 'C', true), { previous: 'B', next: 'A' });
    assert.deepEqual(getMetroStationNeighbours(['A', 'B', 'C'], 'A'), { previous: 'A', next: 'B' });
    assert.deepEqual(getMetroStationNeighbours(['A', 'B', 'C'], 'C'), { previous: 'B', next: 'C' });
});

const near = (actual, expected) => assert(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

test('Ajusta el andén a la vía y alinea el vagón en tramos horizontales, verticales y diagonales', () => {
    for (const [station, path, forward, expectedPoint, expectedRotation] of [
        [[4, 2], [[0, 0], [10, 0]], [10, 0], [4, 0], 0],
        [[2, 4], [[0, 0], [0, 10]], [0, 10], [0, 4], -Math.PI / 2],
        [[3, 5], [[0, 0], [10, 10]], [10, 10], [4, 4], -Math.PI / 4],
    ]) {
        const placement = getMetroTrackPlacement(station, [path], forward);
        assert.deepEqual(placement.coordinate, expectedPoint);
        near(placement.rotation, expectedRotation);
    }
});

test('Sigue la tangente local de una curva en vez de la recta entre estaciones', () => {
    const placement = getMetroTrackPlacement([10.1, 5], [[[0, 0], [10, 0], [10, 10]]], [10, 10]);
    assert.deepEqual(placement.coordinate, [10, 5]);
    near(placement.rotation, -Math.PI / 2);
});

test('Conserva el sentido aunque los tramos o los vértices del GeoJSON estén invertidos', () => {
    const station = [7, 6];
    const paths = [[[0, 0], [5, 5]], [[5, 5], [10, 10]]];
    const normal = getMetroTrackPlacement(station, paths, [10, 10]);
    const inverted = getMetroTrackPlacement(station, paths.toReversed().map((path) => path.toReversed()), [10, 10]);
    assert.deepEqual(inverted.coordinate, normal.coordinate);
    near(inverted.rotation, normal.rotation);
});

test('El desplazamiento girado conserva la separación en metros y los lados opuestos con cualquier zoom', () => {
    for (const metersPerPixel of [0.1, 1, 50]) {
        const distance = -getMetroStyleDimensions(metersPerPixel).trainDisplacement[1];
        for (const forward of [[10, 0], [0, 10], [10, 10], [-10, 10], [10, -10]]) {
            const { rotation } = getMetroTrackPlacement([0, 0], [[[0, 0], forward]], forward);
            // OpenLayers aplica el desplazamiento al ancla antes de girar el icono.
            const offset = (angle) => [-distance * Math.sin(angle), distance * Math.cos(angle)];
            const outbound = offset(rotation);
            const inbound = offset(rotation + Math.PI);
            near(Math.hypot(...outbound) * metersPerPixel, 3.6);
            near(outbound[0], -inbound[0]);
            near(outbound[1], -inbound[1]);
            near(outbound[0] * forward[0] - outbound[1] * forward[1], 0);
        }
    }
});

test('Resuelve los extremos de línea e ignora vértices duplicados y trazados vacíos', () => {
    const paths = [[], [[0, 0]], [[0, 0], [0, 0], [10, 0]]];
    assert.deepEqual(getMetroTrackPlacement([-1, 1], paths, [10, 0]).coordinate, [0, 0]);
    assert.deepEqual(getMetroTrackPlacement([11, 1], paths, [10, 0]).coordinate, [10, 0]);
    assert.equal(getMetroTrackPlacement([0, 0], paths.slice(0, 2), [10, 0]), undefined);
});
