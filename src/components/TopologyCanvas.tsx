import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import {
  NodeId,
  PON_STANDARDS,
  PonStandard,
  SPLIT_CONFIGS,
  SegmentId,
  SelectionId,
  SplitRatioOption,
  WavelengthFilter,
} from '../data/ftthData';

interface TopologyCanvasProps {
  selectedId: SelectionId;
  onSelect: (id: SelectionId) => void;
  standard: PonStandard;
  wavelengthFilter: WavelengthFilter;
  splitRatio: SplitRatioOption;
  distanceKm: number;
  isPlaying: boolean;
  speedMultiplier: number;
  isDark: boolean;
}

interface GraphNode {
  id: NodeId;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  width: number;
  height: number;
  role: 'active' | 'passive';
  zone: 'co' | 'osp' | 'cpe';
}

interface GraphLink {
  id: string;
  segmentId: SegmentId;
  source: NodeId;
  target: NodeId;
  label: string;
  cableSpec: string;
  strokeWidth: number;
  labelOffsetY?: number;
}

const NODES: GraphNode[] = [
  {
    id: 'olt',
    label: 'OLT',
    sublabel: 'Sentral Aktif',
    x: 92,
    y: 255,
    width: 96,
    height: 68,
    role: 'active',
    zone: 'co',
  },
  {
    id: 'odf',
    label: 'ODF',
    sublabel: 'Rak Terminasi',
    x: 248,
    y: 255,
    width: 88,
    height: 64,
    role: 'passive',
    zone: 'co',
  },
  {
    id: 'odc',
    label: 'ODC',
    sublabel: 'Splitter Lv.1',
    x: 472,
    y: 255,
    width: 102,
    height: 70,
    role: 'passive',
    zone: 'osp',
  },
  {
    id: 'odp-a',
    label: 'ODP-1',
    sublabel: 'Splitter Lv.2',
    x: 690,
    y: 158,
    width: 96,
    height: 64,
    role: 'passive',
    zone: 'osp',
  },
  {
    id: 'odp-b',
    label: 'ODP-2',
    sublabel: 'Splitter Lv.2',
    x: 690,
    y: 368,
    width: 96,
    height: 64,
    role: 'passive',
    zone: 'osp',
  },
  {
    id: 'otp',
    label: 'OTP',
    sublabel: 'Roset Dinding',
    x: 874,
    y: 112,
    width: 82,
    height: 54,
    role: 'passive',
    zone: 'cpe',
  },
  {
    id: 'ont-1',
    label: 'ONT-1',
    sublabel: 'Rumah A · TDMA 1',
    x: 1042,
    y: 112,
    width: 104,
    height: 62,
    role: 'active',
    zone: 'cpe',
  },
  {
    id: 'ont-2',
    label: 'ONT-2',
    sublabel: 'Rumah B · TDMA 2',
    x: 1042,
    y: 232,
    width: 104,
    height: 62,
    role: 'active',
    zone: 'cpe',
  },
  {
    id: 'ont-3',
    label: 'ONT-3',
    sublabel: 'Blok B · TDMA 3',
    x: 1042,
    y: 368,
    width: 104,
    height: 62,
    role: 'active',
    zone: 'cpe',
  },
];

const LINKS: GraphLink[] = [
  {
    id: 'link-patch',
    segmentId: 'seg-patch',
    source: 'olt',
    target: 'odf',
    label: 'Patch Cord',
    cableSpec: 'SC/APC',
    strokeWidth: 3,
    labelOffsetY: -14,
  },
  {
    id: 'link-feeder',
    segmentId: 'seg-feeder',
    source: 'odf',
    target: 'odc',
    label: 'Kabel Feeder',
    cableSpec: 'G.652D · 144C',
    strokeWidth: 4.5,
    labelOffsetY: -16,
  },
  {
    id: 'link-dist-a',
    segmentId: 'seg-dist',
    source: 'odc',
    target: 'odp-a',
    label: 'Distribusi A',
    cableSpec: '24 Core',
    strokeWidth: 3.5,
    labelOffsetY: -14,
  },
  {
    id: 'link-dist-b',
    segmentId: 'seg-dist',
    source: 'odc',
    target: 'odp-b',
    label: 'Distribusi B',
    cableSpec: '24 Core',
    strokeWidth: 3.5,
    labelOffsetY: 20,
  },
  {
    id: 'link-drop-otp',
    segmentId: 'seg-drop',
    source: 'odp-a',
    target: 'otp',
    label: 'Kabel Drop',
    cableSpec: 'G.657A2',
    strokeWidth: 2.5,
    labelOffsetY: -13,
  },
  {
    id: 'link-drop-indoor',
    segmentId: 'seg-drop',
    source: 'otp',
    target: 'ont-1',
    label: 'Indoor',
    cableSpec: '1C',
    strokeWidth: 2,
    labelOffsetY: -13,
  },
  {
    id: 'link-drop-2',
    segmentId: 'seg-drop',
    source: 'odp-a',
    target: 'ont-2',
    label: 'Kabel Drop',
    cableSpec: 'G.657A2',
    strokeWidth: 2.5,
    labelOffsetY: 18,
  },
  {
    id: 'link-drop-3',
    segmentId: 'seg-drop',
    source: 'odp-b',
    target: 'ont-3',
    label: 'Kabel Drop',
    cableSpec: 'G.657A2',
    strokeWidth: 2.5,
    labelOffsetY: -13,
  },
];

// Full end-to-end routes for photon pulse progression
const DOWNSTREAM_ROUTES: string[][] = [
  ['link-patch', 'link-feeder', 'link-dist-a', 'link-drop-otp', 'link-drop-indoor'],
  ['link-patch', 'link-feeder', 'link-dist-a', 'link-drop-2'],
  ['link-patch', 'link-feeder', 'link-dist-b', 'link-drop-3'],
];

const UPSTREAM_ROUTES: { links: string[]; slotOffset: number }[] = [
  {
    links: ['link-drop-indoor', 'link-drop-otp', 'link-dist-a', 'link-feeder', 'link-patch'],
    slotOffset: 0.0,
  },
  {
    links: ['link-drop-2', 'link-dist-a', 'link-feeder', 'link-patch'],
    slotOffset: 0.33,
  },
  {
    links: ['link-drop-3', 'link-dist-b', 'link-feeder', 'link-patch'],
    slotOffset: 0.66,
  },
];

function getNodeById(id: NodeId): GraphNode {
  return NODES.find((n) => n.id === id)!;
}

export default function TopologyCanvas({
  selectedId,
  onSelect,
  standard,
  wavelengthFilter,
  splitRatio,
  distanceKm,
  isPlaying,
  speedMultiplier,
  isDark,
}: TopologyCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [hoveredId, setHoveredId] = useState<SelectionId | null>(null);

  const stdCfg = PON_STANDARDS[standard];
  const splitCfg = SPLIT_CONFIGS[splitRatio];

  // Live optical power (dBm) at each stage using realistic attenuation formula
  const opticalLevels = useMemo(() => {
    const tx = stdCfg.txPowerDbm;
    const patchConnectorLoss = 0.35;
    const odfPower = tx - patchConnectorLoss - 0.1;

    // 70% of total distance is feeder, 25% distribution, 5% drop
    const feederLoss = distanceKm * 0.7 * 0.22 + 0.2;
    const odcInPower = odfPower - feederLoss;
    const odcOutPower = odcInPower - splitCfg.odcLossDb - 0.35;

    const distLoss = distanceKm * 0.25 * 0.25 + 0.15;
    const odpInPower = odcOutPower - distLoss;
    const odpOutPower = odpInPower - splitCfg.odpLossDb - 0.35;

    const dropLoss = Math.max(0.05, distanceKm * 0.05 * 0.25) + 0.35;
    const otpPower = odpOutPower - dropLoss * 0.7;
    const ontPower = odpOutPower - dropLoss - 0.3;

    return {
      olt: tx,
      odf: odfPower,
      odc: odcOutPower,
      'odp-a': odpOutPower,
      'odp-b': odpOutPower,
      otp: otpPower,
      'ont-1': ontPower,
      'ont-2': ontPower + 0.2,
      'ont-3': ontPower - 0.1,
    } as Record<NodeId, number>;
  }, [stdCfg.txPowerDbm, distanceKm, splitCfg]);

  // Compute D3 link paths once
  const computedLinks = useMemo(() => {
    const linkGen = d3
      .linkHorizontal<{ source: [number, number]; target: [number, number] }, [number, number]>()
      .x((d) => d[0])
      .y((d) => d[1]);

    return LINKS.map((link) => {
      const s = getNodeById(link.source);
      const t = getNodeById(link.target);
      const startPoint: [number, number] = [s.x + s.width / 2, s.y];
      const endPoint: [number, number] = [t.x - t.width / 2, t.y];
      const d = linkGen({ source: startPoint, target: endPoint }) || '';
      const midX = (startPoint[0] + endPoint[0]) / 2;
      const midY = (startPoint[1] + endPoint[1]) / 2;
      return {
        ...link,
        d,
        midX,
        midY,
      };
    });
  }, []);

  // Initialize D3 Zoom (button-triggered + pan when zoomed)
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    const viewport = svg.select<SVGGElement>('.ftth-viewport');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.85, 2.2])
      .filter((event) => {
        // Prevent hijacking page wheel scroll; allow drag or programmatic zoom
        if (event.type === 'wheel') return false;
        return !event.ctrlKey && !event.button;
      })
      .on('zoom', (event) => {
        viewport.attr('transform', event.transform.toString());
        setZoomScale(Number(event.transform.k.toFixed(2)));
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    return () => {
      svg.on('.zoom', null);
    };
  }, []);

  // D3 Transition for interactive highlight of selected / hovered nodes & links
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    const activeTarget = hoveredId ?? selectedId;

    svg
      .selectAll<SVGGElement, unknown>('.ftth-link-group')
      .transition()
      .duration(180)
      .ease(d3.easeCubicOut)
      .style('opacity', function () {
        const segId = this.getAttribute('data-segment');
        const src = this.getAttribute('data-source');
        const tgt = this.getAttribute('data-target');
        if (!activeTarget) return 1;
        if (segId === activeTarget || src === activeTarget || tgt === activeTarget) {
          return 1;
        }
        return 0.35;
      });

    svg
      .selectAll<SVGRectElement, unknown>('.ftth-node-box')
      .transition()
      .duration(180)
      .ease(d3.easeCubicOut)
      .attr('stroke-width', function () {
        const id = this.getAttribute('data-node-id');
        return id === selectedId ? 2.4 : id === hoveredId ? 2 : 1.25;
      });

    svg
      .selectAll<SVGRectElement, unknown>('.ftth-node-halo')
      .transition()
      .duration(220)
      .ease(d3.easeCubicOut)
      .style('opacity', function () {
        const id = this.getAttribute('data-node-id');
        return id === selectedId ? 1 : 0;
      });
  }, [selectedId, hoveredId]);

  // D3 Timer for photon light-pulse animation along exact SVG fiber paths
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    const pulseLayer = svg.select<SVGGElement>('.ftth-pulse-layer');
    pulseLayer.selectAll('*').remove();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isPlaying || prefersReducedMotion) {
      return;
    }

    // Collect SVGPathElement references mapped by link id
    const pathMap = new Map<string, SVGPathElement>();
    svg.selectAll<SVGPathElement, unknown>('.ftth-fiber-path').each(function () {
      const linkId = this.getAttribute('data-link-id');
      if (linkId) pathMap.set(linkId, this);
    });

    interface PhotonPacket {
      kind: 'downstream' | 'upstream' | 'video';
      routes: string[];
      phase: number;
      speed: number;
      radius: number;
      color: string;
      reversed: boolean;
    }

    const packets: PhotonPacket[] = [];
    const downColor = isDark ? '#38BDF8' : '#0284C7';
    const upColor = isDark ? '#34D399' : '#059669';
    const videoColor = isDark ? '#FBBF24' : '#D97706';

    if (wavelengthFilter === 'all' || wavelengthFilter === 'downstream') {
      DOWNSTREAM_ROUTES.forEach((route, rIdx) => {
        [0, 0.34, 0.68].forEach((offset) => {
          packets.push({
            kind: 'downstream',
            routes: route,
            phase: (offset + rIdx * 0.04) % 1,
            speed: 0.00018 * speedMultiplier,
            radius: 4.2,
            color: downColor,
            reversed: false,
          });
        });
      });
    }

    if (wavelengthFilter === 'all' || wavelengthFilter === 'video') {
      DOWNSTREAM_ROUTES.forEach((route) => {
        [0.16, 0.52, 0.85].forEach((offset) => {
          packets.push({
            kind: 'video',
            routes: route,
            phase: offset,
            speed: 0.00016 * speedMultiplier,
            radius: wavelengthFilter === 'video' ? 4.4 : 3.0,
            color: videoColor,
            reversed: false,
          });
        });
      });
    }

    if (wavelengthFilter === 'all' || wavelengthFilter === 'upstream') {
      // Staggered TDMA upstream slots so packets merge cleanly into ODP/ODC/Feeder without overlap
      UPSTREAM_ROUTES.forEach((uRoute) => {
        [0, 0.5].forEach((repOffset) => {
          packets.push({
            kind: 'upstream',
            routes: uRoute.links,
            phase: (uRoute.slotOffset * 0.32 + repOffset) % 1,
            speed: 0.00017 * speedMultiplier,
            radius: 4.0,
            color: upColor,
            reversed: true,
          });
        });
      });
    }

    const circles = pulseLayer
      .selectAll<SVGCircleElement, PhotonPacket>('circle.ftth-photon')
      .data(packets)
      .enter()
      .append('circle')
      .attr('class', 'ftth-photon')
      .attr('r', (d) => d.radius)
      .attr('fill', (d) => d.color)
      .attr('opacity', 0.95)
      .style('pointer-events', 'none')
      .style('filter', (d) =>
        isDark ? `drop-shadow(0 0 6px ${d.color})` : `drop-shadow(0 0 3px ${d.color})`
      );

    let lastElapsed = 0;
    const timer = d3.timer((elapsed) => {
      const dt = elapsed - lastElapsed;
      lastElapsed = elapsed;

      circles.each(function (d) {
        d.phase = (d.phase + dt * d.speed) % 1;

        // Compute total path length across this packet's route segments
        let totalLen = 0;
        const lengths: number[] = [];
        for (const lid of d.routes) {
          const p = pathMap.get(lid);
          const len = p ? p.getTotalLength() : 0;
          lengths.push(len);
          totalLen += len;
        }
        if (totalLen === 0) return;

        let targetDist = d.phase * totalLen;
        let segIdx = 0;
        while (segIdx < lengths.length - 1 && targetDist > lengths[segIdx]) {
          targetDist -= lengths[segIdx];
          segIdx++;
        }

        const pathEl = pathMap.get(d.routes[segIdx]);
        if (!pathEl) return;

        const segLen = lengths[segIdx] || 1;
        const pointDist = d.reversed ? Math.max(0, segLen - targetDist) : Math.min(segLen, targetDist);
        const pt = pathEl.getPointAtLength(pointDist);

        // Offset video overlay slightly perpendicular/y so 1550nm sits visibly alongside 1490nm
        const yOffset = d.kind === 'video' && wavelengthFilter === 'all' ? 3.5 : 0;
        d3.select(this).attr('cx', pt.x).attr('cy', pt.y + yOffset);
      });
    });

    return () => {
      timer.stop();
      pulseLayer.selectAll('*').remove();
    };
  }, [isPlaying, speedMultiplier, wavelengthFilter, isDark]);

  const handleZoom = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(200)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(250)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const isOntRxHealthy = opticalLevels['ont-1'] >= stdCfg.rxSensitivityDbm;

  return (
    <div className="relative w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden">
      {/* Subtle coordinate background & zone legend strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-medium text-slate-800 dark:text-slate-200">
            Skema Topologi P2MP
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-0.5 bg-sky-500 dark:bg-sky-400" />
            <span>Downstream {stdCfg.downstreamWavelengthNm} nm</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-0.5 bg-emerald-600 dark:bg-emerald-400" />
            <span>Upstream TDMA {stdCfg.upstreamWavelengthNm} nm</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-0.5 bg-amber-600 dark:bg-amber-400" />
            <span>RF Video {stdCfg.videoOverlayNm} nm</span>
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span
            className={
              isOntRxHealthy
                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                : 'text-rose-700 dark:text-rose-400 font-medium'
            }
          >
            {isOntRxHealthy ? '● NOMINAL' : '▲ REDAMAN TINGGI'} · Rx ONT:{' '}
            {opticalLevels['ont-1'].toFixed(1)} dBm
          </span>
        </div>
      </div>

      {/* Responsive SVG Stage */}
      <div className="relative w-full overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox="0 0 1160 470"
          className="w-full min-w-[760px] h-auto block select-none cursor-grab active:cursor-grabbing"
          role="img"
          aria-label="Diagram interaktif topologi jaringan Fiber To The Home dari OLT ke ONT"
        >
          <defs>
            <pattern
              id="ftth-grid"
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke={isDark ? 'rgba(148, 163, 184, 0.06)' : 'rgba(15, 23, 42, 0.04)'}
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect width="1160" height="470" fill="url(#ftth-grid)" />

          <g className="ftth-viewport">
            {/* Architectural Zone Containers */}
            <g className="ftth-zones">
              {/* Zone 1: Central Office */}
              <rect
                x="24"
                y="24"
                width="290"
                height="422"
                rx="10"
                fill={isDark ? 'rgba(30, 41, 59, 0.38)' : 'rgba(241, 245, 249, 0.7)'}
                stroke={isDark ? 'rgba(51, 65, 85, 0.75)' : 'rgba(203, 213, 225, 0.9)'}
                strokeDasharray="4 4"
              />
              <text
                x="40"
                y="48"
                className="text-[11px] font-semibold tracking-wide"
                fill={isDark ? '#94A3B8' : '#475569'}
              >
                01. CENTRAL OFFICE (SENTRAL)
              </text>

              {/* Zone 2: Outside Plant */}
              <rect
                x="332"
                y="24"
                width="444"
                height="422"
                rx="10"
                fill={isDark ? 'rgba(30, 41, 59, 0.25)' : 'rgba(241, 245, 249, 0.45)'}
                stroke={isDark ? 'rgba(51, 65, 85, 0.75)' : 'rgba(203, 213, 225, 0.9)'}
                strokeDasharray="4 4"
              />
              <text
                x="348"
                y="48"
                className="text-[11px] font-semibold tracking-wide"
                fill={isDark ? '#94A3B8' : '#475569'}
              >
                02. OUTSIDE PLANT (ODN PASIF)
              </text>

              {/* Zone 3: Customer Premises */}
              <rect
                x="794"
                y="24"
                width="342"
                height="422"
                rx="10"
                fill={isDark ? 'rgba(30, 41, 59, 0.38)' : 'rgba(241, 245, 249, 0.7)'}
                stroke={isDark ? 'rgba(51, 65, 85, 0.75)' : 'rgba(203, 213, 225, 0.9)'}
                strokeDasharray="4 4"
              />
              <text
                x="810"
                y="48"
                className="text-[11px] font-semibold tracking-wide"
                fill={isDark ? '#94A3B8' : '#475569'}
              >
                03. CUSTOMER PREMISES (HUNIAN)
              </text>
            </g>

            {/* Optical Fiber Segments */}
            <g className="ftth-links">
              {computedLinks.map((link) => {
                const isSelected = selectedId === link.segmentId;
                const baseStroke = isSelected
                  ? isDark
                    ? '#38BDF8'
                    : '#0284C7'
                  : isDark
                  ? '#475569'
                  : '#94A3B8';

                return (
                  <g
                    key={link.id}
                    className="ftth-link-group cursor-pointer"
                    data-segment={link.segmentId}
                    data-source={link.source}
                    data-target={link.target}
                    onClick={() => onSelect(link.segmentId)}
                    onMouseEnter={() => setHoveredId(link.segmentId)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    {/* Wide invisible hit target for easy click/tap */}
                    <path
                      d={link.d}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={18}
                    />
                    {/* Fiber outer sheath */}
                    <path
                      d={link.d}
                      fill="none"
                      stroke={baseStroke}
                      strokeWidth={link.strokeWidth}
                      strokeLinecap="round"
                    />
                    {/* Inner glass core path (used by D3 photon tracker) */}
                    <path
                      d={link.d}
                      data-link-id={link.id}
                      className="ftth-fiber-path"
                      fill="none"
                      stroke={isDark ? 'rgba(226, 232, 240, 0.22)' : 'rgba(255, 255, 255, 0.6)'}
                      strokeWidth={Math.max(1, link.strokeWidth - 2)}
                      strokeLinecap="round"
                    />
                    {/* Segment Label */}
                    <text
                      x={link.midX}
                      y={link.midY + (link.labelOffsetY ?? -12)}
                      textAnchor="middle"
                      className="text-[10px] font-medium"
                      fill={
                        isSelected
                          ? isDark
                            ? '#7DD3FC'
                            : '#0369A1'
                          : isDark
                          ? '#CBD5E1'
                          : '#334155'
                      }
                    >
                      {link.label}
                    </text>
                    <text
                      x={link.midX}
                      y={link.midY + (link.labelOffsetY ?? -12) + 11}
                      textAnchor="middle"
                      className="text-[9px] font-mono"
                      fill={isDark ? '#64748B' : '#64748B'}
                    >
                      {link.cableSpec}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* D3 Photon Light Pulse Layer */}
            <g className="ftth-pulse-layer" />

            {/* FTTH Infrastructure Nodes */}
            <g className="ftth-nodes">
              {NODES.map((node) => {
                const isSelected = selectedId === node.id;
                const rxLevel = opticalLevels[node.id];
                const isActiveDevice = node.role === 'active';
                const nodeFill = isDark ? '#111827' : '#FFFFFF';
                const nodeStroke = isSelected
                  ? isDark
                    ? '#38BDF8'
                    : '#0284C7'
                  : isActiveDevice
                  ? isDark
                    ? '#3B82F6'
                    : '#0284C7'
                  : isDark
                  ? '#334155'
                  : '#CBD5E1';

                const splitTag =
                  node.id === 'odc'
                    ? `Split ${splitCfg.odcRatio}`
                    : node.id === 'odp-a' || node.id === 'odp-b'
                    ? `Split ${splitCfg.odpRatio}`
                    : null;

                return (
                  <g
                    key={node.id}
                    className="cursor-pointer focus:outline-none"
                    tabIndex={0}
                    role="button"
                    aria-label={`${node.label} - ${node.sublabel}`}
                    onClick={() => onSelect(node.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect(node.id);
                      }
                    }}
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    {/* Selection outer halo */}
                    <rect
                      data-node-id={node.id}
                      className="ftth-node-halo"
                      x={node.x - node.width / 2 - 5}
                      y={node.y - node.height / 2 - 5}
                      width={node.width + 10}
                      height={node.height + 10}
                      rx="11"
                      fill="none"
                      stroke={isDark ? 'rgba(56, 189, 248, 0.45)' : 'rgba(2, 132, 199, 0.35)'}
                      strokeWidth="2"
                      style={{ opacity: isSelected ? 1 : 0 }}
                    />

                    {/* Main Node Box */}
                    <rect
                      data-node-id={node.id}
                      className="ftth-node-box"
                      x={node.x - node.width / 2}
                      y={node.y - node.height / 2}
                      width={node.width}
                      height={node.height}
                      rx="8"
                      fill={nodeFill}
                      stroke={nodeStroke}
                      strokeWidth={isSelected ? 2.4 : 1.25}
                    />

                    {/* Subtle top role bar inside node (2px thin line) */}
                    <line
                      x1={node.x - node.width / 2 + 8}
                      y1={node.y - node.height / 2 + 1}
                      x2={node.x + node.width / 2 - 8}
                      y2={node.y - node.height / 2 + 1}
                      stroke={
                        isActiveDevice
                          ? isDark
                            ? '#38BDF8'
                            : '#0284C7'
                          : isDark
                          ? '#64748B'
                          : '#94A3B8'
                      }
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />

                    {/* Node Code */}
                    <text
                      x={node.x}
                      y={node.y - 7}
                      textAnchor="middle"
                      className="text-[13px] font-semibold font-display"
                      fill={isDark ? '#F8FAFC' : '#0F172A'}
                    >
                      {node.label}
                    </text>

                    {/* Node Sublabel */}
                    <text
                      x={node.x}
                      y={node.y + 8}
                      textAnchor="middle"
                      className="text-[9.5px]"
                      fill={isDark ? '#94A3B8' : '#475569'}
                    >
                      {node.sublabel}
                    </text>

                    {/* Optical Power (dBm) readout or Split Ratio */}
                    <text
                      x={node.x}
                      y={node.y + 22}
                      textAnchor="middle"
                      className="text-[9.5px] font-mono tabular-nums"
                      fill={
                        node.id.startsWith('ont')
                          ? isOntRxHealthy
                            ? isDark
                              ? '#34D399'
                              : '#059669'
                            : isDark
                            ? '#FB7185'
                            : '#E11D48'
                          : isDark
                          ? '#7DD3FC'
                          : '#0369A1'
                      }
                    >
                      {splitTag
                        ? `${splitTag} · ${rxLevel.toFixed(1)} dBm`
                        : `${rxLevel >= 0 ? '+' : ''}${rxLevel.toFixed(1)} dBm`}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Footer caption inside SVG */}
            <text
              x="28"
              y="432"
              className="text-[10px]"
              fill={isDark ? '#64748B' : '#64748B'}
            >
              Klik node atau segmen kabel untuk inspeksi teknis · Jarak simulasi total {distanceKm} km ({stdCfg.ituStandard})
            </text>
          </g>
        </svg>

        {/* D3 Zoom Controls (bottom-right overlay) */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 p-1 shadow-sm">
          <button
            type="button"
            onClick={() => handleZoom(1.2)}
            aria-label="Perbesar diagram"
            className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <span className="px-1.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {Math.round(zoomScale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => handleZoom(0.84)}
            aria-label="Perkecil diagram"
            className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            aria-label="Reset posisi diagram"
            className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
