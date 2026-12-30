// Cada botón controla el recorrido, las estaciones y los nombres de una línea completa.
export function appCreateMetroLineControls(target, lines) {
    const controls = document.getElementById(target);
    const buttons = document.createDocumentFragment();
    const lineControls = [];

    const allButton = document.createElement('button');
    allButton.type = 'button';
    allButton.className = 'metro-line-button metro-all-lines-button';
    allButton.setAttribute('aria-label', 'Todas las líneas');
    allButton.setAttribute('aria-controls', 'map');

    const badge = document.createElement('span');
    badge.className = 'metro-line-badge';
    badge.textContent = 'Todas';
    allButton.append(badge);
    buttons.append(allButton);

    // Comparte la actualización de capas y botones entre el control individual y el global.
    const appSetLineVisible = (line, button, visible) => {
        line.layers.forEach((layer) => layer.setVisible(visible));
        button.setAttribute('aria-pressed', String(visible));
        button.title = `${visible ? 'Ocultar' : 'Mostrar'} ${button.getAttribute('aria-label')}`;
    };

    const appUpdateAllButton = () => {
        const activeCount = lineControls.filter(({ button }) => button.getAttribute('aria-pressed') === 'true').length;
        const allVisible = activeCount === lineControls.length;
        allButton.setAttribute('aria-pressed', allVisible ? 'true' : activeCount === 0 ? 'false' : 'mixed');
        allButton.title = `${allVisible ? 'Ocultar' : 'Mostrar'} todas las líneas`;
    };

    // Si hay una selección parcial, la siguiente pulsación muestra todas las líneas.
    allButton.addEventListener('click', () => {
        const visible = allButton.getAttribute('aria-pressed') !== 'true';
        lineControls.forEach(({ line, button }) => appSetLineVisible(line, button, visible));
        appUpdateAllButton();
    });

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
            appSetLineVisible(line, button, visible);
            appUpdateAllButton();
        });
        lineControls.push({ line, button });
        buttons.append(button);
    });

    appUpdateAllButton();
    controls.replaceChildren(buttons);
}
