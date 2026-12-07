const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const code = fs.readFileSync(path.join(root, 'src/scripts/data-loader.js'), 'utf8');
const createLoader = (fetch) => vm.runInNewContext(`${code}\nloadJsonData`, { fetch });

test('Carga el horario JSON sin ejecutarlo como JavaScript', async () => {
    const timetable = JSON.parse(fs.readFileSync(path.join(root, 'data/metro-line-1-timetable.json'), 'utf8'));
    const load = createLoader(async (url) => {
        assert.equal(url, './data/metro-line-1-timetable.json');
        return { ok: true, json: async () => timetable };
    });
    assert.equal(await load('./data/metro-line-1-timetable.json'), timetable);
});

test('Informa de un JSON ausente aunque el servidor devuelva una página de error', async () => {
    const load = createLoader(async () => ({ ok: false, status: 404 }));
    await assert.rejects(load('./data/missing.json'), /missing\.json: HTTP 404/);
});

test('Propaga los fallos de lectura y JSON mal formado al arranque de la página', async () => {
    const missingNetwork = createLoader(async () => { throw new Error('Failed to fetch'); });
    await assert.rejects(missingNetwork('./data/map-sources.json'), /Failed to fetch/);
    const invalidJson = createLoader(async () => ({ ok: true, json: async () => JSON.parse('{invalid') }));
    await assert.rejects(invalidJson('./data/map-sources.json'), /JSON|property name/i);
});

test('Los ficheros de datos usan JSON válido y no contienen scripts JS', () => {
    const files = fs.readdirSync(path.join(root, 'data'));
    assert(!files.some((file) => /\.(?:c|m)?js$/i.test(file)));
    for (const file of files.filter((file) => file.endsWith('.json'))) {
        assert.doesNotThrow(() => JSON.parse(fs.readFileSync(path.join(root, 'data', file), 'utf8')), file);
    }
});
