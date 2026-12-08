export type PonStandard = 'gpon' | 'xgspon';
export type WavelengthFilter = 'all' | 'downstream' | 'upstream' | 'video';
export type SplitRatioOption = '1:16' | '1:32' | '1:64';

export type NodeId =
  | 'olt'
  | 'odf'
  | 'odc'
  | 'odp-a'
  | 'odp-b'
  | 'otp'
  | 'ont-1'
  | 'ont-2'
  | 'ont-3';

export type SegmentId =
  | 'seg-patch'
  | 'seg-feeder'
  | 'seg-dist'
  | 'seg-drop';

export type SelectionId = NodeId | SegmentId;

export interface TechnicalSpecRow {
  label: string;
  value: string;
}

export interface FtthElementDetail {
  id: SelectionId;
  kind: 'node' | 'segment';
  order: number;
  code: string;
  name: string;
  fullName: string;
  zone: string;
  summary: string;
  opticalRole: string;
  attenuationNote: string;
  specs: TechnicalSpecRow[];
  highlights: string[];
}

export interface PonStandardConfig {
  id: PonStandard;
  name: string;
  ituStandard: string;
  downstreamRate: string;
  upstreamRate: string;
  downstreamWavelengthNm: number;
  upstreamWavelengthNm: number;
  videoOverlayNm: number;
  txPowerDbm: number;
  rxSensitivityDbm: number;
  maxBudgetDb: number;
  maxReachKm: number;
}

export const PON_STANDARDS: Record<PonStandard, PonStandardConfig> = {
  gpon: {
    id: 'gpon',
    name: 'GPON (Gigabit PON)',
    ituStandard: 'ITU-T G.984 (Class B+)',
    downstreamRate: '2,488 Gbps',
    upstreamRate: '1,244 Gbps',
    downstreamWavelengthNm: 1490,
    upstreamWavelengthNm: 1310,
    videoOverlayNm: 1550,
    txPowerDbm: 3.0,
    rxSensitivityDbm: -28.0,
    maxBudgetDb: 28.0,
    maxReachKm: 20,
  },
  xgspon: {
    id: 'xgspon',
    name: 'XGS-PON (10G Simetris)',
    ituStandard: 'ITU-T G.9807.1 (N1)',
    downstreamRate: '9,953 Gbps',
    upstreamRate: '9,953 Gbps',
    downstreamWavelengthNm: 1577,
    upstreamWavelengthNm: 1270,
    videoOverlayNm: 1550,
    txPowerDbm: 4.0,
    rxSensitivityDbm: -28.0,
    maxBudgetDb: 29.0,
    maxReachKm: 20,
  },
};

export interface SplitConfig {
  label: SplitRatioOption;
  odcRatio: string;
  odpRatio: string;
  odcLossDb: number;
  odpLossDb: number;
  totalSplitterLossDb: number;
}

export const SPLIT_CONFIGS: Record<SplitRatioOption, SplitConfig> = {
  '1:16': {
    label: '1:16',
    odcRatio: '1:4',
    odpRatio: '1:4',
    odcLossDb: 7.2,
    odpLossDb: 7.2,
    totalSplitterLossDb: 14.4,
  },
  '1:32': {
    label: '1:32',
    odcRatio: '1:4',
    odpRatio: '1:8',
    odcLossDb: 7.2,
    odpLossDb: 10.5,
    totalSplitterLossDb: 17.7,
  },
  '1:64': {
    label: '1:64',
    odcRatio: '1:8',
    odpRatio: '1:8',
    odcLossDb: 10.5,
    odpLossDb: 10.5,
    totalSplitterLossDb: 21.0,
  },
};

export const FTTH_ELEMENTS: Record<SelectionId, FtthElementDetail> = {
  olt: {
    id: 'olt',
    kind: 'node',
    order: 1,
    code: 'OLT',
    name: 'Optical Line Terminal',
    fullName: 'Optical Line Terminal (Perangkat Aktif Sentral)',
    zone: 'Central Office · Sentral',
    summary:
      'Otak aktif jaringan FTTH di sisi penyedia layanan yang menjembatani jaringan inti Metro Ethernet dengan infrastruktur optik pasif menuju pelanggan.',
    opticalRole:
      'Melakukan konversi sinyal elektrik menjadi sinyal cahaya laser (E/O) untuk arah downstream broadcast, sekaligus mengatur alokasi slot waktu TDMA agar sinyal upstream dari puluhan ONT tidak bertabrakan.',
    attenuationNote: 'Daya pancar optik tipikal +1,5 dBm hingga +5,0 dBm (Class B+)',
    specs: [
      { label: 'Lokasi', value: 'Central Office / Ruang Sentral' },
      { label: 'Sifat Perangkat', value: 'Aktif (Memerlukan Catu Daya)' },
      { label: 'Modul Optik', value: 'SFP+ / XFP GPON atau XGS-PON' },
      { label: 'Multiplexing', value: 'WDM (Downstream & Upstream)' },
    ],
    highlights: [
      'Menentukan alokasi bandwidth dinamis (DBA) tiap pelanggan secara real-time.',
      'Mengenkripsi lalu lintas downstream dengan AES-128 agar hanya dibaca ONT tujuan.',
      'Mendukung integrasi layanan Triple Play: Internet, VoIP, dan IPTV/RF Video.',
    ],
  },
  'seg-patch': {
    id: 'seg-patch',
    kind: 'segment',
    order: 2,
    code: 'PATCH',
    name: 'Patch Cord Sentral',
    fullName: 'Jumper Optik Indoor Sentral (OLT ke ODF)',
    zone: 'Segmen A · Central Office',
    summary:
      'Kabel serat optik fleksibel single-core berjaket kuning (single-mode) yang menghubungkan port SFP OLT menuju rak terminasi ODF di ruang sentral.',
    opticalRole:
      'Menyalurkan berkas cahaya koheren jarak pendek dengan rugi-rugi pantulan balik (return loss) sangat rendah berkat konektor sudut miring 8 derajat (APC).',
    attenuationNote: 'Redaman sisipan konektor SC/APC-LC/APC sekitar 0,25 dB – 0,35 dB',
    specs: [
      { label: 'Tipe Serat', value: 'ITU-T G.652D / G.657A1 Single-Mode' },
      { label: 'Konektor', value: 'LC/UPC ke SC/APC (Hijau)' },
      { label: 'Panjang Tipikal', value: '2 – 15 meter (Indoor)' },
      { label: 'Return Loss', value: '>= 60 dB (APC)' },
    ],
    highlights: [
      'Permukaan ferrule hijau (APC) dipotong miring 8° untuk menekan pantulan cahaya ke laser OLT.',
      'Memudahkan konfigurasi ulang port PON saat pemeliharaan atau migrasi kapasitas.',
    ],
  },
  odf: {
    id: 'odf',
    kind: 'node',
    order: 3,
    code: 'ODF',
    name: 'Optical Distribution Frame',
    fullName: 'Optical Distribution Frame (Rak Terminasi Pasif)',
    zone: 'Central Office · Sentral',
    summary:
      'Panel manajemen pasif di ruang sentral tempat terminasi ujung kabel Feeder berkapasitas besar melalui proses penyambungan fusi (fusion splicing) ke pigtail.',
    opticalRole:
      'Menjadi antarmuka fisik antara perangkat aktif OLT dan jaringan kabel luar (Outside Plant), sekaligus titik ukur utama pengujian redaman dan jarak putus kabel via OTDR.',
    attenuationNote: 'Redaman sambungan fusi 0,05 – 0,10 dB + adapter SC/APC 0,30 dB',
    specs: [
      { label: 'Lokasi', value: 'Rak 19 inci di Central Office' },
      { label: 'Sifat Perangkat', value: 'Pasif (Tanpa Catu Daya)' },
      { label: 'Kapasitas Port', value: '24, 48, 96 hingga 288 Core' },
      { label: 'Fungsi Uji', value: 'Titik Injeksi OTDR & Power Meter' },
    ],
    highlights: [
      'Melindungi sambungan core serat optik dari tekukan berlebih (minimum bend radius 30 mm).',
      'Memisahkan manajemen kabel outdoor berpelindung baja dengan patch cord indoor.',
    ],
  },
  'seg-feeder': {
    id: 'seg-feeder',
    kind: 'segment',
    order: 4,
    code: 'FEEDER',
    name: 'Kabel Feeder',
    fullName: 'Segmen Kabel Feeder (ODF ke ODC)',
    zone: 'Segmen B · Jaringan Utama OSP',
    summary:
      'Tulang punggung kabel optik berkapasitas tinggi yang membentang dari sentral ODF menyusuri jalur pipa bawah tanah (duct) atau tiang menuju kabinet distribusi ODC.',
    opticalRole:
      'Membawa seluruh gabungan panjang gelombang optik dari satu port PON OLT menempuh jarak kilometer dengan redaman serendah mungkin sebelum sinyal cahaya dipecah.',
    attenuationNote: 'Redaman serat 0,22 dB/km (1490/1550 nm) dan 0,35 dB/km (1310 nm)',
    specs: [
      { label: 'Standar Serat', value: 'Single-Mode ITU-T G.652D' },
      { label: 'Kapasitas Core', value: '48, 96, 144 hingga 288 Core' },
      { label: 'Konstruksi', value: 'Loose Tube Armored / HDPE Duct' },
      { label: 'Jarak Tipikal', value: '1 km – 12 km' },
    ],
    highlights: [
      'Menggunakan struktur loose tube berisi gel pelindung kelembapan untuk keandalan luar ruang.',
      'Rasio redaman sangat rendah karena belum melewati splitter pasif di segmen ini.',
    ],
  },
  odc: {
    id: 'odc',
    kind: 'node',
    order: 5,
    code: 'ODC',
    name: 'Optical Distribution Cabinet',
    fullName: 'Optical Distribution Cabinet (Lemari Distribusi Area)',
    zone: 'Outside Plant · Pinggir Jalan / Klaster',
    summary:
      'Kabinet kokoh tahan cuaca di tepi jalan atau gerbang kawasan yang berfungsi sebagai titik distribusi tingkat pertama dari kabel Feeder ke kabel Distribusi.',
    opticalRole:
      'Menampung Passive Optical Splitter PLC tingkat pertama (umumnya 1:4 atau 1:8) yang membagi daya cahaya dari satu serat Feeder ke beberapa jalur kabel Distribusi secara pasif tanpa listrik.',
    attenuationNote: 'Splitter PLC 1:4 meredam ~7,2 dB · Splitter 1:8 meredam ~10,5 dB',
    specs: [
      { label: 'Lokasi', value: 'Trotoar / Gerbang Klaster (Outdoor IP65)' },
      { label: 'Sifat Perangkat', value: 'Pasif (Splitter PLC Tingkat 1)' },
      { label: 'Rasio Split Umum', value: '1:2, 1:4, atau 1:8' },
      { label: 'Proteksi', value: 'Anti-korosi, Segel Tahan Air & Debu' },
    ],
    highlights: [
      'Memungkinkan desain topologi Point-to-Multipoint (P2MP) yang hemat pemakaian core Feeder.',
      'Menyederhanakan ekspansi kapasitas kawasan tanpa harus menarik kabel ulang dari sentral.',
    ],
  },
  'seg-dist': {
    id: 'seg-dist',
    kind: 'segment',
    order: 6,
    code: 'DISTRIBUSI',
    name: 'Kabel Distribusi',
    fullName: 'Segmen Kabel Distribusi (ODC ke ODP)',
    zone: 'Segmen C · Jaringan Sekunder Jalan',
    summary:
      'Kabel serat optik berkapasitas menengah yang menyalurkan sinyal cahaya hasil pemecahan dari ODC menyusuri jalan perumahan atau gedung hingga titik ODP.',
    opticalRole:
      'Membawa berkas cahaya yang telah mengalami pemecahan daya pertama menuju klaster-klaster rumah yang lebih kecil dengan rute udara (aerial) atau tanam langsung.',
    attenuationNote: 'Redaman serat 0,25 dB/km (1490 nm) · Jarak cabang 200 m – 2 km',
    specs: [
      { label: 'Standar Serat', value: 'ITU-T G.652D / G.657A1' },
      { label: 'Kapasitas Core', value: '12, 24, hingga 48 Core' },
      { label: 'Metode Gelar', value: 'Aerial Figure-8 / Sub-duct' },
      { label: 'Jarak Tipikal', value: '200 m – 2.500 m' },
    ],
    highlights: [
      'Sering menggunakan teknologi Figure-8 (berkawat penyangga baja terintegrasi) untuk bentangan antar-tiang.',
      'Setiap cabang melayani satu blok atau baris jalan perumahan tertentu.',
    ],
  },
  'odp-a': {
    id: 'odp-a',
    kind: 'node',
    order: 7,
    code: 'ODP',
    name: 'Optical Distribution Point',
    fullName: 'Optical Distribution Point (Kotak Terminasi Tiang/Pedestal)',
    zone: 'Outside Plant · Dekat Hunian',
    summary:
      'Kotak distribusi pasif berukuran ringkas di tiang utilitas, pedestal taman, atau manhole yang menjadi titik akses terakhir sebelum kabel masuk ke rumah pelanggan.',
    opticalRole:
      'Berisi Splitter PLC tingkat kedua (umumnya 1:8 atau 1:16) yang membagi sinyal optik dari kabel Distribusi ke maksimal 8 atau 16 port konektor kabel Drop pelanggan.',
    attenuationNote: 'Splitter PLC 1:8 meredam ~10,5 dB · Total split kumulatif 1:32 hingga 1:64',
    specs: [
      { label: 'Lokasi', value: 'Tiang Utilitas / Pedestal / Closure' },
      { label: 'Sifat Perangkat', value: 'Pasif (Splitter PLC Tingkat 2)' },
      { label: 'Kapasitas Port Drop', value: '8 atau 16 Port SC/APC' },
      { label: 'Radius Layanan', value: 'Maksimal 150 – 250 m ke rumah' },
    ],
    highlights: [
      'Mempercepat proses aktivasi pelanggan baru (plug-and-play dengan konektor SC/APC pre-terminated).',
      'Mengisolasi gangguan rumah tunggal agar tidak memengaruhi rumah lain dalam satu jalur distribusi.',
    ],
  },
  'odp-b': {
    id: 'odp-b',
    kind: 'node',
    order: 7,
    code: 'ODP-2',
    name: 'ODP Blok Sekunder',
    fullName: 'Optical Distribution Point Cabang Kedua',
    zone: 'Outside Plant · Dekat Hunian',
    summary:
      'Node ODP paralel yang menerima percabangan serat berbeda dari kabinet ODC yang sama untuk melayani blok perumahan atau sisi jalan yang berseberangan.',
    opticalRole:
      'Menunjukkan bagaimana satu ODC melayani banyak titik ODP secara paralel guna meratakan anggaran daya optik (link budget) di seluruh area cakupan.',
    attenuationNote: 'Splitter PLC 1:8 meredam ~10,5 dB per cabang ODP',
    specs: [
      { label: 'Lokasi', value: 'Blok Sekunder / Jalan Cabang' },
      { label: 'Sifat Perangkat', value: 'Pasif (Splitter PLC Tingkat 2)' },
      { label: 'Kapasitas Port Drop', value: '8 atau 16 Pelanggan' },
      { label: 'Isolasi Port', value: '>= 55 dB antar-port splitter' },
    ],
    highlights: [
      'Mendistribusikan beban redaman secara seimbang antar-blok kawasan.',
      'Mendukung penomoran port sistematis untuk pemetaan topologi jaringan.',
    ],
  },
  'seg-drop': {
    id: 'seg-drop',
    kind: 'segment',
    order: 8,
    code: 'DROP',
    name: 'Kabel Drop & Indoor',
    fullName: 'Segmen Kabel Drop Pelanggan (ODP ke OTP & ONT)',
    zone: 'Segmen D · Akses Terakhir Hunian',
    summary:
      'Kabel serat optik tipis berkapasitas 1–2 core dengan penguat FRP/kawat baja yang menghubungkan ODP di tiang langsung ke dinding rumah (OTP) dan modem optik (ONT).',
    opticalRole:
      'Dirancang menggunakan serat bend-insensitive (G.657.A2) agar cahaya tetap terpandu di dalam inti kaca meski melewati sudut dinding tajam di dalam rumah tanpa kebocoran daya.',
    attenuationNote: 'Redaman kabel pendek ~0,05 – 0,15 dB + rugi konektor OTP ~0,35 dB',
    specs: [
      { label: 'Standar Serat', value: 'ITU-T G.657.A1 / G.657.A2' },
      { label: 'Radius Tekuk Min.', value: '7,5 mm – 10 mm (Tahan Tekukan)' },
      { label: 'Kapasitas Core', value: '1 Core atau 2 Core (Drop Flat)' },
      { label: 'Panjang Tipikal', value: '30 m – 250 m' },
    ],
    highlights: [
      'Jaket kabel luar menggunakan bahan LSZH tahan sinar UV dan cuaca ekstrem.',
      'Serat G.657.A2 menjaga stabilitas sinyal panjang gelombang 1550/1577 nm saat ditekuk di sudut ruangan.',
    ],
  },
  otp: {
    id: 'otp',
    kind: 'node',
    order: 9,
    code: 'OTP',
    name: 'Optical Termination Premise',
    fullName: 'Optical Termination Premise / Roset Optik Rumah',
    zone: 'Batas Hunian · Dinding Luar / Dalam',
    summary:
      'Kotak terminasi kecil di dinding rumah yang menjadi titik transisi aman antara kabel Drop luar ruang yang kaku dengan kabel patch cord dalam ruang yang lentur.',
    opticalRole:
      'Melindungi sambungan atau adapter SC/APC di sisi rumah agar tarikan mekanis dari luar tiang tidak merusak port optik pada perangkat ONT di dalam ruangan.',
    attenuationNote: 'Redaman adapter SC/APC sekitar 0,30 dB – 0,40 dB',
    specs: [
      { label: 'Lokasi', value: 'Dinding Teras atau Ruang Tamu' },
      { label: 'Sifat Perangkat', value: 'Pasif (Roset Optik)' },
      { label: 'Konektor', value: 'SC/APC Single Adapter' },
      { label: 'Fungsi Mekanis', value: 'Penahan Tarikan & Penyimpanan Cadangan Serat' },
    ],
    highlights: [
      'Menjadi batas demarkasi fisik antara aset jaringan luar operator dan instalasi dalam rumah.',
      'Menghindari penggantian kabel drop panjang apabila kabel patch cord indoor tergigit atau tertekuk.',
    ],
  },
  'ont-1': {
    id: 'ont-1',
    kind: 'node',
    order: 10,
    code: 'ONT-1',
    name: 'ONT / ONU Pelanggan',
    fullName: 'Optical Network Terminal (Rumah A — Slot TDMA 1)',
    zone: 'Customer Premises · Dalam Rumah',
    summary:
      'Perangkat aktif di rumah pelanggan yang menerima pulsa cahaya dari jaringan fiber dan mengubahnya menjadi koneksi Gigabit Ethernet, Wi-Fi, dan telepon.',
    opticalRole:
      'Fotodioda APD/PIN menyaring dan membaca sinyal downstream yang ditujukan ke ID miliknya, sementara laser upstream hanya menyala pada jendela waktu (time-slot) TDMA yang diizinkan OLT.',
    attenuationNote: 'Sensitivitas penerima (Rx) efektif antara -8 dBm s/d -28 dBm',
    specs: [
      { label: 'Lokasi', value: 'Dalam Rumah Pelanggan (CPE)' },
      { label: 'Sifat Perangkat', value: 'Aktif (Adaptor DC 12V)' },
      { label: 'Antarmuka', value: '4x GbE RJ45 · Wi-Fi 6 · FXS RJ11' },
      { label: 'Protokol Upstream', value: 'TDMA Burst-Mode Laser' },
    ],
    highlights: [
      'Mengabaikan paket data downstream milik tetangga yang ikut terbawa melalui splitter pasif.',
      'Menyediakan indikator level daya optik terima (Rx Optical Power) untuk diagnosa kualitas jaringan.',
    ],
  },
  'ont-2': {
    id: 'ont-2',
    kind: 'node',
    order: 10,
    code: 'ONT-2',
    name: 'ONT / ONU Pelanggan 2',
    fullName: 'Optical Network Terminal (Rumah B — Slot TDMA 2)',
    zone: 'Customer Premises · Dalam Rumah',
    summary:
      'Unit ONT pelanggan kedua pada ODP yang sama. Menerima siaran cahaya optik identik dari splitter pasif namun merespons di slot waktu upstream yang berbeda.',
    opticalRole:
      'Membuktikan mekanisme Time Division Multiple Access (TDMA): OLT mengatur jeda mikrodetik antar-ONT sehingga pulsa cahaya 1310/1270 nm bergantian masuk ke splitter ODP tanpa interferensi.',
    attenuationNote: 'Jeda jarak kompensasi otomatis oleh fitur Ranging & Equalization OLT',
    specs: [
      { label: 'Lokasi', value: 'Hunian Tetangga B (CPE)' },
      { label: 'Sifat Perangkat', value: 'Aktif (CPE)' },
      { label: 'Sinkronisasi', value: 'Equivalence Equalization Delay' },
      { label: 'Keamanan', value: 'Kunci Enkripsi Unik per ONU-ID' },
    ],
    highlights: [
      'Meskipun satu kabel serat bersama dipakai ramai-ramai, enkripsi AES mencegah penyadapan antar-ONT.',
      'Fitur ranging otomatis mengompensasi perbedaan panjang kabel drop tiap rumah.',
    ],
  },
  'ont-3': {
    id: 'ont-3',
    kind: 'node',
    order: 10,
    code: 'ONT-3',
    name: 'ONT / ONU Pelanggan 3',
    fullName: 'Optical Network Terminal (Blok B — Slot TDMA 3)',
    zone: 'Customer Premises · Dalam Rumah',
    summary:
      'Unit ONT yang terhubung melalui jalur ODP kedua, menunjukkan skalabilitas arsitektur P2MP hingga puluhan pelanggan aktif dari satu port optik OLT.',
    opticalRole:
      'Setiap pulsa cahaya upstream dari ONT-3 menempuh jalur Drop -> ODP-2 -> Distribusi -> ODC -> Feeder -> ODF hingga kembali ke penerima burst-mode di OLT.',
    attenuationNote: 'Rentang operasi Rx aman pada -16 dBm hingga -25 dBm',
    specs: [
      { label: 'Lokasi', value: 'Hunian Blok B (CPE)' },
      { label: 'Sifat Perangkat', value: 'Aktif (CPE)' },
      { label: 'Latensi Akses PON', value: '< 1,5 ms – 2,0 ms' },
      { label: 'Layanan Aktif', value: 'Data Gigabit, IPTV, VoIP' },
    ],
    highlights: [
      'Menjaga kualitas layanan (QoS) lewat antrean T-CONT terpisah untuk suara, video, dan data.',
      'Tetap hemat energi karena seluruh komponen luar ruang di antara OLT dan ONT bersifat pasif.',
    ],
  },
};

export const ORDERED_WALKTHROUGH_IDS: SelectionId[] = [
  'olt',
  'seg-patch',
  'odf',
  'seg-feeder',
  'odc',
  'seg-dist',
  'odp-a',
  'seg-drop',
  'otp',
  'ont-1',
];

export interface WavelengthChannelInfo {
  id: 'downstream' | 'upstream' | 'video';
  label: string;
  direction: string;
  gponNm: string;
  xgsponNm: string;
  colorClass: string;
  description: string;
}

export const WAVELENGTH_CHANNELS: WavelengthChannelInfo[] = [
  {
    id: 'downstream',
    label: 'Data Downstream',
    direction: 'OLT → ONT (Broadcast + Enkripsi AES)',
    gponNm: '1490 nm',
    xgsponNm: '1577 nm',
    colorClass: 'text-sky-600 dark:text-sky-400',
    description:
      'Membawa seluruh paket data internet dan IPTV dari sentral menuju semua ONT melalui pemecahan splitter pasif.',
  },
  {
    id: 'upstream',
    label: 'Data Upstream',
    direction: 'ONT → OLT (Burst TDMA Terjadwal)',
    gponNm: '1310 nm',
    xgsponNm: '1270 nm',
    colorClass: 'text-emerald-600 dark:text-emerald-400',
    description:
      'Setiap ONT memancarkan laser secara bergiliran sesuai jendela waktu dari OLT agar tidak saling bertabrakan di splitter.',
  },
  {
    id: 'video',
    label: 'RF Video / Overlay',
    direction: 'OLT → ONT (WDM Terpisah)',
    gponNm: '1550 nm',
    xgsponNm: '1550 nm',
    colorClass: 'text-amber-600 dark:text-amber-400',
    description:
      'Panjang gelombang opsional khusus siaran televisi RF/CATV berkapasitas tinggi tanpa membebani bandwidth data.',
  },
];

export interface SegmentSummaryItem {
  id: SegmentId;
  step: string;
  title: string;
  route: string;
  fiberType: string;
  typicalLoss: string;
  description: string;
}

export const SEGMENT_SUMMARIES: SegmentSummaryItem[] = [
  {
    id: 'seg-patch',
    step: '01',
    title: 'Sentral & Patch Cord (CO)',
    route: 'OLT → ODF',
    fiberType: 'G.652D / G.657A1 · SC/APC',
    typicalLoss: '~0,4 dB',
    description:
      'Menghubungkan modul SFP+ aktif pada OLT ke rak terminasi ODF dengan konektor hijau miring 8° guna meredam pantulan balik.',
  },
  {
    id: 'seg-feeder',
    step: '02',
    title: 'Segmen Kabel Feeder',
    route: 'ODF → ODC',
    fiberType: 'G.652D · 48–288 Core',
    typicalLoss: '0,22 dB/km (1490 nm)',
    description:
      'Jalur kabel berkapasitas besar tahan tekan yang menyalurkan sinyal optik jarak jauh dari sentral ke kabinet distribusi area.',
  },
  {
    id: 'seg-dist',
    step: '03',
    title: 'Segmen Kabel Distribusi',
    route: 'ODC → ODP',
    fiberType: 'G.652D · 12–48 Core',
    typicalLoss: '0,25 dB/km + Split 1',
    description:
      'Membawa sinyal cahaya hasil pemecahan splitter pertama di ODC menyusuri jalan lingkungan menuju tiang atau pedestal ODP.',
  },
  {
    id: 'seg-drop',
    step: '04',
    title: 'Segmen Kabel Drop & CPE',
    route: 'ODP → OTP → ONT',
    fiberType: 'G.657A2 Bend-Insensitive',
    typicalLoss: '~0,5 dB + Split 2',
    description:
      'Kabel ramping tahan tekukan tajam yang masuk langsung ke roset rumah (OTP) dan modem ONT pelanggan.',
  },
];
