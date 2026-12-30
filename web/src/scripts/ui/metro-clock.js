import * as clock_ from '../schedule/clock-time.js';

// Sigue la hora actual o mantiene la elegida al arrastrar el deslizador.
export function appCreateMetroClock(target, timeZone, appOnTimeChange) {
    const controls = document.getElementById(target);
    controls.innerHTML = `
        <div class="metro-clock-panel">
            <div class="metro-clock-heading">
                <span class="metro-clock-label">Madrid</span>
                <output class="metro-clock-value" role="timer" aria-live="off" aria-label="Hora del mapa en Madrid"></output>
            </div>
            <input class="metro-time-slider" type="range" min="0" max="1439" step="1" aria-label="Elegir hora del mapa en Madrid" title="Arrastra para cambiar la hora; usa las flechas para ajustar los minutos">
        </div>
        <button class="metro-line-button metro-time-reset" type="button" title="Volver a la hora actual de Madrid" aria-label="Volver a la hora actual de Madrid">
            <span aria-hidden="true">↺</span>
        </button>`;
    const output = controls.querySelector('output');
    const label = controls.querySelector('.metro-clock-label');
    const slider = controls.querySelector('input');
    const format = new Intl.DateTimeFormat('es-ES', {
        timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    });
    let selectedTime;
    let current = true;

    const appShowTime = (date) => {
        selectedTime = date;
        controls.dataset.mode = current ? 'current' : 'manual';
        const parts = clock_.appGetZonedTimeParts(date, timeZone);
        output.value = format.format(date);
        label.textContent = current ? 'Madrid' : 'Madrid · manual';
        slider.value = String(parts.hour * 60 + parts.minute);
        slider.setAttribute('aria-valuetext', `${output.value}, hora de Madrid`);
        appOnTimeChange(date);
    };
    slider.addEventListener('input', () => {
        current = false;
        appShowTime(clock_.appGetDateAtClockMinute(selectedTime, Number(slider.value), timeZone));
    });
    const appReset = () => {
        current = true;
        appShowTime(new Date());
    };
    controls.querySelector('button').addEventListener('click', appReset);
    appReset();
    // Lee siempre el reloj del sistema para evitar acumular desfases del temporizador.
    setInterval(() => {
        if (current) {
            appShowTime(new Date());
        }
    }, 1000);
}
