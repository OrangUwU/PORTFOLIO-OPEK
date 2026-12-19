export type Locale = 'en' | 'id';

export interface BilingualText {
  en: string;
  id: string;
}

export interface ArchitectureNode {
  label: string;
  sub: string;
}

export interface EvidenceSlot {
  id: string;
  code: string;
  category: BilingualText;
  title: BilingualText;
  caption: BilingualText;
  imagePath: string;
}

export interface ArtifactProject {
  id: string;
  code: string;
  title: string;
  shortTitle: string;
  category: string;
  year: string;
  accent: string;
  alcoveMoodLabel: string;
  role: BilingualText;
  tagline: BilingualText;
  problem: BilingualText;
  description: BilingualText;
  highlights: BilingualText[];
  challenge: BilingualText;
  solution: BilingualText;
  stack: string[];
  metrics: { label: string; value: string }[];
  architectureNodes: ArchitectureNode[];
  evidenceSlots: EvidenceSlot[];
  liveUrl: string;
  liveLabel: BilingualText;
  repoUrl: string;
}

export const OPERATOR_PROFILE = {
  fullName: 'Achmad Taufiqur Rachman',
  moniker: 'Taufiq // Opek',
  birthDate: {
    en: 'July 16, 2009 (17 y/o)',
    id: '16 Juli 2009 (17 tahun)',
  },
  location: 'Banyuwangi, East Java, Indonesia',
  coordinates: '-8.2162°, 114.3725°',
  profileImage: '/images/profile.jpg',
  role: {
    en: 'Full-Stack Mobile/Web Engineer & Geospatial Researcher',
    id: 'Full-Stack Mobile/Web Engineer & Peneliti Geospasial',
  },
  availability: {
    en: 'AVAILABLE FOR COLLABORATION',
    id: 'TERSEDIA UNTUK KOLABORASI',
  },
  bio: {
    en: '17-year-old software engineer, spatial web builder, and student researcher from Banyuwangi, Indonesia — engineering inclusive geotourism systems, dynamic IoT waste routing, and high-craft 60–120 FPS WebGL experiences.',
    id: 'Insinyur perangkat lunak berusia 17 tahun, kreator web spasial, dan peneliti pelajar dari Banyuwangi — merancang sistem geowisata inklusif, perutean sampah IoT dinamis, serta pengalaman WebGL 60–120 FPS.',
  },
  channels: {
    github: 'https://github.com/OrangUwU',
    githubHandle: '@OrangUwU',
    instagram: 'https://instagram.com/okayopek',
    instagramHandle: '@okayopek',
    portfolio: 'https://portfolioopek.vercel.app',
    portfolioHost: 'portfolioopek.vercel.app',
    smartWaste: 'https://waste.ijencare.my.id',
    smartWasteHost: 'waste.ijencare.my.id',
  },
};

export const EDUCATION_AND_LEADERSHIP = [
  {
    id: 'sman1giri',
    period: '2024 – PRESENT',
    institution: 'SMAN 1 Giri Banyuwangi',
    role: {
      en: 'Class XI-2 Saintek (Arca Nova) · Rank #1 Grade 10 (Semester 1 & 2) · Class Secretary 1',
      id: 'Kelas XI-2 Saintek (Arca Nova) · Peringkat #1 Kelas 10 (Semester 1 & 2) · Sekretaris Kelas 1',
    },
    detail: {
      en: 'Top-ranked STEM scholar combining academic excellence with applied geospatial research, systems architecture, and competitive English rhetoric.',
      id: 'Pelajar Saintek berprestasi yang memadukan keunggulan akademik dengan riset geospasial terapan, arsitektur sistem, dan kompetisi bahasa Inggris nasional.',
    },
  },
  {
    id: 'avelora',
    period: '2025 – 2026',
    institution: 'AVELORA GPGNSS XLI & Dies Natalis ke-53 SMAN 1 Giri Banyuwangi',
    role: {
      en: 'Guest Star Coordinator',
      id: 'Koordinator Guest Star',
    },
    detail: {
      en: 'Directed artist hospitality, technical rider & logistics coordination, sponsorship alignment, and formal MoU workflows for SMAN 1 Giri’s flagship festival.',
      id: 'Mengelola hospitality artis, koordinasi rider teknis & logistik panggung, kolaborasi sponsor, serta alur kerja MoU resmi untuk festival utama SMAN 1 Giri.',
    },
  },
];

export const RESEARCH_AND_HONORS = [
  {
    id: 'opsi-2026',
    year: '2026',
    badge: 'OPSI & SMA JATIM 2026',
    title: {
      en: 'Lead Researcher — OPSI & SMA Jatim Awards 2026',
      id: 'Peneliti Utama — OPSI & SMA Jatim Awards 2026',
    },
    detail: {
      en: '“Intervensi Digital Inklusif pada Ekosistem Geowisata Kawah Ijen” — inclusive geotourism mobility & digital ecosystem research.',
      id: '“Intervensi Digital Inklusif pada Ekosistem Geowisata Kawah Ijen” — riset mobilitas dan ekosistem digital geowisata inklusif.',
    },
  },
  {
    id: 'impact-2026',
    year: '2026',
    badge: 'IMPACT FIKKIA 2026',
    title: {
      en: 'Field Researcher — IMPACT FIKKIA 2026',
      id: 'Peneliti Lapangan — IMPACT FIKKIA 2026',
    },
    detail: {
      en: 'Kawah Ijen Multi-Stakeholder Communication Study — field interviews with rangers, sulfur miners, local guides, and highland stakeholders.',
      id: 'Studi Komunikasi Multi-Pihak Kawah Ijen — wawancara lapangan bersama pengelola, penambang belerang, pemandu lokal, dan pemangku kepentingan.',
    },
  },
  {
    id: 'iefc-2026',
    year: '2026',
    badge: 'IEFC 2026',
    title: {
      en: 'Systems Architect — IEFC 2026',
      id: 'Arsitek Sistem — IEFC 2026',
    },
    detail: {
      en: 'IoT & Dynamic Smart Waste Routing deployed at waste.ijencare.my.id with ultrasonic telemetry, DVRP optimization, and WhatsApp Cloud dispatch.',
      id: 'Perutean Sampah Cerdas IoT Dinamis di waste.ijencare.my.id dengan telemetri ultrasonik, optimasi DVRP, dan dispatch WhatsApp Cloud.',
    },
  },
  {
    id: 'english-olympiad-2025',
    year: '2025',
    badge: '90/100 · #6 NAT',
    title: {
      en: 'Winner (90/100, 6th Place) & Finalist (87/100) — English Olympiad 2025',
      id: 'Juara (Skor 90/100, Peringkat 6) & Finalis (Skor 87/100) — Olimpiade Bahasa Inggris 2025',
    },
    detail: {
      en: 'Represented SMAN 1 Giri Banyuwangi at national level across academic reading, analytical writing, and persuasive communication.',
      id: 'Mewakili SMAN 1 Giri Banyuwangi di tingkat nasional dalam literasi akademik, penulisan analitis, dan komunikasi persuasif.',
    },
  },
];

export const TECH_STACK_CATEGORIES = [
  {
    id: 'mobile-frontend',
    label: {
      en: 'Mobile & Frontend',
      id: 'Mobile & Frontend',
    },
    items: ['React Native (Expo)', 'TypeScript', 'Next.js', 'Tailwind CSS'],
  },
  {
    id: 'creative-3d',
    label: {
      en: 'Creative Web & 3D',
      id: 'Web Kreatif & 3D',
    },
    items: ['Three.js', 'React Three Fiber', 'GLSL Shaders', 'GSAP ScrollTrigger', 'Lenis'],
  },
  {
    id: 'backend-gis',
    label: {
      en: 'Backend, GIS & Infra',
      id: 'Backend, GIS & Infra',
    },
    items: [
      'Node.js',
      'Express.js',
      'Socket.io',
      'SQLite',
      'Mapbox GL',
      'WhatsApp Cloud API Webhooks',
      'Midtrans',
      'Linux VPS',
      'Vercel Edge',
    ],
  },
];

export const ARTIFACT_PROJECTS: ArtifactProject[] = [
  {
    id: 'ijen-care',
    code: '01 / IJEN-CARE',
    title: 'IJEN-CARE',
    shortTitle: 'IJEN-CARE',
    category: 'GEOTOURISM & MOBILITY ARCHITECTURE',
    year: '2026',
    accent: '#00DFC8',
    alcoveMoodLabel: 'ALCOVE 01 // CRATER TEAL',
    role: {
      en: 'Lead Full-Stack Mobile Architect & Researcher',
      id: 'Arsitek Utama Mobile Full-Stack & Peneliti',
    },
    tagline: {
      en: 'Inclusive Geotourism & Real-Time Ride-Hailing Ecosystem for the Kawah Ijen Corridor',
      id: 'Ekosistem Geowisata Inklusif & Ride-Hailing Real-Time untuk Koridor Kawah Ijen',
    },
    problem: {
      en: 'Visitors, local drivers, and certified mountain guides around Kawah Ijen faced fragmented booking, opaque pricing, and dead cellular zones along highland trailheads.',
      id: 'Wisatawan, pengemudi lokal, dan pemandu resmi di sekitar Kawah Ijen menghadapi pemesanan terfragmentasi, tarif kurang transparan, serta area tanpa sinyal di jalur pendakian.',
    },
    description: {
      en: 'End-to-end inclusive geotourism and localized ride-hailing platform built with React Native Expo, Mapbox GL spatial corridor routing, Socket.io bidirectional dispatch, Midtrans payment automation, and offline-resilient SQLite trip ledgers.',
      id: 'Platform geowisata inklusif dan ride-hailing lokal berbasis React Native Expo, navigasi koridor Mapbox GL, dispatch real-time Socket.io, pembayaran otomatis Midtrans, dan pencatatan perjalanan offline dengan SQLite.',
    },
    highlights: [
      {
        en: 'Real-time Mapbox GL corridor tracking & Paltuding trailhead dispatch',
        id: 'Pelacakan koridor Mapbox GL real-time & dispatch titik Paltuding',
      },
      {
        en: 'Socket.io driver/guide matching with live safety status heartbeats',
        id: 'Pencocokan pengemudi/pemandu berbasis Socket.io dengan sinyal keamanan langsung',
      },
      {
        en: 'Midtrans checkout webhooks paired with resilient local SQLite sync',
        id: 'Webhook pembayaran Midtrans dipadukan sinkronisasi SQLite tahan gangguan sinyal',
      },
    ],
    challenge: {
      en: 'Cellular coverage drops sharply above 1,800m ASL near Paltuding, breaking standard real-time ride-hailing WebSockets and causing lost booking state.',
      id: 'Jaringan seluler sering terputus di atas ketinggian 1.800 mdpl dekat Paltuding, memutus WebSocket standar dan berisiko menghilangkan status pemesanan.',
    },
    solution: {
      en: 'Implemented an offline-first SQLite write-ahead queue paired with exponential Socket.io reconnection & delta state reconciliation upon re-entering signal zones.',
      id: 'Menerapkan antrean tulis SQLite offline-first disertai rekoneksi Socket.io eksponensial dan rekonsiliasi delta otomatis begitu perangkat kembali mendapat sinyal.',
    },
    stack: ['React Native (Expo)', 'TypeScript', 'Mapbox GL', 'Socket.io', 'Midtrans', 'SQLite'],
    metrics: [
      { label: 'DISPATCH', value: 'REAL-TIME WS' },
      { label: 'PAYMENTS', value: 'MIDTRANS API' },
      { label: 'RESILIENCE', value: 'OFFLINE SQLITE' },
    ],
    architectureNodes: [
      { label: 'EXPO MOBILE', sub: 'REACT NATIVE' },
      { label: 'SOCKET.IO', sub: 'LIVE DISPATCH' },
      { label: 'MAPBOX GL', sub: 'IJEN ROUTING' },
      { label: 'SQLITE / PAY', sub: 'MIDTRANS SYNC' },
    ],
    evidenceSlots: [
      {
        id: 'ev-ijen-1',
        code: 'EV_01A',
        category: { en: 'FIELD INTERVIEW', id: 'WAWANCARA LAPANGAN' },
        title: { en: 'Paltuding Basecamp Stakeholder Mapping', id: 'Pemetaan Pemangku Kepentingan Paltuding' },
        caption: {
          en: 'Drop field photo at public/images/evidence/ijen-field.jpg',
          id: 'Simpan foto lapangan di public/images/evidence/ijen-field.jpg',
        },
        imagePath: '/images/evidence/ijen-field.jpg',
      },
      {
        id: 'ev-ijen-2',
        code: 'EV_01B',
        category: { en: 'MOBILE BUILD', id: 'PROTOTIPE MOBILE' },
        title: { en: 'Expo Mapbox Dispatch Interface', id: 'Antarmuka Dispatch Mapbox Expo' },
        caption: {
          en: 'Drop app capture at public/images/evidence/ijen-app.jpg',
          id: 'Simpan tangkapan layar di public/images/evidence/ijen-app.jpg',
        },
        imagePath: '/images/evidence/ijen-app.jpg',
      },
    ],
    liveUrl: 'https://github.com/OrangUwU',
    liveLabel: {
      en: 'VIEW REPOSITORY @ORANGUWU',
      id: 'LIHAT REPOSITORI @ORANGUWU',
    },
    repoUrl: 'https://github.com/OrangUwU',
  },
  {
    id: 'smart-node',
    code: '02 / SMART-NODE LOGISTICS',
    title: 'SMART-NODE LOGISTICS',
    shortTitle: 'SMART-NODE',
    category: 'IOT ULTRASONIC TELEMETRY & DVRP',
    year: '2026',
    accent: '#FF4D00',
    alcoveMoodLabel: 'ALCOVE 02 // SAFETY ORANGE',
    role: {
      en: 'Systems Architect — IEFC 2026',
      id: 'Arsitek Sistem — IEFC 2026',
    },
    tagline: {
      en: 'Autonomous Geopark Waste Telemetry, DVRP Optimization & WhatsApp Cloud Dispatch',
      id: 'Telemetri Sampah Geopark Otonom, Optimasi DVRP & Dispatch WhatsApp Cloud',
    },
    problem: {
      en: 'Fixed-schedule waste collection on steep volcanic corridors wastes fuel on empty bins while high-traffic tourist checkpoints overflow during peak sunrise surges.',
      id: 'Pengangkutan sampah terjadwal statis di jalur vulkanik curam memboroskan tenaga pada tong kosong sementara titik ramai wisatawan cepat meluap saat lonjakan sunrise.',
    },
    description: {
      en: 'Live smart-waste orchestration deployed on Linux VPS & waste.ijencare.my.id. Ultrasonic sensor bins stream fill telemetry through webhook ingestion into a Dynamic Vehicle Routing Problem (DVRP) solver rendered on Mapbox GL with zero-app WhatsApp Cloud API field dispatches.',
      id: 'Orkestrasi sampah cerdas aktif di Linux VPS & waste.ijencare.my.id. Sensor ultrasonik mengirim telemetri kapasitas menuju solver DVRP yang dipetakan di Mapbox GL dengan instruksi langsung via WhatsApp Cloud API.',
    },
    highlights: [
      {
        en: 'Real-time ultrasonic fill-level telemetry with threshold overflow alerts',
        id: 'Telemetri kapasitas ultrasonik real-time dengan peringatan ambang penuh',
      },
      {
        en: 'Dynamic Vehicle Routing Problem (DVRP) solver minimizing ridge climb effort',
        id: 'Solver DVRP dinamis untuk meminimalkan jarak dan elevasi pengangkutan',
      },
      {
        en: 'Instant WhatsApp Cloud API Webhook crew dispatch requiring zero crew app install',
        id: 'Dispatch kru otomatis via Webhook WhatsApp Cloud API tanpa instalasi aplikasi tambahan',
      },
    ],
    challenge: {
      en: 'Field collection crews prefer lightweight messaging over heavy dashboard logins, while route recalculations must respond immediately whenever bin telemetry crosses 80%.',
      id: 'Petugas lapangan lebih nyaman memakai pesan instan daripada login dashboard berat, sementara rute harus langsung dihitung ulang ketika sensor melewati 80%.',
    },
    solution: {
      en: 'Architected event-driven Express.js + WhatsApp Cloud API webhooks coupled to an asynchronous DVRP route recalculator pushing live Mapbox GL waypoint links directly into crew chats.',
      id: 'Merancang webhook Express.js + WhatsApp Cloud API berbasis event yang terhubung ke kalkulator rute DVRP asinkron untuk mengirim tautan rute Mapbox GL langsung ke chat petugas.',
    },
    stack: ['Node.js', 'Express.js', 'WhatsApp Cloud API Webhooks', 'DVRP Solver', 'Mapbox GL', 'Linux VPS'],
    metrics: [
      { label: 'LIVE NODE', value: 'IJENCARE.MY.ID' },
      { label: 'ALGORITHM', value: 'DVRP ROUTING' },
      { label: 'DISPATCH', value: 'WA WEBHOOK' },
    ],
    architectureNodes: [
      { label: 'ULTRASONIC', sub: 'IOT SENSOR' },
      { label: 'WA WEBHOOK', sub: 'CLOUD API' },
      { label: 'DVRP SOLVER', sub: 'ROUTE ENGINE' },
      { label: 'MAPBOX GL', sub: 'LIVE TELEMETRY' },
    ],
    evidenceSlots: [
      {
        id: 'ev-waste-1',
        code: 'EV_02A',
        category: { en: 'IOT PROTOTYPE', id: 'PROTOTIPE IOT' },
        title: { en: 'Ultrasonic Bin Node Telemetry Bench', id: 'Uji Coba Node Sensor Ultrasonik' },
        caption: {
          en: 'Drop hardware photo at public/images/evidence/smartnode-iot.jpg',
          id: 'Simpan foto perangkat di public/images/evidence/smartnode-iot.jpg',
        },
        imagePath: '/images/evidence/smartnode-iot.jpg',
      },
      {
        id: 'ev-waste-2',
        code: 'EV_02B',
        category: { en: 'LIVE DASHBOARD', id: 'DASHBOARD AKTIF' },
        title: { en: 'waste.ijencare.my.id DVRP Console', id: 'Konsol DVRP waste.ijencare.my.id' },
        caption: {
          en: 'Drop dashboard capture at public/images/evidence/smartnode-ui.jpg',
          id: 'Simpan tangkapan layar di public/images/evidence/smartnode-ui.jpg',
        },
        imagePath: '/images/evidence/smartnode-ui.jpg',
      },
    ],
    liveUrl: 'https://waste.ijencare.my.id',
    liveLabel: {
      en: 'OPEN WASTE.IJENCARE.MY.ID',
      id: 'BUKA WASTE.IJENCARE.MY.ID',
    },
    repoUrl: 'https://github.com/OrangUwU',
  },
  {
    id: 'portfolio-opek',
    code: '03 / PORTFOLIO-OPEK',
    title: 'PORTFOLIO-OPEK',
    shortTitle: 'PORTFOLIO',
    category: 'SPATIAL 3D EDITORIAL & WEBGL',
    year: '2026',
    accent: '#D4AF37',
    alcoveMoodLabel: 'ALCOVE 03 // CHAMPAGNE GOLD',
    role: {
      en: 'Creative Technologist & WebGL Architect',
      id: 'Creative Technologist & Arsitek WebGL',
    },
    tagline: {
      en: 'Director’s Cut 3D Spatial Architecture Blending Mouse-Reveal Shaders & Editorial Motion',
      id: 'Arsitektur Web Spasial 3D Memadukan Shader Mouse-Reveal & Gerak Editorial',
    },
    problem: {
      en: 'Heavy WebGL portfolios often sacrifice 60–120 FPS mobile smoothness, accessibility, and fast recruiter scanning for unoptimized visual effects.',
      id: 'Portofolio WebGL berat sering mengorbankan kelancaran 60–120 FPS di ponsel, aksesibilitas, serta kemudahan baca cepat bagi rekruter demi efek visual yang tidak teroptimasi.',
    },
    description: {
      en: 'Dual-mode spatial web architecture uniting a zero-re-render 5-chamber React Three Fiber world (Hubtown-style mouse-reveal CNC shader, Cartier 3D alcoves, Primland Mt. Ijen terrain, pure Web Audio DSP) with an instant Swiss [2D VIEW] and print-ready /cv route.',
      id: 'Arsitektur web spasial mode ganda yang memadukan dunia 5-ruang React Three Fiber tanpa re-render (shader CNC mouse-reveal, 3D alcoves, medan Mt. Ijen, Web Audio DSP) bersama mode [2D VIEW] Swiss cepat dan rute cetak /cv.',
    },
    highlights: [
      {
        en: 'Zero-re-render mutable spatialState store driving 120 FPS Lenis + GSAP camera splines',
        id: 'Store spatialState mutabel bebas re-render menggerakkan spline kamera Lenis + GSAP 120 FPS',
      },
      {
        en: 'Hubtown mouse-reveal GLSL titanium monolith + 3 live material/shader palettes',
        id: 'Monolit titanium GLSL mouse-reveal + 3 palet material & shader langsung',
      },
      {
        en: 'Adaptive GPU tiering, automatic 2D reduced-motion fallback & Vercel Edge APIs',
        id: 'Adaptive GPU tiering, fallback otomatis 2D reduced-motion & API Vercel Edge',
      },
    ],
    challenge: {
      en: 'Synchronizing React HUD callouts, post-processing bloom bursts, and continuous scroll velocity across 3D cameras without triggering React reconciliation stutter.',
      id: 'Menyinkronkan label HUD React, lonjakan bloom post-processing, dan kecepatan scroll kontinu di kamera 3D tanpa memicu stutter rekonsiliasi React.',
    },
    solution: {
      en: 'Decoupled high-frequency animation into pre-allocated THREE.Vector3 scratch buffers and direct DOM ref projection loops, restricting React state strictly to discrete mode switches.',
      id: 'Memisahkan animasi frekuensi tinggi ke buffer THREE.Vector3 pra-alokasi dan loop proyeksi DOM ref langsung, membatasi state React hanya pada perpindahan mode diskrit.',
    },
    stack: ['Next.js', 'Three.js', 'React Three Fiber', 'GLSL Shaders', 'GSAP ScrollTrigger', 'Lenis', 'Vercel Edge'],
    metrics: [
      { label: 'FRAME RATE', value: '60-120 FPS' },
      { label: 'MODES', value: '3D + 2D + CV' },
      { label: 'HOSTING', value: 'VERCEL EDGE' },
    ],
    architectureNodes: [
      { label: 'LENIS + GSAP', sub: 'SPLINE SCRUB' },
      { label: 'R3F / GLSL', sub: '5 CHAMBERS' },
      { label: 'POSTFX GPU', sub: 'BLOOM + CA' },
      { label: 'WEB AUDIO', sub: 'SYNTH DSP' },
    ],
    evidenceSlots: [
      {
        id: 'ev-porto-1',
        code: 'EV_03A',
        category: { en: 'SHADER LAB', id: 'LAB SHADER' },
        title: { en: 'Mouse-Reveal Titanium & Ijen Contour Passes', id: 'Pass Shader Titanium & Kontur Ijen' },
        caption: {
          en: 'Drop render frame at public/images/evidence/monolith-shader.jpg',
          id: 'Simpan hasil render di public/images/evidence/monolith-shader.jpg',
        },
        imagePath: '/images/evidence/monolith-shader.jpg',
      },
      {
        id: 'ev-porto-2',
        code: 'EV_03B',
        category: { en: 'EVENT LEADERSHIP', id: 'KEPEMIMPINAN ACARA' },
        title: { en: 'AVELORA GPGNSS XLI & Dies Natalis ke-53 Ops', id: 'Dokumentasi AVELORA GPGNSS XLI & Dies Natalis 53' },
        caption: {
          en: 'Drop event photo at public/images/evidence/avelora-ops.jpg',
          id: 'Simpan dokumentasi acara di public/images/evidence/avelora-ops.jpg',
        },
        imagePath: '/images/evidence/avelora-ops.jpg',
      },
    ],
    liveUrl: 'https://portfolioopek.vercel.app',
    liveLabel: {
      en: 'VISIT PORTFOLIOOPEK.VERCEL.APP',
      id: 'KUNJUNGI PORTFOLIOOPEK.VERCEL.APP',
    },
    repoUrl: 'https://github.com/OrangUwU',
  },
  {
    id: 'kawah-ijen-research',
    code: '04 / KAWAH IJEN RESEARCH',
    title: 'KAWAH IJEN RESEARCH',
    shortTitle: 'RESEARCH',
    category: 'OPSI 2026 · IMPACT FIKKIA 2026 · IEFC 2026',
    year: '2026',
    accent: '#94A3B8',
    alcoveMoodLabel: 'ALCOVE 04 // ATMOSPHERIC SLATE',
    role: {
      en: 'Lead Researcher & Field Systems Analyst',
      id: 'Peneliti Utama & Analis Sistem Lapangan',
    },
    tagline: {
      en: 'Intervensi Digital Inklusif pada Ekosistem Geowisata Kawah Ijen',
      id: 'Intervensi Digital Inklusif pada Ekosistem Geowisata Kawah Ijen',
    },
    problem: {
      en: 'Digital tourism tools around Kawah Ijen frequently overlook multi-stakeholder communication gaps between conservation authorities, local miners, and community guides.',
      id: 'Solusi wisata digital di Kawah Ijen kerap mengabaikan celah komunikasi multi-pihak antara pengelola konservasi, penambang lokal, dan pemandu masyarakat.',
    },
    description: {
      en: 'Multi-competition scientific research led at SMAN 1 Giri Banyuwangi (XI-2 Saintek Arca Nova) for OPSI & SMA Jatim Awards 2026 and IMPACT FIKKIA 2026, synthesizing primary highland stakeholder interviews with practical software architecture for inclusive geotourism and smart waste conservation.',
      id: 'Riset ilmiah lintas kompetisi dari SMAN 1 Giri Banyuwangi (XI-2 Saintek Arca Nova) untuk OPSI & SMA Jatim Awards 2026 serta IMPACT FIKKIA 2026, memadukan wawancara pemangku kepentingan lapangan dengan arsitektur perangkat lunak geowisata inklusif.',
    },
    highlights: [
      {
        en: 'Lead Researcher — OPSI & SMA Jatim Awards 2026 (“Intervensi Digital Inklusif pada Ekosistem Geowisata Kawah Ijen”)',
        id: 'Peneliti Utama — OPSI & SMA Jatim Awards 2026 (“Intervensi Digital Inklusif pada Ekosistem Geowisata Kawah Ijen”)',
      },
      {
        en: 'Field Researcher — IMPACT FIKKIA 2026 Kawah Ijen Multi-Stakeholder Communication Study',
        id: 'Peneliti Lapangan — Studi Komunikasi Multi-Pihak Kawah Ijen (IMPACT FIKKIA 2026)',
      },
      {
        en: 'National English Olympiad 2025 Winner (90/100, 6th Place) & Finalist (87/100)',
        id: 'Juara Olimpiade Bahasa Inggris 2025 (Skor 90/100, Peringkat 6) & Finalis (87/100)',
      },
    ],
    challenge: {
      en: 'Translating qualitative multi-stakeholder field interviews from diverse Banyuwangi highland communities into concrete, measurable software architecture specifications.',
      id: 'Menerjemahkan temuan kualitatif wawancara multi-pihak dari beragam komunitas dataran tinggi Banyuwangi menjadi spesifikasi arsitektur perangkat lunak yang terukur.',
    },
    solution: {
      en: 'Structured stakeholder pain-points into a dual-layer socio-technical model pairing offline-first mobility (IJEN-CARE) with zero-friction WhatsApp IoT logistics (Smart-Node).',
      id: 'Menyusun permasalahan pemangku kepentingan ke dalam model sosio-teknis dua lapis: mobilitas offline-first (IJEN-CARE) dan logistik IoT WhatsApp tanpa hambatan (Smart-Node).',
    },
    stack: ['Geospatial Research', 'Field Ethnography', 'Spatial GIS', 'Systems Architecture', 'Academic Writing'],
    metrics: [
      { label: 'OPSI 2026', value: 'LEAD RESEARCHER' },
      { label: 'IMPACT 2026', value: 'FIELD STUDY' },
      { label: 'OLYMPIAD', value: '90/100 (#6)' },
    ],
    architectureNodes: [
      { label: 'FIELD STUDY', sub: 'IMPACT FIKKIA' },
      { label: 'GIS ANALYSIS', sub: 'KAWAH IJEN' },
      { label: 'OPSI MODEL', sub: 'DIGITAL ARCH' },
      { label: 'ECOSYSTEM', sub: 'INCLUSIVE' },
    ],
    evidenceSlots: [
      {
        id: 'ev-res-1',
        code: 'EV_04A',
        category: { en: 'OLYMPIAD HONOR', id: 'SERTIFIKAT OLIMPIADE' },
        title: { en: 'English Olympiad 2025 (90/100 #6 & 87/100)', id: 'Olimpiade Bahasa Inggris 2025 (90/100 #6 & 87/100)' },
        caption: {
          en: 'Drop certificate scan at public/images/evidence/olympiad-cert.jpg',
          id: 'Simpan sertifikat di public/images/evidence/olympiad-cert.jpg',
        },
        imagePath: '/images/evidence/olympiad-cert.jpg',
      },
      {
        id: 'ev-res-2',
        code: 'EV_04B',
        category: { en: 'FIELD DOCUMENTATION', id: 'DOKUMENTASI RISET' },
        title: { en: 'Kawah Ijen IMPACT FIKKIA & OPSI 2026 Study', id: 'Dokumentasi Studi IMPACT FIKKIA & OPSI 2026' },
        caption: {
          en: 'Drop research photo at public/images/evidence/research-doc.jpg',
          id: 'Simpan dokumentasi riset di public/images/evidence/research-doc.jpg',
        },
        imagePath: '/images/evidence/research-doc.jpg',
      },
    ],
    liveUrl: 'https://github.com/OrangUwU',
    liveLabel: {
      en: 'VIEW RESEARCH @ORANGUWU',
      id: 'LIHAT RISET @ORANGUWU',
    },
    repoUrl: 'https://github.com/OrangUwU',
  },
];

export const UI_COPY = {
  en: {
    chamber01Tag: "CHAMBER 01 // DIRECTOR'S CUT v4.0",
    chamber01Hint:
      'Sweep cursor over the titanium monolith to unveil CNC Banyuwangi topography · Click crystal core to pulse.',
    enterDissection: 'ENTER DISSECTION',
    operatorHeader: '02 // OPERATOR TELEMETRY',
    honorsHeader: 'HONORS & RESEARCH',
    chamber03Tag: '03 // MT. IJEN ATMOSPHERIC TWIN',
    chamber03Title: 'Kawah Ijen Elevation Twin',
    chamber03Hint:
      'Click any 3D terrain pin or fly-to camera preset to inspect IJEN-CARE mobility & Smart-Node DVRP telemetry.',
    chamber04Title: 'Curated 3D Project Alcoves',
    chamber04Hint:
      'Drag horizontally or hover any alcove below to bring it center-stage — click to enter its deep case study.',
    chamber05Tag: '05 // TRANSMISSION & SIGNAL BEACON',
    chamber05Title: 'Initiate Direct Signal',
    chamber05Sub:
      'Banyuwangi, East Java · Open for full-stack engineering, geospatial systems, research collaborations & creative web projects.',
    replayOrbit: 'BACK TO TOP ↑',
    qrCardBtn: 'QR NAMECARD',
    copyLinkBtn: 'COPY LINK',
    openCvBtn: 'PRINT / PDF CV',
    view2dLabel: '2D VIEW',
    view3dLabel: '3D VIEW',
    inspect3dLabel: 'INSPECT 3D',
    resumeOrbitLabel: 'RESUME',
    caseStudyTab: 'CASE STUDY & ARCH',
    evidenceTab: 'EVIDENCE & GALLERY',
    problemLabel: 'PROBLEM STATEMENT',
    roleLabel: 'OPERATOR ROLE',
    featuresLabel: 'KEY CAPABILITIES',
    challengeLabel: 'TECHNICAL CHALLENGE',
    solutionLabel: 'ENGINEERED SOLUTION ("LESSONS LEARNED")',
    copiedToast: 'Portfolio URL copied: https://portfolioopek.vercel.app',
  },
  id: {
    chamber01Tag: "RUANG 01 // DIRECTOR'S CUT v4.0",
    chamber01Hint:
      'Arahkan kursor di atas monolit titanium untuk menyingkap topografi CNC Banyuwangi · Klik inti kristal untuk pulsa.',
    enterDissection: 'MASUK DISEKSI',
    operatorHeader: '02 // TELEMETRI OPERATOR',
    honorsHeader: 'PRESTASI & RISET',
    chamber03Tag: '03 // KEMBAR ATMOSFER GUNUNG IJEN',
    chamber03Title: 'Elevasi 3D Kawah Ijen',
    chamber03Hint:
      'Klik pin medan 3D atau preset kamera untuk meninjau telemetri mobilitas IJEN-CARE & Smart-Node DVRP.',
    chamber04Title: 'Galeri 3D Project Alcoves',
    chamber04Hint:
      'Geser horizontal atau arahkan kursor ke proyek di bawah untuk memutarnya ke depan — klik untuk studi kasus lengkap.',
    chamber05Tag: '05 // TRANSMISI & SUAR SINYAL',
    chamber05Title: 'Mulai Sinyal Langsung',
    chamber05Sub:
      'Banyuwangi, Jawa Timur · Terbuka untuk kolaborasi engineering full-stack, sistem geospasial, riset & web kreatif.',
    replayOrbit: 'KEMBALI KE ATAS ↑',
    qrCardBtn: 'KARTU QR',
    copyLinkBtn: 'SALIN TAUTAN',
    openCvBtn: 'CV / CETAK PDF',
    view2dLabel: 'MODE 2D',
    view3dLabel: 'MODE 3D',
    inspect3dLabel: 'INSPEKSI 3D',
    resumeOrbitLabel: 'LANJUT ORBIT',
    caseStudyTab: 'STUDI KASUS & ARSITEKTUR',
    evidenceTab: 'BUKTI & GALERI',
    problemLabel: 'LATAR BELAKANG MASALAH',
    roleLabel: 'PERAN OPERATOR',
    featuresLabel: 'FITUR UTAMA',
    challengeLabel: 'TANTANGAN TEKNIS',
    solutionLabel: 'SOLUSI & PEMBELAJARAN ("LESSONS LEARNED")',
    copiedToast: 'Tautan portofolio disalin: https://portfolioopek.vercel.app',
  },
} as const;
