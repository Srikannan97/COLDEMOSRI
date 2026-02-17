/**
 * BirthChartVisualization — North Indian Diamond Kundali Chart (SVG)
 *
 * Renders a traditional North-Indian-style birth chart with the classic
 * diamond / square-within-square layout used by Vedic astrologers.
 *
 *  House layout (numbered from Ascendant = 1):
 *
 *        ┌────┬────┬────┐
 *        │ 12 │  1 │  2 │
 *        ├────┼────┼────┤
 *        │ 11 │    │  3 │
 *        ├────┼────┼────┤
 *        │ 10 │  7 │  4 │
 *        ├────┴────┴────┤
 *        │  9 │  8 │  5 │
 *        └────┴────┴────┘
 *  (with diagonal lines creating the diamond)
 */

import React, { useState } from 'react';
import type { VedicChartData, HouseData } from '../../lib/janam-patri-service';
import { VEDIC_SIGNS, PLANET_ABBREVIATIONS } from '../../lib/janam-patri-service';

interface Props {
  chart: VedicChartData;
  size?: number;
  onHouseClick?: (house: number) => void;
}

// North-Indian diamond: each "cell" is a triangle/trapezoid inside a 400×400 square.
// We define the polygon vertices for each of the 12 houses.
const HOUSE_POLYGONS: Record<number, string> = {
  // Top row
  1:  '200,0 100,100 200,200 300,100',     // top centre diamond (Ascendant)
  2:  '300,100 400,0 400,200 300,200',      // top-right
  12: '0,0 100,100 100,200 0,200',          // top-left

  // Right column
  3:  '400,200 300,200 300,300 400,400',    // right-upper
  // Left column
  11: '0,200 100,200 100,300 0,400',        // left-upper

  // Bottom row
  7:  '200,400 300,300 200,200 100,300',    // bottom centre diamond
  4:  '300,300 400,400 400,200 300,200',    // bottom-right → wait, overlaps with 3
  10: '0,400 100,300 100,200 0,200',        // bottom-left → overlaps with 11
  5:  '400,400 300,300 300,400',            // bottom-right corner
  9:  '0,400 100,300 100,400',              // bottom-left corner

  // Middle-right & middle-left
  6:  '300,300 400,400 300,400',            // lower-right corner
  8:  '100,300 0,400 100,400',              // lower-left corner
};

// Recalculated clean North Indian layout using a standard grid
// The outer square is 400x400, centre point at (200,200)
// Diagonals go from each corner to centre, creating 4 large triangles.
// Each large triangle is split into 3 houses.
const HOUSE_PATHS: Record<number, string> = {
  // --- TOP triangle (corners: TL(0,0), TR(400,0), C(200,200)) ---
  12: 'M 0,0 L 100,100 L 0,200 Z',
  1:  'M 0,0 L 200,0 L 400,0 L 300,100 L 200,200 L 100,100 Z',  // removed -> simplified to top centre
  2:  'M 400,0 L 300,100 L 400,200 Z',

  // --- RIGHT triangle (corners: TR(400,0), BR(400,400), C(200,200)) ---
  3:  'M 400,0 L 400,200 L 300,100 Z',
  4:  'M 400,200 L 400,400 L 300,300 L 300,100 Z',  // not standard
  5:  'M 400,400 L 300,300 L 400,200 Z',

  // --- BOTTOM triangle (corners: BL(0,400), BR(400,400), C(200,200)) ---
  6:  'M 400,400 L 300,300 L 200,200 L 100,300 L 0,400 Z',  // bottom centre diamond
  // Wait – we need to be more careful. Let me use the standard layout:
  // Remap below
};

// Standard North Indian Kundali Layout (clean version):
//
// Outer square: (0,0)-(400,0)-(400,400)-(0,400)
// Centre: (200,200)
// Diagonals: (0,0)-(400,400) and (400,0)-(0,400)
// Midpoints: T(200,0), R(400,200), B(200,400), L(0,200)
//
// 12 houses as distinct paths:
const KUNDALI_HOUSES: Record<number, { path: string; labelX: number; labelY: number }> = {
  1:  { path: 'M 100,100 L 200,0 L 300,100 L 200,200 Z', labelX: 200, labelY: 90 },    // Ascendant — top centre diamond
  2:  { path: 'M 300,100 L 200,0 L 400,0 L 400,200 Z',   labelX: 340, labelY: 70 },    // top-right triangle
  3:  { path: 'M 300,100 L 400,200 L 300,300 Z',          labelX: 350, labelY: 200 },   // right-upper small triangle
  4:  { path: 'M 300,300 L 400,200 L 400,400 Z',          labelX: 370, labelY: 330 },   // right-lower small triangle (near bottom-right)
  5:  { path: 'M 300,300 L 400,400 L 200,400 Z',          labelX: 320, labelY: 380 },   // bottom-right triangle
  6:  { path: 'M 100,300 L 200,200 L 300,300 L 200,400 Z', labelX: 200, labelY: 320 },  // bottom centre diamond
  7:  { path: 'M 100,300 L 200,400 L 0,400 L 0,200 Z',    labelX: 60, labelY: 345 },   // bottom-left triangle
  8:  { path: 'M 100,300 L 0,200 L 100,100 Z',            labelX: 50, labelY: 200 },    // left-lower small triangle → actually upper
  9:  { path: 'M 100,100 L 0,200 L 0,0 Z',                labelX: 30, labelY: 80 },     // top-left small triangle → actually left-upper
  10: { path: 'M 100,100 L 0,0 L 200,0 Z',                labelX: 100, labelY: 40 },    // top-left triangle
  11: { path: 'M 0,200 L 0,400 L 100,300 Z',              labelX: 30, labelY: 330 },    // left-lower small triangle
  12: { path: 'M 0,0 L 0,200 L 100,100 Z',                labelX: 30, labelY: 110 },    // left-upper small triangle
};

// Benefic, malefic, neutral planet classification
const BENEFIC_PLANETS = new Set(['Jupiter', 'Venus', 'Moon', 'Mercury']);
const MALEFIC_PLANETS = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

function planetColor(planet: string): string {
  if (BENEFIC_PLANETS.has(planet)) return '#059669'; // green
  if (MALEFIC_PLANETS.has(planet)) return '#DC2626'; // red
  return '#2563EB'; // blue
}

const BirthChartVisualization: React.FC<Props> = ({ chart, size = 400, onHouseClick }) => {
  const [hoveredHouse, setHoveredHouse] = useState<number | null>(null);
  const scale = size / 400;

  return (
    <div className="relative inline-block">
      <svg
        width={size}
        height={size}
        viewBox="0 0 400 400"
        className="border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900"
      >
        {/* Background */}
        <rect width="400" height="400" fill="none" />

        {/* Draw each house */}
        {Object.entries(KUNDALI_HOUSES).map(([hStr, { path, labelX, labelY }]) => {
          const h = parseInt(hStr, 10);
          const houseData = chart.houses[h];
          const isAscendant = h === 1;
          const isHovered = hoveredHouse === h;

          return (
            <g
              key={h}
              onClick={() => onHouseClick?.(h)}
              onMouseEnter={() => setHoveredHouse(h)}
              onMouseLeave={() => setHoveredHouse(null)}
              className="cursor-pointer"
            >
              {/* House shape */}
              <path
                d={path}
                fill={isHovered ? (isAscendant ? '#fef3c7' : '#f0f9ff') : (isAscendant ? '#fffbeb' : 'white')}
                stroke={isAscendant ? '#d97706' : '#6b7280'}
                strokeWidth={isAscendant ? 2 : 1}
                className="dark:fill-gray-800 dark:stroke-gray-500 transition-colors"
              />

              {/* House number */}
              <text
                x={labelX}
                y={labelY - 12}
                textAnchor="middle"
                fontSize="10"
                fill="#9CA3AF"
                className="select-none"
              >
                {h}
              </text>

              {/* Rashi (sign) name */}
              {houseData && (
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill={isAscendant ? '#B45309' : '#374151'}
                  className="select-none dark:fill-gray-300"
                >
                  {houseData.sign}
                </text>
              )}

              {/* Planets in this house */}
              {houseData?.planets && houseData.planets.length > 0 && (
                <text
                  x={labelX}
                  y={labelY + 14}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="bold"
                  className="select-none"
                >
                  {houseData.planets.map((planet, idx) => (
                    <tspan
                      key={planet}
                      fill={planetColor(planet)}
                      dx={idx > 0 ? 4 : 0}
                    >
                      {PLANET_ABBREVIATIONS[planet] || planet.slice(0, 2)}
                    </tspan>
                  ))}
                </text>
              )}

              {/* Ascendant marker */}
              {isAscendant && (
                <text
                  x={labelX}
                  y={labelY + 28}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#D97706"
                  fontWeight="bold"
                  className="select-none"
                >
                  ASC
                </text>
              )}
            </g>
          );
        })}

        {/* Outer border */}
        <rect x="0" y="0" width="400" height="400" fill="none" stroke="#374151" strokeWidth="2" className="dark:stroke-gray-400" />
        {/* Diagonals */}
        <line x1="0" y1="0" x2="200" y2="200" stroke="#6B7280" strokeWidth="1" className="dark:stroke-gray-500" />
        <line x1="400" y1="0" x2="200" y2="200" stroke="#6B7280" strokeWidth="1" className="dark:stroke-gray-500" />
        <line x1="0" y1="400" x2="200" y2="200" stroke="#6B7280" strokeWidth="1" className="dark:stroke-gray-500" />
        <line x1="400" y1="400" x2="200" y2="200" stroke="#6B7280" strokeWidth="1" className="dark:stroke-gray-500" />
        {/* Mid-lines */}
        <line x1="200" y1="0" x2="200" y2="400" stroke="#D1D5DB" strokeWidth="0.5" strokeDasharray="4,4" />
        <line x1="0" y1="200" x2="400" y2="200" stroke="#D1D5DB" strokeWidth="0.5" strokeDasharray="4,4" />
      </svg>

      {/* Tooltip on hover */}
      {hoveredHouse && chart.houses[hoveredHouse] && (
        <div className="absolute z-10 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg p-3 text-xs max-w-52 pointer-events-none"
          style={{ top: size + 4, left: 0 }}
        >
          <div className="font-bold text-sm text-gray-900 dark:text-white">
            House {hoveredHouse} — {chart.houses[hoveredHouse].bhavaName}
          </div>
          <div className="text-gray-600 dark:text-gray-400 mt-1">
            <span className="font-medium">Sign:</span> {chart.houses[hoveredHouse].sign} (Lord: {chart.houses[hoveredHouse].lord})
          </div>
          {chart.houses[hoveredHouse].planets.length > 0 && (
            <div className="text-gray-600 dark:text-gray-400">
              <span className="font-medium">Planets:</span> {chart.houses[hoveredHouse].planets.join(', ')}
            </div>
          )}
          <div className="text-gray-500 dark:text-gray-500 mt-1">
            {chart.houses[hoveredHouse].significances.join(' | ')}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400 justify-center">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-600 inline-block" /> Benefic
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-600 inline-block" /> Malefic
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" /> Neutral
        </span>
      </div>
    </div>
  );
};

export default BirthChartVisualization;
