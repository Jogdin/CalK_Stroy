import React, { useState, useRef } from 'react';
import { RamzinProcessResult } from '../../core/types';
import { calcAirStatePoint } from '../../core/calculations/ramzin';

interface RamzinDiagramSvgProps {
  result: RamzinProcessResult;
}

export const RamzinDiagramSvg: React.FC<RamzinDiagramSvgProps> = ({ result }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverData, setHoverData] = useState<{
    x: number;
    y: number;
    t: number;
    d: number;
    phi: number;
    I: number;
  } | null>(null);

  // Границы диаграммы
  const dMin = 0;
  const dMax = 25; // г/кг
  const tMin = -15; // °C
  const tMax = 45; // °C

  // Размеры SVG
  const width = 640;
  const height = 440;
  const padLeft = 55;
  const padRight = 35;
  const padTop = 35;
  const padBottom = 45;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  // Преобразование координат (d, t) -> (x, y)
  const dToX = (d: number) => padLeft + ((d - dMin) / (dMax - dMin)) * plotW;
  const tToY = (t: number) => padTop + plotH - ((t - tMin) / (tMax - tMin)) * plotH;

  // Обратное преобразование
  const xToD = (x: number) => dMin + ((x - padLeft) / plotW) * (dMax - dMin);
  const yToT = (y: number) => tMin + (1 - (y - padTop) / plotH) * (tMax - tMin);

  // Генерация кривых постоянной относительной влажности (phi = const)
  const phiLevels = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const phiPaths = phiLevels.map((phi) => {
    const points: string[] = [];
    for (let t = tMin; t <= tMax; t += 1.0) {
      const pt = calcAirStatePoint({ tempC: t, humidityPercent: phi });
      if (pt.moistureContentGKg <= dMax + 2) {
        const px = dToX(pt.moistureContentGKg);
        const py = tToY(t);
        points.push(`${px.toFixed(1)},${py.toFixed(1)}`);
      }
    }
    return {
      phi,
      pathStr: points.length > 1 ? `M ${points.join(' L ')}` : '',
      lastPoint: points[points.length - 1]
    };
  });

  // Генерация линий постоянной энтальпии (I = const)
  const enthalpyLevels = [0, 20, 40, 60, 80, 100, 120];
  const enthalpyLines = enthalpyLevels.map((enthalpy) => {
    // I = 1.006*t + (d/1000)*(2501 + 1.805*t)
    // Линия проходит от tMin до tMax
    const p1_d = (1000 * (enthalpy - 1.006 * tMin)) / (2501 + 1.805 * tMin);
    const p2_d = (1000 * (enthalpy - 1.006 * tMax)) / (2501 + 1.805 * tMax);
    return {
      I: enthalpy,
      x1: dToX(Math.max(dMin, Math.min(dMax, p1_d))),
      y1: tToY(tMin),
      x2: dToX(Math.max(dMin, Math.min(dMax, p2_d))),
      y2: tToY(tMax)
    };
  });

  // Зона комфорта по СанПиН: t=20..24, phi=30..60%
  const comfortPoints: string[] = [];
  // t=20, phi=30..60
  const c1 = calcAirStatePoint({ tempC: 20, humidityPercent: 30 });
  const c2 = calcAirStatePoint({ tempC: 20, humidityPercent: 60 });
  const c3 = calcAirStatePoint({ tempC: 24, humidityPercent: 60 });
  const c4 = calcAirStatePoint({ tempC: 24, humidityPercent: 30 });
  comfortPoints.push(`${dToX(c1.moistureContentGKg)},${tToY(c1.tempC)}`);
  comfortPoints.push(`${dToX(c2.moistureContentGKg)},${tToY(c2.tempC)}`);
  comfortPoints.push(`${dToX(c3.moistureContentGKg)},${tToY(c3.tempC)}`);
  comfortPoints.push(`${dToX(c4.moistureContentGKg)},${tToY(c4.tempC)}`);

  // Точки текущего процесса
  const pA = result.initialPoint;
  const pB = result.finalPoint;
  const pC = result.mixPoint2;

  const ax = dToX(pA.moistureContentGKg);
  const ay = tToY(pA.tempC);
  const bx = dToX(pB.moistureContentGKg);
  const by = tToY(pB.tempC);
  const cx = pC ? dToX(pC.moistureContentGKg) : 0;
  const cy = pC ? tToY(pC.tempC) : 0;

  // Обработка мыши над графиком
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    if (
      clientX >= padLeft &&
      clientX <= width - padRight &&
      clientY >= padTop &&
      clientY <= height - padBottom
    ) {
      const d = Math.max(dMin, Math.min(dMax, xToD(clientX)));
      const t = Math.max(tMin, Math.min(tMax, yToT(clientY)));
      const pt = calcAirStatePoint({ tempC: t, moistureContentGKg: d });
      setHoverData({
        x: clientX,
        y: clientY,
        t: pt.tempC,
        d: pt.moistureContentGKg,
        phi: pt.humidityPercent,
        I: pt.enthalpyKjKg
      });
    } else {
      setHoverData(null);
    }
  };

  const getProcessColor = () => {
    switch (result.processType) {
      case 'heating':
        return '#f97316'; // Orange
      case 'cooling':
        return '#06b6d4'; // Cyan
      case 'adiabatic_humidification':
        return '#10b981'; // Emerald
      case 'steam_humidification':
        return '#a855f7'; // Purple
      case 'mixing':
        return '#3b82f6'; // Blue
      default:
        return '#3b82f6';
    }
  };

  return (
    <div className="glass-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
            Интерактивная I-d диаграмма влажного воздуха (Рамзина)
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            СП 60.13330 / ГОСТ 8.524 · P = {result.barometricPressurePa / 1000} кПа
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 700,
              background: `${getProcessColor()}20`,
              color: getProcessColor(),
              border: `1px solid ${getProcessColor()}40`
            }}
          >
            {result.processName}
          </span>
        </div>
      </div>

      <div style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', background: 'var(--bg-input)', borderRadius: '12px', cursor: 'crosshair' }}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverData(null)}
        >
          <defs>
            <marker
              id="arrow-process"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={getProcessColor()} />
            </marker>
            <linearGradient id="comfortGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {/* Сетка изотерм (горизонтальные линии) */}
          {[-10, 0, 10, 20, 30, 40].map((t) => {
            const y = tToY(t);
            return (
              <g key={`t-${t}`}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray="3,3"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  fill="var(--text-muted)"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="var(--font-mono)"
                >
                  {t > 0 ? `+${t}` : t}°C
                </text>
              </g>
            );
          })}

          {/* Сетка влагосодержания (вертикальные линии d) */}
          {[0, 5, 10, 15, 20, 25].map((d) => {
            const x = dToX(d);
            return (
              <g key={`d-${d}`}>
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={height - padBottom}
                  stroke="var(--border-subtle)"
                  strokeDasharray="3,3"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={height - padBottom + 16}
                  fill="var(--text-muted)"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                >
                  {d}
                </text>
              </g>
            );
          })}

          {/* Линии постоянной энтальпии I=const */}
          {enthalpyLines.map((line) => (
            <g key={`i-${line.I}`}>
              <line
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke="#6366f1"
                strokeOpacity="0.25"
                strokeWidth="1"
              />
              <text
                x={line.x2 + 4}
                y={line.y2 + 4}
                fill="#818cf8"
                fontSize="9"
                fontFamily="var(--font-mono)"
              >
                {line.I}
              </text>
            </g>
          ))}

          {/* Кривые постоянной относительной влажности phi */}
          {phiPaths.map((p) => (
            <g key={`phi-${p.phi}`}>
              <path
                d={p.pathStr}
                fill="none"
                stroke={p.phi === 100 ? '#0284c7' : '#38bdf8'}
                strokeOpacity={p.phi === 100 ? 0.9 : 0.35}
                strokeWidth={p.phi === 100 ? 2 : 1}
              />
              {p.lastPoint && (
                <text
                  x={parseFloat(p.lastPoint.split(',')[0]) + 3}
                  y={parseFloat(p.lastPoint.split(',')[1]) + 3}
                  fill="#0284c7"
                  fontSize="9"
                  fontWeight={p.phi === 100 ? '700' : '500'}
                  fontFamily="var(--font-mono)"
                >
                  {p.phi}%
                </text>
              )}
            </g>
          ))}

          {/* Зона комфорта СанПиН */}
          <polygon
            points={comfortPoints.join(' ')}
            fill="url(#comfortGrad)"
            stroke="#10b981"
            strokeWidth="1.5"
            strokeDasharray="4,2"
          />
          <text
            x={dToX(6.5)}
            y={tToY(22)}
            fill="#10b981"
            fontSize="10"
            fontWeight="700"
            textAnchor="middle"
          >
            Зона комфорта (СанПиН)
          </text>

          {/* Линия процесса (Вектор из точки А в точку Б) */}
          {result.processType === 'mixing' && pC && (
            <>
              {/* Линия соединения смеси */}
              <line
                x1={ax}
                y1={ay}
                x2={cx}
                y2={cy}
                stroke="#94a3b8"
                strokeWidth="2"
                strokeDasharray="4,4"
              />
              {/* Точка B (Рециркуляция) */}
              <circle cx={cx} cy={cy} r="6" fill="#3b82f6" stroke="#fff" strokeWidth="2" />
              <text x={cx + 10} y={cy + 4} fill="var(--text-primary)" fontSize="11" fontWeight="700">
                Точка 2 (Рециркуляция: {pC.tempC}°C, {pC.humidityPercent}%)
              </text>
            </>
          )}

          <line
            x1={ax}
            y1={ay}
            x2={bx}
            y2={by}
            stroke={getProcessColor()}
            strokeWidth="3"
            markerEnd="url(#arrow-process)"
          />

          {/* Точка 1 (Начальная) */}
          <circle cx={ax} cy={ay} r="6" fill="#ef4444" stroke="#fff" strokeWidth="2" />
          <text x={ax - 10} y={ay - 10} fill="var(--text-primary)" fontSize="11" fontWeight="700">
            Точка 1 ({pA.tempC}°C, {pA.humidityPercent}%)
          </text>

          {/* Точка 2 (Конечная) */}
          <circle cx={bx} cy={by} r="6" fill={getProcessColor()} stroke="#fff" strokeWidth="2" />
          <text x={bx + 10} y={by + 14} fill="var(--text-primary)" fontSize="11" fontWeight="700">
            {result.processType === 'mixing' ? 'Смесь C' : 'Точка 2'} ({pB.tempC}°C, {pB.humidityPercent}%)
          </text>

          {/* Подписи осей */}
          <text
            x={width / 2}
            y={height - 10}
            fill="var(--text-secondary)"
            fontSize="12"
            fontWeight="700"
            textAnchor="middle"
          >
            Влагосодержание d, г/кг сухого воздуха
          </text>

          <text
            x={15}
            y={height / 2}
            fill="var(--text-secondary)"
            fontSize="12"
            fontWeight="700"
            textAnchor="middle"
            transform={`rotate(-90, 15, ${height / 2})`}
          >
            Температура t, °C
          </text>

          {/* Интерактивное перекрестие и всплывающая подсказка */}
          {hoverData && (
            <g>
              <line
                x1={padLeft}
                y1={hoverData.y}
                x2={width - padRight}
                y2={hoverData.y}
                stroke="#f59e0b"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
              <line
                x1={hoverData.x}
                y1={padTop}
                x2={hoverData.x}
                y2={height - padBottom}
                stroke="#f59e0b"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
              <circle cx={hoverData.x} cy={hoverData.y} r="4" fill="#f59e0b" />
            </g>
          )}
        </svg>

        {hoverData && (
          <div
            style={{
              position: 'absolute',
              left: Math.min(hoverData.x + 12, width - 160),
              top: Math.max(10, hoverData.y - 65),
              background: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid #f59e0b',
              borderRadius: '8px',
              padding: '6px 10px',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              color: '#fff',
              pointerEvents: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
              zIndex: 10
            }}
          >
            <div>t = {hoverData.t} °C</div>
            <div>d = {hoverData.d} г/кг</div>
            <div>φ = {hoverData.phi} %</div>
            <div>I = {hoverData.I} кДж/кг</div>
          </div>
        )}
      </div>

      {/* Информационная панель параметров процесса */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '10px',
          background: 'var(--bg-input)',
          padding: '12px',
          borderRadius: '8px'
        }}
      >
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Расход воздуха:</div>
          <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700 }}>
            {result.massFlowKgH} кг/ч
          </div>
        </div>

        {result.heatPowerKW > 0 && (
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Тепловая мощность:</div>
            <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: '#f97316' }}>
              {result.heatPowerKW} кВт
            </div>
          </div>
        )}

        {result.coolingPowerKW > 0 && (
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Холодильная мощность:</div>
            <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: '#06b6d4' }}>
              {result.coolingPowerKW} кВт
            </div>
          </div>
        )}

        {result.moistureChangeKgH > 0 && (
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Расход влаги / пара:</div>
            <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: '#10b981' }}>
              {result.moistureChangeKgH} кг/ч
            </div>
          </div>
        )}

        {result.condensateKgH > 0 && (
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Конденсат из охладителя:</div>
            <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: '#38bdf8' }}>
              {result.condensateKgH} кг/ч
            </div>
          </div>
        )}

        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Угловой луч ε:</div>
          <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700 }}>
            {isFinite(result.processRayEpsilon) ? `${result.processRayEpsilon} кДж/кг` : '∞ (d=const)'}
          </div>
        </div>
      </div>
    </div>
  );
};
