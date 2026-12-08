import { useEffect, useMemo, useRef } from 'react';
import * as d3 from 'd3';
import {
  PON_STANDARDS,
  PonStandard,
  SPLIT_CONFIGS,
  SplitRatioOption,
} from '../data/ftthData';

interface LinkBudgetCalculatorProps {
  standard: PonStandard;
  splitRatio: SplitRatioOption;
  distanceKm: number;
  onDistanceChange: (km: number) => void;
  onSplitRatioChange: (ratio: SplitRatioOption) => void;
  isDark: boolean;
}

interface LossStage {
  stage: string;
  lossDb: number;
  cumulativeDbm: number;
  detail: string;
}

export default function LinkBudgetCalculator({
  standard,
  splitRatio,
  distanceKm,
  onDistanceChange,
  onSplitRatioChange,
  isDark,
}: LinkBudgetCalculatorProps) {
  const chartSvgRef = useRef<SVGSVGElement | null>(null);
  const stdCfg = PON_STANDARDS[standard];
  const splitCfg = SPLIT_CONFIGS[splitRatio];

  const budgetData = useMemo(() => {
    const tx = stdCfg.txPowerDbm;
    const connectorTotal = 1.4; // 4 SC/APC pairs (~0.35 dB each)
    const spliceTotal = 0.5; // ~5 fusion splices (~0.1 dB each)
    const fiberLoss = Number((distanceKm * 0.24).toFixed(2));
    const odcLoss = splitCfg.odcLossDb;
    const odpLoss = splitCfg.odpLossDb;
    const marginReserve = 1.5;

    const totalLossDb = Number(
      (connectorTotal + spliceTotal + fiberLoss + odcLoss + odpLoss).toFixed(2)
    );
    const rxPowerDbm = Number((tx - totalLossDb).toFixed(2));
    const headroomDb = Number((rxPowerDbm - stdCfg.rxSensitivityDbm).toFixed(2));
    const isPass = rxPowerDbm >= stdCfg.rxSensitivityDbm;

    const stages: LossStage[] = [
      {
        stage: 'Tx OLT',
        lossDb: 0,
        cumulativeDbm: tx,
        detail: `Daya Pancar (${stdCfg.downstreamWavelengthNm} nm)`,
      },
      {
        stage: 'Kabel Serat',
        lossDb: fiberLoss,
        cumulativeDbm: Number((tx - fiberLoss).toFixed(2)),
        detail: `${distanceKm.toFixed(1)} km × 0,24 dB/km`,
      },
      {
        stage: 'Konektor & Sambungan',
        lossDb: Number((connectorTotal + spliceTotal).toFixed(2)),
        cumulativeDbm: Number((tx - fiberLoss - connectorTotal - spliceTotal).toFixed(2)),
        detail: '4× SC/APC + 5× Fusion Splice',
      },
      {
        stage: `ODC (${splitCfg.odcRatio})`,
        lossDb: odcLoss,
        cumulativeDbm: Number(
          (tx - fiberLoss - connectorTotal - spliceTotal - odcLoss).toFixed(2)
        ),
        detail: 'Splitter PLC Tingkat 1',
      },
      {
        stage: `ODP (${splitCfg.odpRatio})`,
        lossDb: odpLoss,
        cumulativeDbm: rxPowerDbm,
        detail: 'Splitter PLC Tingkat 2 → Rx ONT',
      },
    ];

    return {
      tx,
      fiberLoss,
      connectorTotal,
      spliceTotal,
      odcLoss,
      odpLoss,
      marginReserve,
      totalLossDb,
      rxPowerDbm,
      headroomDb,
      isPass,
      stages,
    };
  }, [stdCfg, splitCfg, distanceKm]);

  // Render D3 Power Progression Line & Area Chart
  useEffect(() => {
    if (!chartSvgRef.current) return;
    const svg = d3.select(chartSvgRef.current);

    const width = 620;
    const height = 240;
    const margin = { top: 22, right: 26, bottom: 38, left: 48 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const xScale = d3
      .scalePoint<string>()
      .domain(budgetData.stages.map((s) => s.stage))
      .range([0, innerW])
      .padding(0.25);

    const yScale = d3.scaleLinear().domain([-32, 6]).range([innerH, 0]);

    let root = svg.select<SVGGElement>('g.budget-root');
    if (root.empty()) {
      root = svg
        .append('g')
        .attr('class', 'budget-root')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      root.append('g').attr('class', 'grid-lines');
      root.append('line').attr('class', 'threshold-line');
      root.append('text').attr('class', 'threshold-label');
      root.append('g').attr('class', 'x-axis');
      root.append('g').attr('class', 'y-axis');
      root.append('path').attr('class', 'power-area');
      root.append('path').attr('class', 'power-line');
      root.append('g').attr('class', 'power-points');
    }

    const axisTextColor = isDark ? '#94A3B8' : '#475569';
    const gridStroke = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)';
    const lineColor = budgetData.isPass
      ? isDark
        ? '#38BDF8'
        : '#0284C7'
      : isDark
      ? '#FB7185'
      : '#E11D48';

    // Grid lines
    const yTicks = [-30, -20, -10, 0];
    const gridSel = root
      .select<SVGGElement>('.grid-lines')
      .selectAll<SVGLineElement, number>('line')
      .data(yTicks);

    gridSel
      .enter()
      .append('line')
      .merge(gridSel)
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', (d) => yScale(d))
      .attr('y2', (d) => yScale(d))
      .attr('stroke', gridStroke)
      .attr('stroke-dasharray', '3 3');

    // Rx Sensitivity Threshold (-28 dBm)
    root
      .select<SVGLineElement>('.threshold-line')
      .transition()
      .duration(220)
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', yScale(stdCfg.rxSensitivityDbm))
      .attr('y2', yScale(stdCfg.rxSensitivityDbm))
      .attr('stroke', isDark ? '#F87171' : '#DC2626')
      .attr('stroke-width', 1.4)
      .attr('stroke-dasharray', '5 4');

    root
      .select<SVGTextElement>('.threshold-label')
      .attr('x', innerW - 4)
      .attr('y', yScale(stdCfg.rxSensitivityDbm) - 6)
      .attr('text-anchor', 'end')
      .attr('font-size', '10px')
      .attr('font-family', 'IBM Plex Mono, monospace')
      .attr('fill', isDark ? '#FCA5A5' : '#B91C1C')
      .text(`Batas Sensitivitas ONT (${stdCfg.rxSensitivityDbm} dBm)`);

    // Axes
    const xAxis = d3.axisBottom(xScale).tickSize(0).tickPadding(10);
    const yAxis = d3
      .axisLeft(yScale)
      .tickValues([-30, -20, -10, 0])
      .tickFormat((d) => `${d}`);

    root
      .select<SVGGElement>('.x-axis')
      .attr('transform', `translate(0,${innerH})`)
      .call(xAxis)
      .call((g) => {
        g.select('.domain').attr('stroke', gridStroke);
        g.selectAll('text')
          .attr('fill', axisTextColor)
          .attr('font-size', '10px')
          .attr('font-family', 'Plus Jakarta Sans, sans-serif');
      });

    root
      .select<SVGGElement>('.y-axis')
      .call(yAxis)
      .call((g) => {
        g.select('.domain').attr('stroke', gridStroke);
        g.selectAll('line').attr('stroke', gridStroke);
        g.selectAll('text')
          .attr('fill', axisTextColor)
          .attr('font-size', '10px')
          .attr('font-family', 'IBM Plex Mono, monospace');
      });

    const lineGen = d3
      .line<LossStage>()
      .x((d) => xScale(d.stage) ?? 0)
      .y((d) => yScale(d.cumulativeDbm))
      .curve(d3.curveMonotoneX);

    const areaGen = d3
      .area<LossStage>()
      .x((d) => xScale(d.stage) ?? 0)
      .y0(innerH)
      .y1((d) => yScale(d.cumulativeDbm))
      .curve(d3.curveMonotoneX);

    root
      .select<SVGPathElement>('.power-area')
      .datum(budgetData.stages)
      .transition()
      .duration(260)
      .ease(d3.easeCubicOut)
      .attr('d', areaGen)
      .attr(
        'fill',
        budgetData.isPass
          ? isDark
            ? 'rgba(56, 189, 248, 0.12)'
            : 'rgba(2, 132, 199, 0.09)'
          : isDark
          ? 'rgba(251, 113, 133, 0.14)'
          : 'rgba(225, 29, 72, 0.09)'
      );

    root
      .select<SVGPathElement>('.power-line')
      .datum(budgetData.stages)
      .transition()
      .duration(260)
      .ease(d3.easeCubicOut)
      .attr('d', lineGen)
      .attr('fill', 'none')
      .attr('stroke', lineColor)
      .attr('stroke-width', 2.4);

    // Data points + labels
    const pointsGroup = root.select<SVGGElement>('.power-points');
    const pointNodes = pointsGroup
      .selectAll<SVGGElement, LossStage>('g.pt-node')
      .data(budgetData.stages, (d) => d.stage);

    const enterNodes = pointNodes.enter().append('g').attr('class', 'pt-node');
    enterNodes.append('circle').attr('r', 4.5);
    enterNodes
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('font-family', 'IBM Plex Mono, monospace');

    const merged = enterNodes.merge(pointNodes);
    merged
      .transition()
      .duration(260)
      .ease(d3.easeCubicOut)
      .attr(
        'transform',
        (d) => `translate(${xScale(d.stage) ?? 0},${yScale(d.cumulativeDbm)})`
      );

    merged
      .select('circle')
      .attr('fill', isDark ? '#0F172A' : '#FFFFFF')
      .attr('stroke', lineColor)
      .attr('stroke-width', 2.2);

    merged
      .select('text')
      .attr('y', -10)
      .attr('fill', isDark ? '#E2E8F0' : '#0F172A')
      .text((d) => `${d.cumulativeDbm > 0 ? '+' : ''}${d.cumulativeDbm.toFixed(1)}`);

    pointNodes.exit().remove();
  }, [budgetData, stdCfg.rxSensitivityDbm, isDark]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Controls & Summary */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Simulasi Optical Power Budget · {stdCfg.ituStandard}
          </div>
          <h3 className="mt-1.5 text-xl font-semibold text-slate-900 dark:text-slate-100">
            Kalkulator Redaman Jaringan
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Ubah jarak total kabel dan rasio splitter pasif untuk melihat penurunan daya cahaya (dBm) dari OLT hingga diterima modem ONT.
          </p>

          {/* Distance Slider */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs font-medium">
              <label
                htmlFor="distance-slider"
                className="text-slate-700 dark:text-slate-200"
              >
                Jarak Serat Total (CO ke ONT)
              </label>
              <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                {distanceKm.toFixed(1)} km
              </span>
            </div>
            <input
              id="distance-slider"
              type="range"
              min={1}
              max={20}
              step={0.5}
              value={distanceKm}
              onChange={(e) => onDistanceChange(parseFloat(e.target.value))}
              className="mt-2.5 w-full accent-sky-600 dark:accent-sky-400 cursor-pointer"
            />
            <div className="mt-1 flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>1 km</span>
              <span>10 km</span>
              <span>20 km (Maks. PON)</span>
            </div>
          </div>

          {/* Split Ratio Selector */}
          <div className="mt-5">
            <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
              Rasio Split Kumulatif (ODC × ODP)
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {(['1:16', '1:32', '1:64'] as SplitRatioOption[]).map((ratio) => {
                const active = splitRatio === ratio;
                return (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => onSplitRatioChange(ratio)}
                    className={`py-2 px-3 rounded-md text-xs font-mono font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {ratio}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Result Readout */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-4">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Total Redaman
            </div>
            <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {budgetData.totalLossDb.toFixed(1)} dB
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Daya Terima ONT
            </div>
            <div
              className={`mt-1 text-lg font-semibold font-mono tabular-nums ${
                budgetData.isPass
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {budgetData.rxPowerDbm.toFixed(1)} dBm
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Status Tautan
            </div>
            <div
              className={`mt-1 text-xs font-mono font-semibold ${
                budgetData.isPass
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {budgetData.isPass
                ? `● LAYAK (+${budgetData.headroomDb.toFixed(1)} dB)`
                : `▲ MELEBIHI BATAS`}
            </div>
          </div>
        </div>
      </div>

      {/* D3 Optical Attenuation Chart */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Kurva Penurunan Daya Optik (dBm) per Segmen
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Visualisasi D3.js · Garis merah menunjukkan ambang sensitivitas minimum penerima ONT ({stdCfg.rxSensitivityDbm} dBm).
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            Tx +{stdCfg.txPowerDbm.toFixed(1)} dBm → Rx {budgetData.rxPowerDbm.toFixed(1)} dBm
          </span>
        </div>

        <div className="mt-4 w-full overflow-x-auto">
          <svg
            ref={chartSvgRef}
            viewBox="0 0 620 240"
            className="w-full min-w-[480px] h-auto block"
            role="img"
            aria-label="Grafik penurunan daya optik dalam dBm dari OLT ke ONT"
          />
        </div>

        {/* Breakdown strip */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {budgetData.stages.slice(1).map((st) => (
            <div key={st.stage}>
              <div className="text-slate-500 dark:text-slate-400">{st.stage}</div>
              <div className="mt-0.5 font-mono font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                -{st.lossDb.toFixed(2)} dB
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
