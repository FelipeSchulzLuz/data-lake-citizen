import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './Map.css';

// Coordenadas de Porto Alegre
const POA_CENTER: [number, number] = [-51.2177, -30.0346];

function Map() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    // Inicializar mapa com estilo base (OpenStreetMap)
    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          'osm-tiles': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
          },
        },
        layers: [
          {
            id: 'osm-tiles',
            type: 'raster',
            source: 'osm-tiles',
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: POA_CENTER,
      zoom: 12,
      maxZoom: 18,
      minZoom: 10,
    });

    // Adicionar controles de navegação
    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.current.addControl(new maplibregl.ScaleControl(), 'bottom-right');

    // Adicionar marcador de exemplo no centro de POA
    new maplibregl.Marker({ color: '#FF0000' })
      .setLngLat(POA_CENTER)
      .setPopup(
        new maplibregl.Popup().setHTML(
          '<h3>Porto Alegre</h3><p>Centro da cidade</p>'
        )
      )
      .addTo(map.current);

    return () => {
      map.current?.remove();
    };
  }, []);

  return (
    <div className="map-container">
      <div ref={mapContainer} className="map" />
      <div className="map-overlay">
        <p>💡 Aguardando dados do backend...</p>
        <small>Configure as API keys no backend para ver dados reais</small>
      </div>
    </div>
  );
}

export default Map;
