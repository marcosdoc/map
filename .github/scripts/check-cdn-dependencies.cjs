const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function appCheckCdnDependencies(manifest, lock, sources) {
    const version = manifest.dependencies?.ol;
    assert.match(version ?? '', /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, 'OpenLayers debe tener una versión exacta.');
    assert.equal(lock.packages?.['']?.dependencies?.ol, version, 'El manifiesto y el lockfile no coinciden.');
    assert.equal(lock.packages?.['node_modules/ol']?.version, version, 'El lockfile no resuelve la versión auditada.');
    assert.equal(sources.length, 2, 'Se deben comprobar el JavaScript y el CSS de OpenLayers.');

    for (const source of sources) {
        const versions = [...source.matchAll(/https:\/\/cdn\.jsdelivr\.net\/npm\/ol@([^/\s'"]+)\//g)].map(match => match[1]);
        assert.deepEqual(versions, [version], 'La versión del CDN debe coincidir con la dependencia auditada.');
    }

    return version;
}

if (require.main === module) {
    try {
        const root = path.resolve(__dirname, '../..');
        const appRead = file => fs.readFileSync(path.join(root, file), 'utf8');
        const version = appCheckCdnDependencies(
            JSON.parse(appRead('package.json')),
            JSON.parse(appRead('package-lock.json')),
            [appRead('web/src/scripts/loaders/openlayers.js'), appRead('web/src/styles/main.css')],
        );
        console.log('OpenLayers: la versión del CDN coincide con el inventario auditado (' + version + ').');
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}

module.exports = { appCheckCdnDependencies };
