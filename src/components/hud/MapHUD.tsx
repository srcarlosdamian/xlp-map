import { ArrowLeft, Compass, MapPin, Mountain, Navigation } from 'lucide-react';
import {
  QUICK_SELECT_ZONES,
  XALAPA_ZONES,
  type ZoneId,
} from '../../data/xalapaZones';

interface MapHUDProps {
  activeZone: ZoneId;
  onSelectZone: (id: ZoneId) => void;
}

export function MapHUD({ activeZone, onSelectZone }: MapHUDProps) {
  const zone = XALAPA_ZONES[activeZone];
  const isDetailOpen = activeZone !== 'overview';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar: Minimalist Title & Subtle Map Controls Hint */}
      <div className="flex items-start justify-between gap-4">
        <header className="pointer-events-auto rounded-2xl border border-[#1f2421]/12 bg-[#f7f3eb]/90 px-4 py-3 shadow-sm backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#b85d3b] text-[#f7f3eb]">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight text-[#1f2421] sm:text-base">
                  Xalapa, Veracruz
                </h1>
                <span className="font-mono-label rounded-md bg-[#1f2421]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#3c443f]">
                  OSM + 3D GLB
                </span>
              </div>
              <p className="text-[11px] font-medium text-[#5c645f]">
                Cartografía Real 3D · Vista Estilizada
              </p>
            </div>
          </div>
        </header>

        <div className="hidden rounded-full border border-[#1f2421]/10 bg-[#f7f3eb]/85 px-3.5 py-1.5 text-[11px] font-medium text-[#4a524d] shadow-sm backdrop-blur-md lg:block">
          Arrastra para paneo · Clic derecho para rotar · Rueda para zoom
        </div>
      </div>

      {/* Middle / Right: Slide-in Minimalist Zone Detail Card */}
      <div className="my-auto flex justify-end">
        <aside
          aria-hidden={!isDetailOpen}
          className={`pointer-events-auto w-full max-w-xs rounded-2xl border border-[#1f2421]/12 bg-[#f7f3eb]/94 p-5 shadow-xl backdrop-blur-md transition-all duration-300 sm:max-w-sm ${
            isDetailOpen
              ? 'translate-x-0 opacity-100'
              : 'pointer-events-none translate-x-8 opacity-0'
          }`}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-1.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
              style={{ backgroundColor: zone.accentColor }}
            >
              <MapPin className="h-3 w-3" />
              {zone.shortLabel}
            </span>
            <span className="font-mono-label inline-flex items-center gap-1 text-[11px] text-[#5c645f]">
              <Mountain className="h-3 w-3" />
              {zone.elevation}
            </span>
          </div>

          <h2 className="text-lg font-bold tracking-tight text-[#1f2421]">
            {zone.title}
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#5f6863]">
            {zone.subtitle}
          </p>

          <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#7b533e]">
            <Navigation className="h-3 w-3 shrink-0" />
            <span>{zone.addressRef}</span>
          </div>

          <p className="mt-3 text-[13px] leading-relaxed text-[#343b37]">
            {zone.description}
          </p>

          <div className="mt-4">
            <div className="font-mono-label mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#6b736e]">
              Lugares Clave
            </div>
            <div className="flex flex-wrap gap-1.5">
              {zone.highlights.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-[#1f2421]/10 bg-white/75 px-2.5 py-1 text-[11px] font-medium text-[#2d3430]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <button
            id="btn-back-overview"
            type="button"
            onClick={() => onSelectZone('overview')}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f2421] px-4 py-2.5 text-xs font-semibold text-[#f7f3eb] transition-colors hover:bg-[#313834] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a Vista General
          </button>
        </aside>
      </div>

      {/* Bottom: Quick Zone Selector Bar */}
      <div className="flex justify-center sm:justify-start">
        <nav
          aria-label="Selector rápido de zonas"
          className="pointer-events-auto flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl border border-[#1f2421]/12 bg-[#f7f3eb]/92 p-1.5 shadow-md backdrop-blur-md"
        >
          {QUICK_SELECT_ZONES.map((id) => {
            const item = XALAPA_ZONES[id];
            const active = activeZone === id;
            return (
              <button
                key={id}
                id={`zone-btn-${id}`}
                type="button"
                onClick={() => onSelectZone(id)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                  active
                    ? 'bg-[#1f2421] text-[#f7f3eb] shadow-sm'
                    : 'text-[#3c443f] hover:bg-[#1f2421]/8'
                }`}
              >
                {id !== 'overview' && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: item.accentColor }}
                  />
                )}
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
