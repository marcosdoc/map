const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const codeql_ = require('../.github/scripts/check-codeql-results.cjs');
const cdn_ = require('../.github/scripts/check-cdn-dependencies.cjs');

const appReport = (score, level = 'warning') => ({
    version: '2.1.0',
    runs: [{
        tool: { driver: { rules: [{ id: 'test/rule', properties: score === undefined ? {} : { 'security-severity': score } }] } },
        results: [{ ruleId: 'test/rule', level }],
    }],
});

test('SAST bloquea hallazgos altos y críticos aunque SARIF los marque como warning', () => {
    for (const score of ['7.0', '8.9', '9.8', 10]) {
        assert.equal(codeql_.appCountBlockingResults(appReport(score)), 1);
    }
    assert.equal(codeql_.appCountBlockingResults(appReport('6.9', 'error')), 0);
    assert.equal(codeql_.appCountBlockingResults(appReport(undefined, 'error')), 1);
    assert.equal(codeql_.appCountBlockingResults(appReport(undefined, 'warning')), 0);
});

test('SAST interpreta reglas de packs de CodeQL y referencias por índice', () => {
    const value = appReport('9.0');
    const run = value.runs[0];
    run.tool.extensions = [run.tool.driver];
    run.tool.driver = { rules: [] };
    run.results = [{ rule: { index: 0, toolComponent: { index: 0 } } }];
    assert.equal(codeql_.appCountBlockingResults(value), 1);
});

test('SAST rechaza informes incompletos, severidades inválidas y reglas ausentes', () => {
    for (const score of ['', 'NaN', 'high', -1, 11, null]) {
        assert.throws(() => codeql_.appCountBlockingResults(appReport(score)));
    }
    assert.throws(() => codeql_.appCountBlockingResults({ version: '2.1.0', runs: [] }));
    assert.throws(() => codeql_.appCountBlockingResults({ version: '2.1.0', runs: [{ results: [] }] }));
    const failed = appReport('1.0');
    failed.runs[0].invocations = [{ executionSuccessful: false }];
    assert.throws(() => codeql_.appCountBlockingResults(failed));
    const missingRule = appReport('9.0');
    missingRule.runs[0].tool.driver.rules = [];
    assert.throws(() => codeql_.appCountBlockingResults(missingRule));
});

test('SAST falla sin informe y su CLI devuelve error con un hallazgo crítico', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'map-sast-test-'));
    try {
        assert.throws(() => codeql_.appCheckDirectory(directory));
        const file = path.join(directory, 'javascript.sarif');
        fs.writeFileSync(file, JSON.stringify(appReport('9.8')));
        const script = path.resolve(__dirname, '../.github/scripts/check-codeql-results.cjs');
        const blocked = spawnSync(process.execPath, [script, directory], { encoding: 'utf8' });
        assert.equal(blocked.status, 1);
        fs.writeFileSync(file, JSON.stringify({ version: '2.1.0', runs: [{ tool: { driver: { name: 'CodeQL' } }, results: [] }] }));
        const clean = spawnSync(process.execPath, [script, directory], { encoding: 'utf8' });
        assert.equal(clean.status, 0);
    } finally {
        const target = path.resolve(directory);
        const temporaryRoot = path.resolve(os.tmpdir());
        assert(target.startsWith(temporaryRoot + path.sep) && /^map-sast-test-[A-Za-z0-9]+$/.test(path.basename(target)));
        fs.rmSync(target, { recursive: true, force: true });
    }
});

const version = '10.11.0';
const manifest = { dependencies: { ol: version } };
const lock = { packages: { '': manifest, 'node_modules/ol': { version } } };
const sources = [
    'https://cdn.jsdelivr.net/npm/ol@' + version + '/dist/ol.js',
    'https://cdn.jsdelivr.net/npm/ol@' + version + '/ol.css',
];

test('SCA exige que el CDN, el manifiesto y el lockfile usen la misma versión exacta', () => {
    assert.equal(cdn_.appCheckCdnDependencies(manifest, lock, sources), version);
    assert.throws(() => cdn_.appCheckCdnDependencies({ dependencies: { ol: '^' + version } }, lock, sources));
    assert.throws(() => cdn_.appCheckCdnDependencies(manifest, lock, [sources[0], sources[1].replace(version, '0.0.0')]));
    assert.throws(() => cdn_.appCheckCdnDependencies(manifest, { packages: {} }, sources));
    assert.throws(() => cdn_.appCheckCdnDependencies(manifest, lock, sources.slice(0, 1)));
});

test('SCA comprueba las versiones que usa realmente el mapa', () => {
    const root = path.resolve(__dirname, '..');
    const appRead = file => fs.readFileSync(path.join(root, file), 'utf8');
    assert.doesNotThrow(() => cdn_.appCheckCdnDependencies(
        JSON.parse(appRead('package.json')),
        JSON.parse(appRead('package-lock.json')),
        [appRead('web/src/scripts/loaders/openlayers.js'), appRead('web/src/styles/main.css')],
    ));
});
