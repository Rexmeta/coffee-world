import { useEffect, useRef, useState } from 'react';

interface Origin {
  id: string;
  name: string;
  name_ko: string;
  country: string;
  country_ko: string;
  coordinates: [number, number];
  flavorProfile: {
    primaryNotes: string[];
    primaryNotes_ko: string[];
    acidity: number;
  };
  supplyChain: {
    certifications: string[];
  };
}

interface Props {
  origins: Origin[];
  locale: 'ko' | 'en';
}

interface Tooltip {
  x: number;
  y: number;
  origin: Origin;
}

export default function WorldMap({ origins, locale }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      // Dynamic import D3 to avoid SSR issues
      const d3 = await import('d3');
      if (cancelled || !svgRef.current) return;

      const svg = d3.select(svgRef.current);
      const width = svgRef.current.clientWidth || 800;
      const height = 400;

      svg.selectAll('*').remove();

      const projection = d3.geoNaturalEarth1()
        .scale(width / 6.3)
        .translate([width / 2, height / 2]);

      const path = d3.geoPath().projection(projection);

      // Load world topojson
      try {
        const response = await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');
        if (!response.ok || cancelled) return;
        const world = await response.json();
        const { feature } = await import('topojson-client');

        const countries = feature(world, world.objects.countries);

        // Background
        svg.append('rect').attr('width', width).attr('height', height).attr('fill', '#f5ede0');

        // Ocean
        svg.append('path')
          .datum({ type: 'Sphere' } as any)
          .attr('d', path as any)
          .attr('fill', '#e8d5c0');

        // Countries
        svg.selectAll('.country')
          .data((countries as any).features)
          .enter().append('path')
          .attr('class', 'country')
          .attr('d', path as any)
          .attr('fill', '#c99060')
          .attr('stroke', '#fff')
          .attr('stroke-width', 0.5);

        // Coffee Belt Highlight (~23.5°N to 23.5°S)
        const beltTop = projection([0, 23.5]);
        const beltBot = projection([0, -23.5]);
        if (beltTop && beltBot) {
          svg.append('rect')
            .attr('x', 0)
            .attr('y', beltTop[1])
            .attr('width', width)
            .attr('height', beltBot[1] - beltTop[1])
            .attr('fill', 'rgba(90, 158, 80, 0.08)')
            .attr('stroke', 'rgba(90, 158, 80, 0.3)')
            .attr('stroke-width', 1)
            .attr('stroke-dasharray', '4 4');
        }

        // Origin Pins
        origins.forEach(origin => {
          const [lat, lng] = origin.coordinates;
          const pos = projection([lng, lat]);
          if (!pos || cancelled) return;

          const g = svg.append('g')
            .attr('transform', `translate(${pos[0]}, ${pos[1]})`)
            .style('cursor', 'pointer');

          // Pulse ring
          g.append('circle')
            .attr('r', 12)
            .attr('fill', 'rgba(201, 162, 39, 0.2)')
            .attr('stroke', '#c9a227')
            .attr('stroke-width', 1);

          // Pin dot
          g.append('circle')
            .attr('r', 6)
            .attr('fill', '#c9a227')
            .attr('stroke', '#fff')
            .attr('stroke-width', 1.5);

          g.on('mouseenter', (event: MouseEvent) => {
            const rect = svgRef.current!.getBoundingClientRect();
            setTooltip({
              x: event.clientX - rect.left,
              y: event.clientY - rect.top,
              origin,
            });
          }).on('mouseleave', () => {
            setTooltip(null);
          }).on('click', () => {
            window.location.href = `/origins/${origin.id}/`;
          });
        });

        setLoaded(true);
      } catch (err) {
        console.warn('WorldMap: Failed to load world data', err);
        setLoaded(true);
      }
    }

    init();
    return () => { cancelled = true; };
  }, [origins]);

  return (
    <div className="relative w-full">
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-roast-400">
          {locale === 'ko' ? '지도 로딩 중...' : 'Loading map...'}
        </div>
      )}
      <svg
        ref={svgRef}
        className="w-full rounded-xl"
        style={{ height: '400px', background: '#f5ede0' }}
        aria-label={locale === 'ko' ? '커피 원산지 세계 지도' : 'Coffee origins world map'}
      />

      {/* Tooltip */}
      {tooltip && (
        <div
          className="absolute z-10 bg-white border border-roast-200 shadow-lg rounded-lg p-3 text-sm pointer-events-none max-w-[200px]"
          style={{ left: tooltip.x + 10, top: tooltip.y - 10 }}
        >
          <p className="font-bold text-roast-800">
            {locale === 'ko' ? tooltip.origin.name_ko : tooltip.origin.name}
          </p>
          <p className="text-roast-500 text-xs">
            {locale === 'ko' ? tooltip.origin.country_ko : tooltip.origin.country}
          </p>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {(locale === 'ko' ? tooltip.origin.flavorProfile.primaryNotes_ko : tooltip.origin.flavorProfile.primaryNotes)
              .slice(0, 2)
              .map(note => (
                <span key={note} className="text-xs bg-roast-100 text-roast-600 px-1.5 py-0.5 rounded-full">
                  {note}
                </span>
              ))}
          </div>
          <p className="text-xs text-grove-600 mt-1">
            {locale === 'ko' ? '클릭하여 자세히 보기' : 'Click for details'}
          </p>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-3 left-3 bg-white/90 rounded-lg px-3 py-2 text-xs text-roast-600 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-score-exceptional border border-white" />
        <span>{locale === 'ko' ? '커피 산지' : 'Coffee origin'}</span>
        <span className="text-roast-300 mx-1">|</span>
        <div className="w-12 h-2 bg-grove-400/30 border border-grove-400/50 rounded-sm" />
        <span>{locale === 'ko' ? '커피 벨트' : 'Coffee belt'}</span>
      </div>
    </div>
  );
}
