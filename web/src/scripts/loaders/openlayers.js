// Comparte la biblioteca entre módulos y conserva la versión utilizada por el visor.
export let ol;
let openLayersReady;

export function appLoadOpenLayers() {
    if (!openLayersReady) {
        openLayersReady = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/ol@10.11.0/dist/ol.js';
            script.async = true;
            script.onload = () => {
                if (!globalThis.ol) {
                    reject(new Error('OpenLayers no se ha inicializado'));
                    return;
                }
                ol = globalThis.ol;
                resolve(ol);
            };
            script.onerror = () => reject(new Error('No se pudo cargar OpenLayers'));
            document.head.append(script);
        });
    }
    return openLayersReady;
}
