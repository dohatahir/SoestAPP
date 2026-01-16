import { Map, StyleSpecification } from 'maplibre-gl';
import { environment } from '../../../environments/environment';

export const updateMapStyleWithTiles = (
  isConnected: boolean,
  isDarkMode: boolean,
  setMapStyle: (style: StyleSpecification | string) => void,
  mapInstance?: Map,
): void => {
  const backgroundColor = isDarkMode ? '#2B2B2B' : '#E0E0D1';
  const offlineBounds: [number, number, number, number] = [
    8.0957189953, 51.5665790443, 8.1174985325, 51.5788185287,
  ];
  const germanyBounds: [number, number, number, number] = [5.87, 47.27, 15.04, 55.1];
  const theme = isDarkMode ? 'dark' : 'light';

  const offlineTilesUrl = `assets/maptiles/${theme}/{z}/{x}/{y}.png`;
  const onlineStyleUrl = isDarkMode ? environment.map.styleUrlDark : environment.map.styleUrlLight;

  if (isConnected) {
    setMapStyle(onlineStyleUrl);
    if (mapInstance) {
      mapInstance.setMaxBounds(germanyBounds);
    }
  } else {
    const offlineStyle: StyleSpecification = {
      version: 8,
      name: 'Offline Style',
      sources: {
        'offline-tiles': {
          type: 'raster',
          tiles: [offlineTilesUrl],
          tileSize: 256,
          minzoom: 14,
          maxzoom: 19,
          bounds: offlineBounds,
        },
      },
      layers: [
        {
          id: 'background',
          type: 'background',
          paint: { 'background-color': backgroundColor },
        },
        {
          id: 'offline-tiles-layer',
          type: 'raster',
          source: 'offline-tiles',
          layout: { visibility: 'visible' },
        },
      ],
    };

    setMapStyle(offlineStyle);
    if (mapInstance) {
      mapInstance.setMaxBounds(offlineBounds);
    }
  }
};
