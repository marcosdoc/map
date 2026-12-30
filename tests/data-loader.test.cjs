const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../web');
const moduleReady = import('../web/src/scripts/loaders/json.js');

test('Carga el horario JSON sin ejecutarlo como JavaScript', async (context) => {
    const json_ = await moduleReady;
    const timetable = JSON.parse(fs.readFileSync(path.join(root, 'data/metro-line-1-timetable.json'), 'utf8'));
    context.mock.method(globalThis, 'fetch', async (url) => {
        assert.equal(url, './data/metro-line-1-timetable.json');
        return { ok: true, json: async () => timetable };
    });
    assert.equal(await json_.appLoadJsonData('./data/metro-line-1-timetable.json'), timetable);
});

test('Informa de un JSON ausente aunque el servidor devuelva una página de error', async (context) => {
    const json_ = await moduleReady;
    context.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 404 }));
    await assert.rejects(json_.appLoadJsonData('./data/missing.json'), /missing\.json: HTTP 404/);
});

test('Propaga los fallos de lectura y JSON mal formado al arranque de la página', async (context) => {
    const json_ = await moduleReady;
    context.mock.method(globalThis, 'fetch', async () => { throw new Error('Failed to fetch'); });
    await assert.rejects(json_.appLoadJsonData('./data/map-sources.json'), /Failed to fetch/);
    context.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => JSON.parse('{invalid') }));
    await assert.rejects(json_.appLoadJsonData('./data/map-sources.json'), /JSON|property name/i);
});

test('Los ficheros de datos usan JSON válido y no contienen scripts JS', () => {
    const files = fs.readdirSync(path.join(root, 'data'));
    assert(!files.some((file) => /\.(?:c|m)?js$/i.test(file)));
    for (const file of files.filter((file) => file.endsWith('.json'))) {
        assert.doesNotThrow(() => JSON.parse(fs.readFileSync(path.join(root, 'data', file), 'utf8')), file);
    }
});
