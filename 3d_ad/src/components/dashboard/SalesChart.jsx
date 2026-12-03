import React, { useState, useMemo } from 'react';
import { formatCurrency } from '../../services/api';
import { TrendingUp, Calendar, Zap } from 'lucide-react';

export const SalesChart = ({ data = [] }) => {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Default last 6 months fallback if backend returns empty or loading
  const defaultMonths = [
    { month: 'Apr 2026', revenue: 185000, orders: 4 },
    { month: 'May 2026', revenue: 320000, orders: 7 },
    { month: 'Jun 2026', revenue: 490000, orders: 11 },
    { month: 'Jul 2026', revenue: 410000, orders: 9 },
    { month: 'Aug 2026', revenue: 640000, orders: 14 },
    { month: 'Sep 2026', revenue: 785000, orders: 18 },
  ];

  const chartData = useMemo(() => {
    return Array.isArray(data) && data.length > 0 ? data : defaultMonths;
  }, [data]);

  const width = 800;
  const height = 280;
  const paddingX = 65;
  const paddingY = 45;

  // Safe metrics calculation with zero NaN protection
  const { points, maxRevenue, minRevenue, totalCycleRevenue, peakMonth } = useMemo(() => {
    const revenues = chartData.map((d) => {
      const val = Number(d.revenue);
      return isNaN(val) ? 0 : val;
    });

    const total = revenues.reduce((acc, curr) => acc + curr, 0);
    const maxVal = Math.max(...revenues, 10000);
    const minVal = 0;
    // Buffer ceiling so the line never hits the top edge
    const ceiling = maxVal * 1.15;

    let peak = chartData[0] || { month: 'N/A', revenue: 0 };
    chartData.forEach((d) => {
      if ((Number(d.revenue) || 0) > (Number(peak.revenue) || 0)) {
        peak = d;
      }
    });

    const pts = chartData.map((d, index) => {
      // Safe divisor prevents division by zero when chartData.length === 1
      const divisor = chartData.length > 1 ? chartData.length - 1 : 1;
      const x = chartData.length === 1
        ? width / 2
        : paddingX + (index / divisor) * (width - 2 * paddingX);

      const rev = Number(d.revenue) || 0;
      const range = ceiling - minVal || 1;
      const y = height - paddingY - ((rev - minVal) / range) * (height - 2 * paddingY);

      return {
        ...d,
        revenue: rev,
        orders: Number(d.orders) || 0,
        x: isNaN(x) ? width / 2 : Math.round(x * 10) / 10,
        y: isNaN(y) ? height / 2 : Math.round(y * 10) / 10,
      };
    });

    return {
      points: pts,
      maxRevenue: ceiling,
      minRevenue: minVal,
      totalCycleRevenue: total,
      peakMonth: peak,
    };
  }, [chartData, width, height, paddingX, paddingY]);

  // Generate smooth cubic bezier SVG path
  const generateSmoothPath = (pts) => {
    if (!pts || pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;

    let path = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i === 0 ? 0 : i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;

      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return path;
  };

  const linePath = generateSmoothPath(points);
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
    : '';

  return (
    <div style={{ position: 'relative', width: '100%', userSelect: 'none' }}>
      {/* Header bar with key insights */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '20px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.05rem', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-0.01em' }}>
              KLUB Revenue Velocity & Sales Trend
            </span>
            <span
              style={{
                fontSize: '0.68rem',
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 800,
                color: '#00878e',
                background: 'rgba(0, 194, 203, 0.12)',
                border: '1px solid rgba(0, 194, 203, 0.3)',
                padding: '2px 8px',
                borderRadius: '9999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Zap size={10} color="#00c2cb" />
              LIVE TELEMETRY
            </span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#6e6e6e', marginTop: '3px' }}>
            Periodic sales trajectory, gross earnings, and order velocity metrics
          </p>
        </div>

        {/* Quick telemetry badges */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '14px', fontSize: '0.75rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: '#f5f5f5',
              padding: '6px 12px',
              borderRadius: '8px',
              border: '1px solid #e0e0e0'
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00c2cb', boxShadow: '0 0 6px #00c2cb' }} />
            <span style={{ color: '#6e6e6e' }}>Cycle Total:</span>
            <strong style={{ color: '#0a0a0a', fontWeight: 800 }}>{formatCurrency(totalCycleRevenue)}</strong>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: '#f5f5f5',
              padding: '6px 12px',
              borderRadius: '8px',
              border: '1px solid #e0e0e0'
            }}
          >
            <TrendingUp size={12} color="#00c96e" />
            <span style={{ color: '#6e6e6e' }}>Peak:</span>
            <strong style={{ color: '#0a0a0a', fontWeight: 800 }}>{peakMonth.month}</strong>
          </div>
        </div>
      </div>

      {/* SVG Canvas wrapper with responsive scrolling if screen < 640px */}
      <div
        style={{
          width: '100%',
          overflowX: 'auto',
          borderRadius: '10px',
          background: '#ffffff',
          position: 'relative'
        }}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', minWidth: '620px', height: 'auto', display: 'block' }}
          onMouseLeave={() => setHoveredPoint(null)}
        >
          <defs>
            <linearGradient id="klubCyanArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00c2cb" stopOpacity="0.22" />
              <stop offset="65%" stopColor="#00c2cb" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
            </linearGradient>

            <filter id="klubGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Scale */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = paddingY + ratio * (height - 2 * paddingY);
            const val = Math.round(maxRevenue - ratio * maxRevenue);
            return (
              <g key={i}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={width - paddingX}
                  y2={y}
                  stroke="#ebebeb"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingX - 12}
                  y={y + 4}
                  textAnchor="end"
                  fill="#8e8e8e"
                  fontSize="10"
                  fontFamily="'Outfit', sans-serif"
                  fontWeight="600"
                >
                  {formatCurrency(val)}
                </text>
              </g>
            );
          })}

          {/* Smooth Gradient Area Fill */}
          {areaPath && <path d={areaPath} fill="url(#klubCyanArea)" />}

          {/* Smooth Electric Cyan Line */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#00c2cb"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#klubGlow)"
            />
          )}

          {/* Interactive Data Nodes */}
          {points.map((pt, idx) => {
            const isHovered = hoveredPoint?.month === pt.month;
            const isLast = idx === points.length - 1;

            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredPoint(pt)}
                onClick={() => setHoveredPoint(pt)}
                style={{ cursor: 'pointer' }}
              >
                {/* Generous invisible hit target for smooth hover */}
                <circle cx={pt.x} cy={pt.y} r={22} fill="transparent" />

                {/* Vertical cursor guideline when hovered */}
                {isHovered && (
                  <line
                    x1={pt.x}
                    y1={paddingY}
                    x2={pt.x}
                    y2={height - paddingY}
                    stroke="#00c2cb"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}

                {/* Animated pulse ring for current active month */}
                {isLast && !isHovered && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={9}
                    fill="none"
                    stroke="#00c2cb"
                    strokeWidth="1"
                    opacity="0.5"
                  />
                )}

                {/* Outer halo */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 8 : 5}
                  fill="#ffffff"
                  stroke="#00c2cb"
                  strokeWidth={isHovered ? 3 : 2}
                  style={{ transition: 'all 0.15s ease' }}
                />

                {/* Inner cyan core */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 3.5 : 2}
                  fill="#00c2cb"
                />

                {/* X-Axis Month Label */}
                <text
                  x={pt.x}
                  y={height - 14}
                  textAnchor="middle"
                  fill={isHovered ? '#00878e' : '#6e6e6e'}
                  fontSize="11"
                  fontFamily="'Outfit', sans-serif"
                  fontWeight={isHovered ? '800' : '600'}
                  letterSpacing="0.02em"
                >
                  {pt.month}
                </text>
              </g>
            );
          })}

          {/* In-SVG Interactive Tooltip: Always 100% attached directly to hoveredPoint */}
          {hoveredPoint && (
            <g
              transform={`translate(${Math.min(Math.max(hoveredPoint.x, 90), width - 90)}, ${Math.max(hoveredPoint.y - 68, 14)})`}
              style={{ pointerEvents: 'none', transition: 'transform 0.12s ease-out' }}
            >
              {/* Tooltip Background Card */}
              <rect
                x="-80"
                y="0"
                width="160"
                height="54"
                rx="8"
                fill="#ffffff"
                stroke="#00c2cb"
                strokeWidth="1.5"
                filter="drop-shadow(0 4px 12px rgba(0, 194, 203, 0.18))"
              />

              {/* Tooltip Arrow Stem */}
              <polygon
                points="0,60 -6,54 6,54"
                fill="#ffffff"
                stroke="#00c2cb"
                strokeWidth="1.5"
              />
              <line x1="-5" y1="54" x2="5" y2="54" stroke="#ffffff" strokeWidth="2" />

              {/* Month Header */}
              <text
                x="0"
                y="16"
                textAnchor="middle"
                fill="#00878e"
                fontSize="10"
                fontFamily="'Outfit', sans-serif"
                fontWeight="800"
                letterSpacing="0.04em"
              >
                {hoveredPoint.month.toUpperCase()}
              </text>

              {/* Revenue Amount */}
              <text
                x="0"
                y="33"
                textAnchor="middle"
                fill="#0a0a0a"
                fontSize="12.5"
                fontFamily="'Outfit', sans-serif"
                fontWeight="900"
              >
                {formatCurrency(hoveredPoint.revenue)}
              </text>

              {/* Completed Orders */}
              <text
                x="0"
                y="46"
                textAnchor="middle"
                fill="#6e6e6e"
                fontSize="9"
                fontFamily="'Outfit', sans-serif"
                fontWeight="600"
              >
                {hoveredPoint.orders} Orders Completed
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
