const map = new ol.Map({
    target: 'map',
    interactions: ol.interaction.defaults.defaults({ onFocusOnly: false }),
    layers: [
        new ol.layer.Tile({
            source: new ol.source.XYZ({
                url: 'https://tms-ign-base.idee.es/1.0.0/IGNBaseTodo/{z}/{x}/{-y}.jpeg',
                maxZoom: 20,
                crossOrigin: 'anonymous',
                attributions: '<a href="https://www.scne.es/">CC BY 4.0 scne.es</a>',
                attributionsCollapsible: false,
            }),
        }),
    ],
    view: new ol.View({
        center: ol.proj.fromLonLat([-3.7038, 40.4168]),
        zoom: 9,
        maxZoom: 20,
    }),
});
