'use client';

import { useState } from 'react';
import { MAP_PATHS, MAP_VIEWBOX } from '@/data/bd-map';

interface BangladeshMapProps {
  onPick: (districtId: string) => void;
  correctId: string | null;
  wrongId: string | null;
  disabled: boolean;
  labels?: Record<string, string>;
  divisions?: Record<string, string>;
}

const fills = {
  idle: 'fill-slate-200 hover:fill-sky-300',
  correct: 'fill-green-500',
  wrong: 'fill-red-500',
  selected: 'fill-sky-400',
} as const;

type DistrictFillState = keyof typeof fills;

interface Point {
  x: number;
  y: number;
}

function getLargestPolygonCenter(d: string): Point {
  const rings = d.split('M').filter((part) => part.trim().length > 0);
  let bestArea = -1;
  let bestCenter: Point = { x: 0, y: 0 };

  for (const ring of rings) {
    const matches = ring.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g);
    const points: Point[] = [];
    for (const m of matches) {
      points.push({ x: Number(m[1]), y: Number(m[2]) });
    }
    if (points.length < 3) continue;

    let area2 = 0;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < points.length; i++) {
      const p1 = points[i];
      const p2 = points[(i + 1) % points.length];
      const cross = p1.x * p2.y - p2.x * p1.y;
      area2 += cross;
      cx += (p1.x + p2.x) * cross;
      cy += (p1.y + p2.y) * cross;
    }

    const absArea = Math.abs(area2) / 2;
    if (absArea > bestArea) {
      bestArea = absArea;
      if (area2 !== 0) {
        bestCenter = { x: cx / (3 * area2), y: cy / (3 * area2) };
      } else {
        const sumX = points.reduce((acc, p) => acc + p.x, 0);
        const sumY = points.reduce((acc, p) => acc + p.y, 0);
        bestCenter = { x: sumX / points.length, y: sumY / points.length };
      }
    }
  }

  return bestCenter;
}

const LABEL_POSITIONS: Record<string, Point> = Object.fromEntries(
  MAP_PATHS.map((p) => [p.id, getLargestPolygonCenter(p.d)]),
);

export default function BangladeshMap({
  onPick,
  correctId,
  wrongId,
  disabled,
  labels,
  divisions,
}: BangladeshMapProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [activeId, setActiveId] = useState<string | null>(null);

  const isStudyMode = Boolean(labels);
  const activeName = activeId && labels ? labels[activeId] : null;
  const activeDivision = activeId && divisions ? divisions[activeId] : null;

  const zoomIn = () =>
    setZoom((z) => Math.min(2.5, Number((z + 0.3).toFixed(1))));
  const zoomOut = () =>
    setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(1))));
  const resetZoom = () => setZoom(1);

  return (
    <div className="rounded-2xl bg-white p-3 sm:p-4 shadow">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs sm:text-sm text-slate-600">
          {isStudyMode ? (
            activeName ? (
              <>
                <strong className="text-slate-900">{activeName}</strong>
                {activeDivision ? ` (${activeDivision} Division)` : ''}
              </>
            ) : (
              'Hover or tap any district to inspect (zoom for small districts)'
            )
          ) : (
            'Tap a district (zoom for small districts)'
          )}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= 1}
            className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            -
          </button>
          <button
            type="button"
            onClick={resetZoom}
            className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= 2.5}
            className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            +
          </button>
        </div>
      </div>

      <div className="overflow-auto rounded-xl bg-sky-50 border border-slate-200 p-2">
        <div
          style={{ width: `${zoom * 100}%` }}
          className="mx-auto transition-all duration-150"
        >
          <svg
            viewBox={MAP_VIEWBOX}
            className="mx-auto w-full max-w-xl h-auto select-none"
            role="img"
            aria-label="Map of 64 districts of Bangladesh"
          >
            {MAP_PATHS.map((p) => {
              let state: DistrictFillState = 'idle';
              if (p.id === correctId) state = 'correct';
              else if (p.id === wrongId) state = 'wrong';
              else if (isStudyMode && p.id === activeId) state = 'selected';

              return (
                <path
                  key={p.id}
                  d={p.d}
                  onMouseEnter={() => {
                    if (isStudyMode) setActiveId(p.id);
                  }}
                  onClick={() => {
                    if (isStudyMode) setActiveId(p.id);
                    if (!disabled) onPick(p.id);
                  }}
                  className={`stroke-slate-600 stroke-[0.8] transition-colors ${
                    disabled && !isStudyMode
                      ? 'cursor-not-allowed opacity-80'
                      : 'cursor-pointer'
                  } ${fills[state]}`}
                >
                  {isStudyMode && labels?.[p.id] ? (
                    <title>{labels[p.id]}</title>
                  ) : null}
                </path>
              );
            })}

            {isStudyMode &&
              labels &&
              MAP_PATHS.map((p) => {
                const name = labels[p.id];
                const pos = LABEL_POSITIONS[p.id];
                if (!name || !pos) return null;

                return (
                  <text
                    key={`label-${p.id}`}
                    x={pos.x}
                    y={pos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    paintOrder="stroke"
                    className="fill-slate-900 stroke-white stroke-[2.5] text-[8px] font-semibold pointer-events-none select-none"
                  >
                    {name}
                  </text>
                );
              })}
          </svg>
        </div>
      </div>
    </div>
  );
}