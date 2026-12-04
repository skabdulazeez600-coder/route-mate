interface RouteLineVisualProps {
  origin: string;
  destination: string;
  stops: string[];
  highlightedBoarding?: string;
  highlightedAlighting?: string;
  compact?: boolean;
}

export function RouteLineVisual({
  origin,
  destination,
  stops,
  highlightedBoarding,
  highlightedAlighting,
  compact = false,
}: RouteLineVisualProps) {
  const nodes = [origin, ...stops, destination];
  const startIdx = highlightedBoarding
    ? nodes.findIndex((n) => n.toLowerCase() === highlightedBoarding.toLowerCase())
    : 0;
  const endIdx = highlightedAlighting
    ? nodes.findIndex((n) => n.toLowerCase() === highlightedAlighting.toLowerCase())
    : nodes.length - 1;

  const activeStart = startIdx === -1 ? 0 : startIdx;
  const activeEnd = endIdx === -1 ? nodes.length - 1 : endIdx;

  return (
    <div className="w-full overflow-x-auto">
      <div className={`flex items-center min-w-0 ${compact ? 'gap-1.5' : 'gap-2'}`}>
        {nodes.map((stop, idx) => {
          const isEndpoint = idx === 0 || idx === nodes.length - 1;
          const inSegment = idx >= activeStart && idx <= activeEnd;
          const isMatchedBoundary = idx === activeStart || idx === activeEnd;

          return (
            <div key={`${stop}-${idx}`} className="flex items-center min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  aria-hidden="true"
                  className={`shrink-0 rounded-full transition-colors ${
                    isMatchedBoundary
                      ? 'w-2.5 h-2.5 bg-teal-700 ring-2 ring-teal-100'
                      : inSegment
                        ? 'w-2 h-2 bg-teal-600'
                        : 'w-1.5 h-1.5 bg-slate-300'
                  }`}
                />
                <span
                  className={`whitespace-nowrap truncate ${
                    isEndpoint || isMatchedBoundary
                      ? compact
                        ? 'text-xs font-semibold text-slate-900'
                        : 'text-sm font-semibold text-slate-900'
                      : inSegment
                        ? 'text-xs font-medium text-slate-700'
                        : 'text-xs text-slate-400'
                  }`}
                >
                  {stop}
                </span>
              </div>

              {idx < nodes.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`mx-1.5 sm:mx-2 h-px shrink-0 ${
                    compact ? 'w-4 sm:w-6' : 'w-5 sm:w-8'
                  } ${
                    idx >= activeStart && idx < activeEnd
                      ? 'bg-teal-600'
                      : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
