import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Moon,
  Pause,
  Play,
  Sun,
} from 'lucide-react';
import TopologyCanvas from './components/TopologyCanvas';
import TechnicalInspector from './components/TechnicalInspector';
import LinkBudgetCalculator from './components/LinkBudgetCalculator';
import {
  FTTH_ELEMENTS,
  ORDERED_WALKTHROUGH_IDS,
  PON_STANDARDS,
  PonStandard,
  SEGMENT_SUMMARIES,
  SelectionId,
  SplitRatioOption,
  WAVELENGTH_CHANNELS,
  WavelengthFilter,
} from './data/ftthData';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return true;
  });

  const [selectedId, setSelectedId] = useState<SelectionId>('olt');
  const [standard, setStandard] = useState<PonStandard>('gpon');
  const [wavelengthFilter, setWavelengthFilter] = useState<WavelengthFilter>('all');
  const [splitRatio, setSplitRatio] = useState<SplitRatioOption>('1:32');
  const [distanceKm, setDistanceKm] = useState<number>(6.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('optikars-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [isDark]);

  const stdCfg = PON_STANDARDS[standard];

  const handleSelectFromSegmentCard = (segId: SelectionId) => {
    setSelectedId(segId);
    const el = document.getElementById('topologi');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100 transition-colors duration-200">
      {/* Top Navigation Bar: Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800/90 bg-slate-50/95 dark:bg-[#0B1120]/95 backdrop-blur-sm">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#beranda"
            className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            OptikArs
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#topologi"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Topologi
            </a>
            <a
              href="#segmen"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Segmen Jaringan
            </a>
            <a
              href="#alur-cahaya"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Alur Cahaya
            </a>
            <a
              href="#link-budget"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Link Budget
            </a>
          </nav>

          {/* Zone 3: 1 primary action (Theme toggle) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Mode Terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-sky-600" />
                  <span>Mode Gelap</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section
          id="beranda"
          className="border-b border-slate-200 dark:border-slate-800/80"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 sm:pt-16 sm:pb-12">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-sky-700 dark:text-sky-400 tracking-wide">
                Arsitektur Jaringan Akses Optik Pasif · ITU-T G.984 & G.9807.1
              </p>
              <h1 className="mt-3 text-[clamp(2.15rem,4vw,3.35rem)] font-display font-bold leading-[1.12] tracking-tight text-slate-900 dark:text-white text-balance">
                Skema Topologi & Alur Cahaya Jaringan Fiber To The Home
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
                Eksplorasi interaktif perjalanan pulsa laser dari perangkat aktif OLT di sentral hingga modem ONT di rumah pelanggan melewati jaringan distribusi pasif tanpa catu daya luar ruang.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Tugas Koka TKJ
                </span>
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">·</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  Rino Alpazri Hidayat
                </span>
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">·</span>
                <span>Kelas TKJ 3</span>
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">·</span>
                <span className="font-mono tabular-nums">No. Absen 28</span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#topologi"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Jelajahi Topologi Interaktif</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
                <a
                  href="#link-budget"
                  className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Hitung Anggaran Daya (dBm)
                </a>
              </div>
            </div>

            {/* 4-column Architectural KPI Strip directly below hero copy */}
            <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Kapasitas Kanal ({stdCfg.id.toUpperCase()})
                </div>
                <div className="mt-1 text-xl sm:text-2xl font-display font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stdCfg.downstreamRate}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Downstream · {stdCfg.upstreamRate} Upstream
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Panjang Gelombang WDM
                </div>
                <div className="mt-1 text-xl sm:text-2xl font-display font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stdCfg.downstreamWavelengthNm} / {stdCfg.upstreamWavelengthNm} nm
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Dua arah pada 1 inti serat kaca
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Anggaran Daya Optik Maks.
                </div>
                <div className="mt-1 text-xl sm:text-2xl font-display font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stdCfg.maxBudgetDb.toFixed(1)} dB
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {stdCfg.ituStandard}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Jangkauan Logis Maksimum
                </div>
                <div className="mt-1 text-xl sm:text-2xl font-display font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stdCfg.maxReachKm} km
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Rasio split hingga 1:64 pelanggan
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Topology Sandbox Section */}
        <section
          id="topologi"
          className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
                01. Visualisasi Interaktif Topologi FTTH
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                Pilih komponen atau segmen kabel pada diagram SVG di bawah untuk membedah spesifikasi optiknya, atau atur panjang gelombang cahaya yang melintas.
              </p>
            </div>
          </div>

          {/* Workspace Control Toolbar */}
          <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-3.5 flex flex-wrap items-center justify-between gap-4">
            {/* Wavelength Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                Alur Cahaya:
              </span>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    {
                      id: 'downstream',
                      label: `Down ${stdCfg.downstreamWavelengthNm} nm`,
                    },
                    {
                      id: 'upstream',
                      label: `Up ${stdCfg.upstreamWavelengthNm} nm`,
                    },
                    { id: 'video', label: 'Video 1550 nm' },
                  ] as { id: WavelengthFilter; label: string }[]
                ).map((item) => {
                  const active = wavelengthFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setWavelengthFilter(item.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Standard + Playback Controls */}
            <div className="flex flex-wrap items-center gap-3">
              {/* PON Standard Switch */}
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
                {(['gpon', 'xgspon'] as PonStandard[]).map((std) => {
                  const active = standard === std;
                  return (
                    <button
                      key={std}
                      type="button"
                      onClick={() => setStandard(std)}
                      className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-400 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {std === 'gpon' ? 'GPON 2.5G' : 'XGS-PON 10G'}
                    </button>
                  );
                })}
              </div>

              {/* Speed Multiplier */}
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
                {[0.5, 1, 2].map((spd) => {
                  const active = speedMultiplier === spd;
                  return (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setSpeedMultiplier(spd)}
                      className={`px-2.5 py-1.5 text-xs font-mono rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {spd}x
                    </button>
                  );
                })}
              </div>

              {/* Play / Pause */}
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Jeda Pulsa</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Putar Pulsa</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Jump Tabs for Mobile & Direct Component Access */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
            {ORDERED_WALKTHROUGH_IDS.map((id) => {
              const item = FTTH_ELEMENTS[id];
              const active = selectedId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedId(id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-sky-600 dark:border-sky-400 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span className="font-mono">{item.code}</span>
                </button>
              );
            })}
          </div>

          {/* Two-Zone Sandbox Split: 65% Stage + 35% Technical Inspector */}
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 flex flex-col">
              <TopologyCanvas
                selectedId={selectedId}
                onSelect={setSelectedId}
                standard={standard}
                wavelengthFilter={wavelengthFilter}
                splitRatio={splitRatio}
                distanceKm={distanceKm}
                isPlaying={isPlaying}
                speedMultiplier={speedMultiplier}
                isDark={isDark}
              />
            </div>

            <div className="lg:col-span-4 flex flex-col">
              <TechnicalInspector
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
          </div>
        </section>

        {/* Segmen Infrastruktur Section */}
        <section
          id="segmen"
          className="border-t border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-[#0D1424]"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
                02. Empat Segmen Infrastruktur Optik
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Jaringan Optical Distribution Network (ODN) dibagi ke dalam empat segmen fisik untuk memisahkan manajemen kabel berkapasitas besar di sentral dari instalasi lentur di rumah pelanggan.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {SEGMENT_SUMMARIES.map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => handleSelectFromSegmentCard(seg.id)}
                  className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 hover:border-sky-500/70 dark:hover:border-sky-400/70 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                        Segmen {seg.step}
                      </span>
                      <span className="font-mono tabular-nums">{seg.route}</span>
                    </div>
                    <h3 className="mt-2.5 text-base font-semibold text-slate-900 dark:text-white">
                      {seg.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {seg.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 truncate pr-2">
                      {seg.fiberType}
                    </span>
                    <span className="font-mono font-medium text-slate-800 dark:text-slate-200 tabular-nums shrink-0">
                      {seg.typicalLoss}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Wavelength Division Multiplexing (Alur Cahaya) Section */}
        <section
          id="alur-cahaya"
          className="border-t border-slate-200 dark:border-slate-800/80"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
                  03. Multiplexing Panjang Gelombang (WDM) & TDMA
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Berbeda dengan kabel tembaga yang membutuhkan pasangan kabel terpisah untuk kirim dan terima, teknologi FTTH menyalurkan data dua arah secara simultan di dalam satu inti kaca tunggal berdiameter 9 mikrometer melalui teknik Wavelength Division Multiplexing (WDM).
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Pada arah balik (upstream), karena seluruh rumah berbagi satu serat Feeder menuju OLT, setiap ONT mematuhi jadwal Time Division Multiple Access (TDMA) agar pulsa cahaya tidak saling bertabrakan saat bergabung di splitter pasif.
                </p>
              </div>

              <div className="lg:col-span-7 divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
                {WAVELENGTH_CHANNELS.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="max-w-lg">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className={`font-semibold ${ch.colorClass}`}>
                          {ch.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ch.direction}</span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ch.description}
                      </p>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {standard === 'gpon' ? 'GPON' : 'XGS-PON'}
                      </div>
                      <div
                        className={`mt-0.5 text-xl font-display font-semibold font-mono tabular-nums ${ch.colorClass}`}
                      >
                        {standard === 'gpon' ? ch.gponNm : ch.xgsponNm}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Optical Link Budget & Standard Comparison Section */}
        <section
          id="link-budget"
          className="border-t border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-[#0D1424]"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
                04. Analisis Anggaran Daya Optik (Link Budget)
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                Perencanaan FTTH wajib memastikan daya cahaya di sisi penerima ONT tetap berada di atas ambang sensitivitas minimum agar koneksi bebas packet loss.
              </p>
            </div>

            <LinkBudgetCalculator
              standard={standard}
              splitRatio={splitRatio}
              distanceKm={distanceKm}
              onDistanceChange={setDistanceKm}
              onSplitRatioChange={setSplitRatio}
              isDark={isDark}
            />

            {/* Clean Standards Comparison Table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Perbandingan Standar Optik PON (GPON vs XGS-PON)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                      <th className="py-3 px-6 font-medium">Parameter Teknis</th>
                      <th className="py-3 px-6 font-medium">GPON (ITU-T G.984)</th>
                      <th className="py-3 px-6 font-medium">XGS-PON (ITU-T G.9807.1)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-300">
                    <tr>
                      <td className="py-3 px-6 font-medium text-slate-900 dark:text-slate-100">
                        Laju Data Downstream
                      </td>
                      <td className="py-3 px-6 font-mono tabular-nums">2,488 Gbps</td>
                      <td className="py-3 px-6 font-mono tabular-nums">9,953 Gbps</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-6 font-medium text-slate-900 dark:text-slate-100">
                        Laju Data Upstream
                      </td>
                      <td className="py-3 px-6 font-mono tabular-nums">1,244 Gbps</td>
                      <td className="py-3 px-6 font-mono tabular-nums">9,953 Gbps (Simetris)</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-6 font-medium text-slate-900 dark:text-slate-100">
                        Panjang Gelombang (Down / Up)
                      </td>
                      <td className="py-3 px-6 font-mono tabular-nums">1490 nm / 1310 nm</td>
                      <td className="py-3 px-6 font-mono tabular-nums">1577 nm / 1270 nm</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-6 font-medium text-slate-900 dark:text-slate-100">
                        Rasio Splitter Pasif Tipikal
                      </td>
                      <td className="py-3 px-6 font-mono tabular-nums">1:32 hingga 1:64</td>
                      <td className="py-3 px-6 font-mono tabular-nums">1:64 hingga 1:128</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-6 font-medium text-slate-900 dark:text-slate-100">
                        Koeksistensi Jaringan ODN
                      </td>
                      <td className="py-3 px-6">Menggunakan ODN Pasif G.652D/G.657</td>
                      <td className="py-3 px-6">Dapat berjalan berdampingan via WDM1r</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display font-semibold text-slate-800 dark:text-slate-200">
              OptikArs
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-700 dark:text-slate-300 font-medium">
              Tugas Koka TKJ — Rino Alpazri Hidayat (Kelas TKJ 3 · No. Absen 28)
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Referensi FTTH: ITU-T G.984 · G.9807.1 · G.652D & G.657A2
            </span>
          </div>

          <a
            href="#beranda"
            className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>Kembali ke Atas</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </a>
        </div>
      </footer>
    </div>
  );
}
