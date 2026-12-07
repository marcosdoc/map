// Cada botón controla el recorrido, las estaciones y los nombres de una línea completa.
function createMetroLineControls(target, lines) {
    const controls = document.getElementById(target);
    const buttons = document.createDocumentFragment();

    lines.forEach((line) => {
        const name = line.id === 'R' ? 'Ramal Ópera–Príncipe Pío' : `Línea ${line.id}`;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'metro-line-button';
        button.dataset.lineId = line.id;
        button.setAttribute('aria-label', name);
        button.setAttribute('aria-controls', 'map');
        button.setAttribute('aria-pressed', 'true');
        button.title = `Ocultar ${name}`;

        // Los SVG locales mantienen los distintivos oficiales sin consultas a Metro de Madrid.
        const logo = document.createElement('img');
        logo.src = `./assets/images/metro/linea-${line.id}.svg`;
        logo.alt = '';
        logo.width = 36;
        logo.height = 36;
        logo.draggable = false;
        button.append(logo);

        button.addEventListener('click', () => {
            const visible = button.getAttribute('aria-pressed') !== 'true';
            line.layers.forEach((layer) => layer.setVisible(visible));
            button.setAttribute('aria-pressed', String(visible));
            button.title = `${visible ? 'Ocultar' : 'Mostrar'} ${name}`;
        });
        buttons.append(button);
    });

    controls.replaceChildren(buttons);
}
