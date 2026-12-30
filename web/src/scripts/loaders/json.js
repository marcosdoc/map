// Lee los datos JSON por HTTP sin convertirlos en scripts ni duplicarlos en el HTML.
export async function appLoadJsonData(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`No se pudo cargar ${url}: HTTP ${response.status}`);
    }
    return response.json();
}
