const fs = require('node:fs');
const path = require('node:path');

function appCountBlockingResults(report) {
    if (report.version !== '2.1.0' || !Array.isArray(report.runs) || !report.runs.length) {
        throw new Error('El informe SARIF no contiene una ejecución válida.');
    }

    let blocking = 0;
    for (const run of report.runs) {
        if (!run.tool?.driver) throw new Error('El informe SARIF no identifica la herramienta de análisis.');
        if (run.invocations?.some(invocation => invocation.executionSuccessful === false)) {
            throw new Error('CodeQL ha informado de un análisis incompleto.');
        }
        const results = run.results ?? [];
        if (!Array.isArray(results)) throw new Error('Resultados SARIF inválidos.');
        for (const result of results) {
            const componentIndex = result.rule?.toolComponent?.index;
            const component = componentIndex === undefined ? run.tool?.driver : run.tool?.extensions?.[componentIndex];
            const rules = component?.rules ?? [];
            const ruleId = result.ruleId ?? result.rule?.id;
            const ruleIndex = result.rule?.index ?? result.ruleIndex;
            const rule = ruleId === undefined ? rules[ruleIndex] : rules.find(candidate => candidate.id === ruleId);
            if (!rule) throw new Error('No se puede determinar la regla de un resultado SARIF.');

            const severity = rule.properties?.['security-severity'];
            if (severity !== undefined) {
                if (!['string', 'number'].includes(typeof severity) || String(severity).trim() === '') {
                    throw new Error('Severidad de seguridad inválida.');
                }
                const score = Number(severity);
                if (!Number.isFinite(score) || score < 0 || score > 10) throw new Error('Severidad de seguridad inválida.');
                if (score >= 7) blocking++;
            } else if ((result.level ?? rule.defaultConfiguration?.level) === 'error') {
                blocking++;
            }
        }
    }
    return blocking;
}

function appCheckDirectory(directory) {
    if (!directory) throw new Error('No se ha recibido el directorio de resultados de CodeQL.');
    const files = fs.readdirSync(directory).filter(file => file.endsWith('.sarif'));
    if (!files.length) throw new Error('CodeQL no ha generado ningún informe SARIF.');
    return files.reduce((total, file) => total + appCountBlockingResults(
        JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8')),
    ), 0);
}

if (require.main === module) {
    try {
        const count = appCheckDirectory(process.argv[2]);
        if (count) {
            console.error('SAST bloqueado: ' + count + ' hallazgos altos, críticos o errores sin severidad de seguridad.');
            process.exitCode = 1;
        } else {
            console.log('SAST: sin hallazgos que bloqueen el despliegue.');
        }
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}

module.exports = { appCountBlockingResults, appCheckDirectory };
