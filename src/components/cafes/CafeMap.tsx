import { useEffect, useRef } from 'react';

interface Cafe {
  id: string;
  name: string;
  city: string;
  city_ko: string;
  country: string;
  country_ko: string;
  coordinates: [number, number];
  scores: { coffeeQuality: number };
  description: string;
  description_ko: string;
  priceRange: string;
  type: string;
}

interface Props {
  cafes: Cafe[];
  locale: 'ko' | 'en';
}

export default function CafeMap({ cafes, locale }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);

  useEffect(() => {
    if (mapInstance.current || !mapRef.current) return;

    // Load Leaflet CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    async function init() {
      const L = (await import('leaflet')).default;
      if (mapInstance.current || !mapRef.current) return;

      const map = L.map(mapRef.current, {
        center: [30, 20],
        zoom: 2,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      // Custom icon
      const icon = L.divIcon({
        className: '',
        html: `<div style="
          width: 28px; height: 28px;
          background: #c9a227;
          border: 2px solid white;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        ">☕</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      cafes.forEach(cafe => {
        const [lat, lng] = cafe.coordinates;
        const popupContent = `
          <div style="min-width: 180px; font-family: var(--font-korean), sans-serif;">
            <strong style="font-size: 14px; color: #1a0a00;">${cafe.name}</strong><br>
            <span style="font-size: 11px; color: #8c5230;">
              ${locale === 'ko' ? cafe.city_ko : cafe.city}, ${locale === 'ko' ? cafe.country_ko : cafe.country}
            </span>
            <div style="margin: 6px 0; font-size: 11px; color: #6b3a1f; line-height: 1.4;">
              ${(locale === 'ko' ? cafe.description_ko : cafe.description).slice(0, 80)}...
            </div>
            <div style="display: flex; align-items: center; gap: 8px; font-size: 11px;">
              <span style="background: #2d5a27; color: white; padding: 2px 8px; border-radius: 99px;">
                ${cafe.scores.coffeeQuality}/10
              </span>
              <span style="color: #8c5230;">${cafe.priceRange}</span>
            </div>
            <a href="/cafes/" style="display: block; margin-top: 8px; text-align: center; font-size: 11px; color: #2d5a27;">
              ${locale === 'ko' ? '자세히 보기 →' : 'See more →'}
            </a>
          </div>
        `;

        L.marker([lat, lng], { icon })
          .addTo(map)
          .bindPopup(popupContent, { maxWidth: 220 });
      });

      mapInstance.current = map;
    }

    init();

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={mapRef}
      style={{ height: '400px', borderRadius: '12px', border: '1px solid #e8d5c0' }}
      aria-label={locale === 'ko' ? '카페 위치 지도' : 'Café location map'}
    />
  );
}
