import { AddieStage, LearningModule, QuizQuestion, ThesisProfileSettings } from '../types';
import { SCHOOL_NAME } from '../utils/kelasUtils';

export const HERO_IMAGE = '/src/assets/images/net_hero_id_edu_1798657462815.png';

const LEGACY_IMAGE_MAP: Record<string, string> = {
  // Original realistic/editorial images
  '/src/assets/images/net_hero_topology_1798654463131.jpg': '/src/assets/images/net_hero_id_edu_1798657462815.png',
  '/src/assets/images/net_internet_history_1798655092234.jpg': '/src/assets/images/net_history_id_edu_1798657463824.png',
  '/src/assets/images/net_ip_packet_flow_1798654465698.jpg': '/src/assets/images/net_ip_packet_id_edu_1798657464205.png',
  '/src/assets/images/net_transmission_media_1798655090262.jpg': '/src/assets/images/net_media_id_edu_1798657467610.png',
  '/src/assets/images/net_hardware_topology_1798654465444.jpg': '/src/assets/images/net_topology_id_edu_1798657465086.png',
  '/src/assets/images/net_security_shield_1798654467138.jpg': '/src/assets/images/net_security_id_edu_1798657466485.png',
  // Previous 3D cartoon images
  '/src/assets/images/net_hero_3d_cartoon_1798657014053.jpg': '/src/assets/images/net_hero_id_edu_1798657462815.png',
  '/src/assets/images/net_history_3d_cartoon_1798657013717.jpg': '/src/assets/images/net_history_id_edu_1798657463824.png',
  '/src/assets/images/net_ip_packet_3d_cartoon_1798657013243.jpg': '/src/assets/images/net_ip_packet_id_edu_1798657464205.png',
  '/src/assets/images/net_media_3d_cartoon_1798657014586.jpg': '/src/assets/images/net_media_id_edu_1798657467610.png',
  '/src/assets/images/net_topology_3d_cartoon_1798657015115.jpg': '/src/assets/images/net_topology_id_edu_1798657465086.png',
  '/src/assets/images/net_security_3d_cartoon_1798657014768.jpg': '/src/assets/images/net_security_id_edu_1798657466485.png',
  // Previous minimalist 3D images
  '/src/assets/images/net_hero_min3d_1798657310845.jpg': '/src/assets/images/net_hero_id_edu_1798657462815.png',
  '/src/assets/images/net_history_min3d_1798657310282.jpg': '/src/assets/images/net_history_id_edu_1798657463824.png',
  '/src/assets/images/net_ip_packet_min3d_1798657311953.jpg': '/src/assets/images/net_ip_packet_id_edu_1798657464205.png',
  '/src/assets/images/net_media_min3d_1798657312298.jpg': '/src/assets/images/net_media_id_edu_1798657467610.png',
  '/src/assets/images/net_topology_min3d_1798657313565.jpg': '/src/assets/images/net_topology_id_edu_1798657465086.png',
  '/src/assets/images/net_security_min3d_1798657314336.jpg': '/src/assets/images/net_security_id_edu_1798657466485.png',
  // Previous white-background JPG versions of current Indonesian 2D educational style
  '/src/assets/images/net_hero_id_edu_1798657462815.jpg': '/src/assets/images/net_hero_id_edu_1798657462815.png',
  '/src/assets/images/net_history_id_edu_1798657463824.jpg': '/src/assets/images/net_history_id_edu_1798657463824.png',
  '/src/assets/images/net_ip_packet_id_edu_1798657464205.jpg': '/src/assets/images/net_ip_packet_id_edu_1798657464205.png',
  '/src/assets/images/net_media_id_edu_1798657467610.jpg': '/src/assets/images/net_media_id_edu_1798657467610.png',
  '/src/assets/images/net_topology_id_edu_1798657465086.jpg': '/src/assets/images/net_topology_id_edu_1798657465086.png',
  '/src/assets/images/net_security_id_edu_1798657466485.jpg': '/src/assets/images/net_security_id_edu_1798657466485.png',
};

const MODULE_IMAGE_BY_ID: Record<string, string> = {
  'modul-1': '/src/assets/images/net_hero_id_edu_1798657462815.png',
  'modul-2': '/src/assets/images/net_history_id_edu_1798657463824.png',
  'modul-3': '/src/assets/images/net_ip_packet_id_edu_1798657464205.png',
  'modul-4': '/src/assets/images/net_media_id_edu_1798657467610.png',
  'modul-5': '/src/assets/images/net_topology_id_edu_1798657465086.png',
  'modul-6': '/src/assets/images/net_security_id_edu_1798657466485.png',
};

export function resolveModuleImage(image?: string, moduleId?: string): string {
  if (image && LEGACY_IMAGE_MAP[image]) {
    return LEGACY_IMAGE_MAP[image];
  }
  if (image && image.trim().length > 0) {
    return image;
  }
  if (moduleId && MODULE_IMAGE_BY_ID[moduleId]) {
    return MODULE_IMAGE_BY_ID[moduleId];
  }
  return HERO_IMAGE;
}

export interface HeroShowcaseSlide {
  id: string;
  label: string;
  title: string;
  desc: string;
  image: string;
  alt: string;
}

export const HERO_SHOWCASE: HeroShowcaseSlide[] = [
  {
    id: 'network',
    label: 'Jaringan Dasar',
    title: 'Perangkat Saling Terhubung',
    desc: 'Lihat bagaimana laptop, komputer, router, dan server bertukar data.',
    image: '/src/assets/images/net_hero_id_edu_1798657462815.png',
    alt: 'Ilustrasi guru dan siswa SMP Indonesia belajar jaringan komputer dengan buku digital dan perangkat Wi-Fi',
  },
  {
    id: 'packet',
    label: 'Paket Data',
    title: 'Perjalanan Paket di Internet',
    desc: 'Pahami IP address dan jalur data dari perangkat lokal ke jaringan global.',
    image: '/src/assets/images/net_ip_packet_id_edu_1798657464205.png',
    alt: 'Ilustrasi siswa SMP Indonesia mengamati paket data bergerak melalui router ke jaringan global',
  },
  {
    id: 'topology',
    label: 'Topologi Star',
    title: 'Perangkat & Susunan Kabel',
    desc: 'Coba simulasi langsung memutus kabel pada topologi Star, Bus, dan Ring.',
    image: '/src/assets/images/net_topology_id_edu_1798657465086.png',
    alt: 'Ilustrasi guru dan siswa SMP menyusun komputer dalam topologi star dengan switch di tengah',
  },
  {
    id: 'security',
    label: 'Aman Digital',
    title: 'Lindungi Akun & Privasi',
    desc: 'Belajar mengenali phishing dan menjaga keamanan akun saat online.',
    image: '/src/assets/images/net_security_id_edu_1798657466485.png',
    alt: 'Ilustrasi siswa SMP terlindungi perisai keamanan digital dari ancaman phishing',
  },
];

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'modul-1',
    chapterNumber: '01',
    order: 1,
    shortTitle: 'Apa Itu Jaringan?',
    title: 'Apa Itu Jaringan Komputer?',
    subtitle: 'Memahami konsep dasar perangkat yang saling terhubung, komponen utama, serta arsitektur Client-Server dan Peer-to-Peer.',
    durationMinutes: 15,
    image: '/src/assets/images/net_hero_id_edu_1798657462815.png',
    imageAlt: 'Ilustrasi guru dan siswa SMP Indonesia belajar jaringan komputer dengan buku digital dan perangkat Wi-Fi',
    objectives: [
      'Menjelaskan pengertian jaringan komputer dengan bahasa sendiri.',
      'Mengidentifikasi komponen minimal pembentuk jaringan: perangkat akhir, media transmisi, dan perangkat penghubung.',
      'Membedakan arsitektur jaringan Client-Server dan Peer-to-Peer di lingkungan sekolah.',
    ],
    sections: [
      {
        title: 'Mengenal Konsep Dasar Jaringan Komputer',
        body: 'Jaringan komputer adalah dua atau lebih perangkat komputasi yang saling terhubung melalui media kabel atau nirkabel untuk bertukar data dan berbagi sumber daya. Di SMP Negeri 01 Belitang Mulya, jaringan memungkinkan komputer di laboratorium saling berbagi dokumen tugas, printer, maupun akses internet secara bersamaan.',
        keyPoints: [
          'Perangkat akhir (end device): laptop, PC laboratorium, ponsel pintar, tablet, dan printer jaringan.',
          'Media transmisi: jalur pengantar sinyal seperti kabel UTP, fiber optic, atau gelombang Wi-Fi.',
          'Perangkat perantara: switch, router, dan access point yang mengatur lalu lintas data.',
          'Protokol: aturan komunikasi agar pengirim dan penerima saling memahami format data.',
        ],
      },
      {
        title: 'Client-Server vs Peer-to-Peer',
        body: 'Cara perangkat saling melayani dalam sebuah jaringan terbagi menjadi dua arsitektur utama yang mudah ditemui sehari-hari.',
        keyPoints: [
          'Client-Server: terdapat satu komputer pusat (server) yang menyimpan data, materi, atau layanan, sedangkan perangkat lain (client) meminta layanan tersebut.',
          'Peer-to-Peer (P2P): tidak ada server khusus; setiap komputer berperan setara sebagai pengirim sekaligus penerima data, cocok untuk kelompok belajar kecil.',
        ],
        tip: 'Gunakan latihan klasifikasi jaringan di bawah untuk menguji pemahaman awalmu terhadap skala PAN, LAN, MAN, dan WAN.',
      },
    ],
    simulatorType: 'net-classify',
    quiz: [
      {
        id: 'm1-q1',
        indicator: 'Pengertian Jaringan',
        question: 'Dua atau lebih komputer yang saling terhubung untuk bertukar data dan berbagi perangkat disebut...',
        options: ['Sistem Operasi', 'Jaringan Komputer', 'Pengolah Kata', 'Perangkat Lunak Grafis'],
        correctIndex: 1,
        explanation: 'Jaringan komputer adalah keterhubungan dua atau lebih perangkat untuk komunikasi data dan berbagi sumber daya.',
      },
      {
        id: 'm1-q2',
        indicator: 'Berbagi Sumber Daya',
        question: 'Satu buah printer di laboratorium Informatika dapat dipakai bersama oleh 30 komputer siswa. Manfaat ini disebut...',
        options: ['Resource sharing', 'Phishing', 'Overclocking', 'Defragmentasi'],
        correctIndex: 0,
        explanation: 'Resource sharing memungkinkan banyak perangkat berbagi perangkat keras maupun data secara efisien.',
      },
      {
        id: 'm1-q3',
        indicator: 'Client-Server',
        question: 'Pada arsitektur jaringan Client-Server, komputer pusat yang mengelola dan menyediakan layanan disebut...',
        options: ['Kabel LAN', 'Monitor', 'Server', 'Keyboard'],
        correctIndex: 2,
        explanation: 'Server berperan menyediakan data, aplikasi, atau layanan jaringan bagi perangkat klien.',
      },
      {
        id: 'm1-q4',
        indicator: 'Peer-to-Peer',
        question: 'Ciri utama dari jaringan Peer-to-Peer (P2P) adalah...',
        options: [
          'Setiap perangkat memiliki kedudukan setara sebagai pengirim dan penerima',
          'Wajib menggunakan satelit luar angkasa',
          'Tidak dapat bertukar berkas sama sekali',
          'Hanya bekerja pada jarak antar benua',
        ],
        correctIndex: 0,
        explanation: 'Dalam P2P tidak ada satu server khusus; setiap simpul dapat berbagi sekaligus meminta data secara langsung.',
      },
      {
        id: 'm1-q5',
        indicator: 'Skala Jaringan',
        question: 'Koneksi Bluetooth antara ponsel dan speaker berjarak 2 meter termasuk contoh jaringan berskala...',
        options: ['WAN', 'MAN', 'LAN', 'PAN'],
        correctIndex: 3,
        explanation: 'PAN (Personal Area Network) melayani perangkat pribadi dalam jarak sangat dekat.',
      },
    ],
  },
  {
    id: 'modul-2',
    chapterNumber: '02',
    order: 2,
    shortTitle: 'Sejarah Internet',
    title: 'Perjalanan Internet: Dari ARPANET sampai WiFi',
    subtitle: 'Menelusuri evolusi jaringan global mulai dari proyek riset 1969 hingga era World Wide Web, Wi-Fi, dan fiber optik.',
    durationMinutes: 15,
    image: '/src/assets/images/net_history_id_edu_1798657463824.png',
    imageAlt: 'Ilustrasi guru dan siswa SMP menelusuri sejarah internet dari komputer lama hingga cloud modern',
    objectives: [
      'Menjelaskan peran ARPANET sebagai cikal bakal internet modern pada tahun 1969.',
      'Mengurutkan tonggak penting perkembangan TCP/IP, World Wide Web (WWW), dan Wi-Fi.',
      'Menghargai dampak perkembangan teknologi jaringan terhadap kemudahan belajar masa kini.',
    ],
    sections: [
      {
        title: 'Dari Proyek Riset Militer ke Jaringan Universitas',
        body: 'Internet tidak lahir dalam semalam. Pada tahun 1969, ARPA di Amerika Serikat mengembangkan ARPANET untuk menghubungkan empat komputer universitas agar peneliti tetap dapat bertukar informasi menggunakan teknologi packet switching.',
        keyPoints: [
          '1969 — ARPANET: pesan pertama dikirim antar universitas menggunakan paket data terpisah.',
          '1971 — Surat Elektronik (Email): Ray Tomlinson memperkenalkan simbol "@" untuk alamat email.',
          '1983 — TCP/IP: menjadi protokol standar sehingga berbagai jenis jaringan berbeda dapat saling terhubung.',
        ],
      },
      {
        title: 'Lahirnya Web Modern & Era Nirkabel',
        body: 'Pada awal 1990-an, Tim Berners-Lee menciptakan World Wide Web (WWW), browser web, dan HTML sehingga internet dapat dinikmati masyarakat luas melalui halaman bertautan.',
        keyPoints: [
          '1991 — World Wide Web (WWW): situs web mulai dapat diakses publik dengan hyperlink dan alamat URL.',
          '1997–1999 — Standar Wi-Fi (IEEE 802.11): perangkat mulai terhubung tanpa kabel di sekolah, rumah, dan kafe.',
          '2010–sekarang — Fiber Optic, 4G/5G & Cloud: memungkinkan kelas daring, video HD, dan kolaborasi real-time seperti AlgoLoka.',
        ],
        tip: 'Klik setiap tahun pada Garis Waktu Interaktif di bawah untuk meninjau inovasi dan dampaknya bagi dunia pendidikan.',
      },
    ],
    simulatorType: 'internet-history',
    quiz: [
      {
        id: 'm2-q1',
        indicator: 'ARPANET',
        question: 'Jaringan riset tahun 1969 yang dikenal sebagai cikal bakal internet modern adalah...',
        options: ['Ethernet', 'ARPANET', 'Bluetooth', 'Intranet Sekolah'],
        correctIndex: 1,
        explanation: 'ARPANET (Advanced Research Projects Agency Network) menjadi fondasi pengiriman paket data antar universitas pada 1969.',
      },
      {
        id: 'm2-q2',
        indicator: 'Protokol TCP/IP',
        question: 'Pada tahun 1983, protokol standar yang resmi diadopsi agar beragam jaringan berbeda dapat saling berkomunikasi adalah...',
        options: ['USB 3.0', 'TCP/IP', 'MP3', 'HDMI'],
        correctIndex: 1,
        explanation: 'TCP/IP menyatukan cara pengiriman dan pengalamatan paket data sehingga internet global bisa terbentuk.',
      },
      {
        id: 'm2-q3',
        indicator: 'Penemu WWW',
        question: 'Ilmuwan yang menciptakan World Wide Web (WWW) pada tahun 1989–1991 sehingga internet mudah diakses publik adalah...',
        options: ['Tim Berners-Lee', 'Isaac Newton', 'Thomas Edison', 'Alexander Graham Bell'],
        correctIndex: 0,
        explanation: 'Tim Berners-Lee mengembangkan HTTP, HTML, dan World Wide Web saat bekerja di CERN.',
      },
      {
        id: 'm2-q4',
        indicator: 'Sejarah Email',
        question: 'Simbol yang diperkenalkan pada tahun 1971 untuk memisahkan nama pengguna dan nama komputer tujuan pada alamat email adalah...',
        options: ['#', '&', '@', '%'],
        correctIndex: 2,
        explanation: 'Ray Tomlinson menggunakan simbol "@" (at) agar alamat surat elektronik mudah dibedakan.',
      },
      {
        id: 'm2-q5',
        indicator: 'Perkembangan Wi-Fi',
        question: 'Keunggulan utama hadirnya standar Wi-Fi (IEEE 802.11) bagi lingkungan sekolah adalah...',
        options: [
          'Laptop dan ponsel siswa dapat terhubung ke jaringan tanpa harus menarik kabel ke setiap meja',
          'Membuat komputer tidak memerlukan baterai atau listrik',
          'Menghilangkan seluruh kebutuhan router',
          'Membatasi internet hanya untuk satu orang',
        ],
        correctIndex: 0,
        explanation: 'Wi-Fi memberikan mobilitas tinggi bagi siswa dan guru untuk mengakses sumber belajar secara nirkabel.',
      },
    ],
  },
  {
    id: 'modul-3',
    chapterNumber: '03',
    order: 3,
    shortTitle: 'LAN, MAN, WAN & IP',
    title: 'LAN, MAN, WAN — Kenali Jenis Jaringannya!',
    subtitle: 'Membedakan cakupan geografis jaringan sekaligus memahami alamat IPv4, DHCP, DNS, dan perjalanan paket web.',
    durationMinutes: 20,
    image: '/src/assets/images/net_ip_packet_id_edu_1798657464205.png',
    imageAlt: 'Ilustrasi siswa SMP Indonesia mengamati paket data bergerak melalui router ke jaringan global',
    objectives: [
      'Membandingkan cakupan geografis PAN, LAN, MAN, dan WAN beserta contoh nyatanya.',
      'Menjelaskan aturan penulisan alamat IPv4 (4 oktet, nilai 0–255).',
      'Menguraikan alur kerja DHCP, DNS, dan protokol HTTPS saat membuka halaman web.',
    ],
    sections: [
      {
        title: 'Klasifikasi Jaringan: PAN, LAN, MAN, dan WAN',
        body: 'Luas jangkauan menentukan jenis jaringan yang dibangun dan teknologi penghubungnya.',
        keyPoints: [
          'PAN (Personal Area Network): 1–10 meter, contoh: HP ke smartwatch atau hotspot pribadi.',
          'LAN (Local Area Network): satu ruangan atau gedung, contoh: lab komputer dan perpustakaan SMP.',
          'MAN (Metropolitan Area Network): antar gedung dalam satu kota, contoh: jaringan kantor dinas pendidikan kabupaten/kota.',
          'WAN (Wide Area Network): lintas kota, pulau, hingga negara, contoh: jaringan internet global.',
        ],
      },
      {
        title: 'Alamat IPv4, DHCP, DNS & HTTPS',
        body: 'Agar paket data tidak salah kirim, setiap perangkat diberi alamat IP unik. IPv4 terdiri dari empat kelompok angka (oktet) bernilai 0 sampai 255 yang dipisahkan titik.',
        codeExample: `Contoh Alamat IPv4 di Lab Sekolah:
PC Siswa 01 : 192.168.1.10
PC Siswa 02 : 192.168.1.11
Router Lab  : 192.168.1.1   (Default Gateway)`,
        keyPoints: [
          'DHCP: membagikan alamat IP secara otomatis agar tidak terjadi konflik IP kembar.',
          'DNS: menerjemahkan nama situs (mis. belajar.kemdikbud.go.id) menjadi alamat IP server.',
          'HTTPS: versi aman HTTP yang mengenkripsi komunikasi agar terlindung dari penyadapan.',
        ],
        tip: 'Uji alamat IP buatanmu dan telusuri alur paket web pada Lab Interaktif IPv4 & DNS di bawah.',
      },
    ],
    simulatorType: 'ip-packet',
    quiz: [
      {
        id: 'm3-q1',
        indicator: 'Jenis Jaringan (LAN)',
        question: 'Sebanyak 32 komputer di laboratorium Informatika SMP terhubung ke satu switch untuk berbagi file. Jenis jaringannya adalah...',
        options: ['PAN', 'LAN', 'MAN', 'WAN'],
        correctIndex: 1,
        explanation: 'LAN (Local Area Network) melayani area terbatas dalam satu ruangan atau gedung sekolah.',
      },
      {
        id: 'm3-q2',
        indicator: 'Jenis Jaringan (MAN)',
        question: 'Jaringan fiber optic yang menghubungkan kantor pusat dinas pendidikan dengan beberapa sekolah cabang dalam satu kota termasuk...',
        options: ['PAN', 'MAN', 'Bluetooth', 'USB'],
        correctIndex: 1,
        explanation: 'MAN (Metropolitan Area Network) menjangkau beberapa lokasi gedung di dalam satu wilayah kota.',
      },
      {
        id: 'm3-q3',
        indicator: 'Validasi IPv4',
        question: 'Manakah penulisan alamat IPv4 di bawah ini yang VALID?',
        options: ['192.168.1.25', '192.168.300.10', '10.0.500.1', '256.10.20.30'],
        correctIndex: 0,
        explanation: 'Setiap oktet pada IPv4 wajib bernilai antara 0 sampai 255. Hanya 192.168.1.25 yang valid.',
      },
      {
        id: 'm3-q4',
        indicator: 'Fungsi DNS',
        question: 'Layanan yang menerjemahkan nama domain "belajar.kemdikbud.go.id" menjadi alamat IP server adalah...',
        options: ['DNS', 'Bluetooth', 'Printer Spooler', 'Modem'],
        correctIndex: 0,
        explanation: 'DNS (Domain Name System) bertindak seperti buku kontak internet yang memetakan nama situs ke IP.',
      },
      {
        id: 'm3-q5',
        indicator: 'Fungsi DHCP',
        question: 'Agar laptop siswa yang baru terhubung ke Wi-Fi sekolah otomatis mendapat alamat IP tanpa input manual, router memakai...',
        options: ['HTTPS', 'DHCP', 'Antivirus', 'Wallpaper'],
        correctIndex: 1,
        explanation: 'DHCP (Dynamic Host Configuration Protocol) mengalokasikan alamat IP otomatis dan mencegah bentrok IP.',
      },
    ],
  },
  {
    id: 'modul-4',
    chapterNumber: '04',
    order: 4,
    shortTitle: 'Media Transmisi',
    title: 'Media Transmisi: Kabel vs Nirkabel',
    subtitle: 'Membandingkan keunggulan kabel UTP, fiber optic, dan gelombang Wi-Fi/seluler untuk kebutuhan sekolah dan rumah.',
    durationMinutes: 15,
    image: '/src/assets/images/net_media_id_edu_1798657467610.png',
    imageAlt: 'Ilustrasi siswa SMP membandingkan kabel jaringan fiber optic dan sinyal Wi-Fi nirkabel',
    objectives: [
      'Membedakan media transmisi berkabel (guided) dan nirkabel (unguided).',
      'Membandingkan UTP Cat6, Fiber Optic, dan Wi-Fi dari sisi kecepatan, jarak, biaya, serta stabilitas.',
      'Memilih media transmisi yang tepat untuk skenario ruang kelas, koridor, dan antar gedung.',
    ],
    sections: [
      {
        title: 'Media Kabel (Guided Media)',
        body: 'Media kabel menyalurkan sinyal listrik atau cahaya di dalam saluran fisik tertutup sehingga koneksi cenderung stabil dan lebih sulit disadap.',
        keyPoints: [
          'Kabel UTP (Unshielded Twisted Pair) + konektor RJ45: ekonomis, mudah dipasang, kecepatan hingga 1–10 Gbps, jarak efektif ±100 meter.',
          'Fiber Optic (Serat Optik): menghantarkan data menggunakan pulsa cahaya, sangat cepat, jangkauan berkilo-kilometer, tahan gangguan listrik/petir.',
          'Kabel Coaxial: banyak dipakai untuk antena TV kabel atau jaringan lama, kini mulai tergantikan oleh UTP dan fiber optic.',
        ],
      },
      {
        title: 'Media Nirkabel (Unguided Media)',
        body: 'Media nirkabel mengirimkan data melalui udara memanfaatkan gelombang radio, inframerah, atau satelit sehingga pengguna bebas bergerak.',
        keyPoints: [
          'Wi-Fi (Gelombang Radio): fleksibel untuk ponsel, tablet, dan laptop di ruang kelas atau rumah; dipengaruhi tembok tebal dan jarak.',
          'Bluetooth: daya rendah dan jarak dekat (1–10 m) untuk periferal pribadi.',
          'Jaringan Seluler (4G/5G): akses internet luas saat bepergian di luar jangkauan Wi-Fi sekolah.',
        ],
        tip: 'Gunakan Panel Perbandingan Media Transmisi di bawah untuk menemukan pilihan media terbaik pada berbagai kondisi jarak dan gangguan.',
      },
    ],
    simulatorType: 'transmission-media',
    quiz: [
      {
        id: 'm4-q1',
        indicator: 'Fiber Optic',
        question: 'Media transmisi kabel yang menghantarkan data dalam bentuk pulsa cahaya berkecepatan sangat tinggi dan tahan interferensi elektromagnetik adalah...',
        options: ['Kabel UTP Cat5', 'Fiber Optic (serat optik)', 'Kabel listrik NYM', 'Kabel audio AUX'],
        correctIndex: 1,
        explanation: 'Fiber optic memanfaatkan serat kaca/plastik dan cahaya sehingga minim redaman serta sangat cepat.',
      },
      {
        id: 'm4-q2',
        indicator: 'Konektor RJ45',
        question: 'Konektor standar yang biasa dipasangkan pada ujung kabel jaringan UTP untuk dihubungkan ke komputer atau switch adalah...',
        options: ['HDMI', 'RJ45', 'USB Type-A', 'Jack 3.5mm'],
        correctIndex: 1,
        explanation: 'Kabel UTP Ethernet menggunakan konektor RJ45 dengan 8 pin tembaga.',
      },
      {
        id: 'm4-q3',
        indicator: 'Batas Jarak UTP',
        question: 'Jarak tarikan maksimum yang disarankan untuk satu segmen kabel UTP standar tanpa penguat sinyal adalah sekitar...',
        options: ['1 meter', '10 meter', '100 meter', '10 kilometer'],
        correctIndex: 2,
        explanation: 'Standar Ethernet menetapkan jarak efektif kabel tembaga UTP maksimal sekitar 100 meter.',
      },
      {
        id: 'm4-q4',
        indicator: 'Kelemahan Wi-Fi',
        question: 'Hal yang paling sering melemahkan sinyal Wi-Fi di dalam bangunan sekolah adalah...',
        options: [
          'Tembok beton tebal, jarak terlalu jauh dari Access Point, dan interferensi gelombang lain',
          'Warna meja komputer berwarna biru',
          'Jumlah huruf pada nama situs web',
          'Menggunakan mouse berkabel',
        ],
        correctIndex: 0,
        explanation: 'Gelombang radio Wi-Fi mengalami redaman ketika menembus dinding tebal atau berjarak jauh dari pemancar.',
      },
      {
        id: 'm4-q5',
        indicator: 'Pemilihan Media',
        question: 'Untuk menghubungkan gedung utama dan gedung laboratorium terpisah sejauh 400 meter dengan kecepatan tinggi, media terbaik adalah...',
        options: ['Bluetooth', 'Inframerah', 'Fiber Optic', 'Kabel audio'],
        correctIndex: 2,
        explanation: 'Jarak lebih dari 100 meter antar gedung membutuhkan fiber optic agar sinyal tetap cepat dan stabil.',
      },
    ],
  },
  {
    id: 'modul-5',
    chapterNumber: '05',
    order: 5,
    shortTitle: 'Perangkat & Topologi',
    title: 'Perangkat Jaringan yang Sering Kamu Temui',
    subtitle: 'Mengenal fungsi router, switch, modem, access point, serta membandingkan ketahanan topologi Star, Bus, dan Ring.',
    durationMinutes: 20,
    image: '/src/assets/images/net_topology_id_edu_1798657465086.png',
    imageAlt: 'Ilustrasi guru dan siswa SMP menyusun komputer dalam topologi star dengan switch di tengah',
    objectives: [
      'Menjelaskan peran Modem, Router, Switch, Access Point, dan NIC.',
      'Membedakan topologi Star, Bus, dan Ring berdasarkan susunan fisik kabelnya.',
      'Menganalisis dampak putusnya satu kabel terhadap koneksi komputer lain pada masing-masing topologi.',
    ],
    sections: [
      {
        title: 'Perangkat Utama Pembangun Jaringan',
        body: 'Setiap perangkat keras di ruang server maupun koridor sekolah memiliki tugas khusus agar paket data mengalir rapi.',
        keyPoints: [
          'Modem: menerjemahkan sinyal dari penyedia layanan internet (ISP) menjadi data digital jaringan lokal.',
          'Router: menghubungkan dua jaringan berbeda (LAN sekolah ke internet WAN) dan menentukan rute terbaik.',
          'Switch: menghubungkan banyak komputer kabel di satu LAN dan meneruskan data hanya ke port tujuan.',
          'Access Point (AP): memancarkan sinyal Wi-Fi untuk perangkat nirkabel siswa dan guru.',
          'NIC (Network Interface Card): kartu jaringan di dalam komputer/laptop agar bisa terhubung ke LAN/Wi-Fi.',
        ],
      },
      {
        title: 'Topologi Star, Bus, dan Ring',
        body: 'Topologi menggambarkan peta koneksi antar perangkat. Pemilihan topologi mempengaruhi biaya kabel, kemudahan perawatan, dan ketahanan terhadap gangguan.',
        keyPoints: [
          'Star: semua komputer terhubung ke switch pusat. Isolasi gangguan baik; jika 1 kabel klien putus, komputer lain tetap aktif.',
          'Bus: seluruh perangkat berbagi satu kabel utama (backbone). Hemat kabel, tetapi jika kabel utama putus seluruh jaringan lumpuh.',
          'Ring: data mengalir melingkar tertutup dari satu simpul ke simpul berikutnya.',
        ],
        tip: 'Jalankan Simulator Topologi di bawah dan klik tombol putus kabel untuk melihat komputer mana yang terdampak.',
      },
    ],
    simulatorType: 'topology',
    quiz: [
      {
        id: 'm5-q1',
        indicator: 'Fungsi Router',
        question: 'Perangkat yang menghubungkan jaringan lokal sekolah (LAN) ke internet (WAN) sekaligus menentukan rute terbaik paket data adalah...',
        options: ['Router', 'Flashdisk', 'Printer', 'Scanner'],
        correctIndex: 0,
        explanation: 'Router melakukan perutean (routing) paket data antar jaringan yang berbeda.',
      },
      {
        id: 'm5-q2',
        indicator: 'Fungsi Switch',
        question: 'Untuk menghubungkan 24 komputer laboratorium menggunakan kabel UTP dalam satu jaringan lokal, perangkat pusat yang digunakan adalah...',
        options: ['Switch', 'Monitor', 'Proyektor', 'Speaker'],
        correctIndex: 0,
        explanation: 'Switch menyediakan banyak port Ethernet untuk menghubungkan node LAN secara efisien.',
      },
      {
        id: 'm5-q3',
        indicator: 'Fungsi Access Point',
        question: 'Perangkat di langit-langit koridor sekolah yang memancarkan sinyal Wi-Fi bagi tablet dan laptop siswa disebut...',
        options: ['Access Point', 'Patch cord', 'Modem dial-up', 'Harddisk'],
        correctIndex: 0,
        explanation: 'Access Point menjembatani perangkat nirkabel agar dapat masuk ke jaringan LAN kabel.',
      },
      {
        id: 'm5-q4',
        indicator: 'Topologi Star',
        question: 'Pada topologi Star, jika satu kabel yang menghubungkan PC-2 ke switch terputus, kondisi PC-1, PC-3, dan PC-4 adalah...',
        options: [
          'Ikut mati seluruhnya',
          'Tetap terhubung normal ke jaringan',
          'Otomatis berubah menjadi topologi Bus',
          'Kehilangan alamat IP selamanya',
        ],
        correctIndex: 1,
        explanation: 'Keunggulan topologi Star adalah gangguan satu kabel klien tidak mengganggu komputer lainnya.',
      },
      {
        id: 'm5-q5',
        indicator: 'Topologi Bus',
        question: 'Kelemahan terbesar dari topologi Bus yang menggunakan satu kabel tulang punggung (backbone) adalah...',
        options: [
          'Jika kabel backbone putus, komunikasi seluruh jaringan terganggu atau terhenti',
          'Tidak bisa memakai konektor apa pun',
          'Hanya mendukung satu komputer',
          'Tidak memerlukan terminator',
        ],
        correctIndex: 0,
        explanation: 'Ketergantungan penuh pada satu kabel utama menjadikan topologi Bus rentan terhadap kerusakan backbone.',
      },
    ],
  },
  {
    id: 'modul-6',
    chapterNumber: '06',
    order: 6,
    shortTitle: 'Manfaat & Keamanan',
    title: 'Manfaat & Dampak Jaringan Komputer',
    subtitle: 'Memaksimalkan manfaat belajar daring, menjaga etika & keamanan akun dari phishing, serta langkah troubleshooting DNS.',
    durationMinutes: 20,
    image: '/src/assets/images/net_security_id_edu_1798657466485.png',
    imageAlt: 'Ilustrasi siswa SMP terlindungi perisai keamanan digital dari ancaman phishing',
    objectives: [
      'Menyebutkan manfaat positif sekaligus dampak negatif penggunaan jaringan dan internet.',
      'Menerapkan perlindungan keamanan digital: kata sandi kuat, 2FA, kewaspadaan phishing, dan cek HTTPS.',
      'Melakukan langkah pelacakan gangguan koneksi (troubleshooting) secara urut hingga menemukan masalah DNS.',
    ],
    sections: [
      {
        title: 'Manfaat Positif & Dampak yang Perlu Diwaspadai',
        body: 'Jaringan komputer membuka akses ilmu pengetahuan tanpa batas, namun tetap menuntut sikap bijak dan kewaspadaan keamanan digital.',
        keyPoints: [
          'Dampak Positif: akses sumber belajar digital, kolaborasi tugas kelompok, komunikasi cepat, serta layanan publik daring.',
          'Dampak Negatif: risiko phishing (penipuan tautan palsu), pencurian kata sandi, penyebaran hoaks, perundungan siber, dan kecanduan gawai.',
          'Etika Digital: hormati privasi orang lain, verifikasi informasi sebelum dibagikan, dan jangan membagikan kode OTP.',
        ],
      },
      {
        title: 'Keamanan Akun & Troubleshooting Dasar',
        body: 'Gunakan kombinasi huruf besar, kecil, angka, dan simbol untuk kata sandi serta aktifkan verifikasi dua langkah (2FA). Saat koneksi terputus, lakukan pemeriksaan secara berurutan.',
        keyPoints: [
          '1. Periksa fisik kabel UTP / sinyal Wi-Fi serta lampu indikator perangkat.',
          '2. Cek alamat IP lokal (pastikan valid, bukan kosong/169.254.x.x).',
          '3. Lakukan ping ke Router/Gateway (192.168.1.1), lalu ping ke internet (8.8.8.8).',
          '4. Jika IP berhasil dihubungi tetapi nama situs gagal dibuka, periksa pengaturan DNS.',
        ],
        tip: 'Jalankan Simulator Troubleshooting di bawah untuk mempraktikkan cara menemukan gangguan DNS secara sistematis.',
      },
    ],
    simulatorType: 'troubleshoot',
    quiz: [
      {
        id: 'm6-q1',
        indicator: 'Phishing',
        question: 'Sebuah pesan mengklaim hadiah kuota gratis dan meminta kamu memasukkan alamat email beserta kata sandi di tautan asing. Langkah terbaik adalah...',
        options: [
          'Segera mengisi formulir agar hadiah cair',
          'Mengabaikan dan melaporkannya karena berindikasi phishing',
          'Meneruskannya ke grup kelas',
          'Menonaktifkan verifikasi dua langkah',
        ],
        correctIndex: 1,
        explanation: 'Tautan tidak resmi yang mendesak pengguna memasukkan kredensial adalah ciri khas serangan phishing.',
      },
      {
        id: 'm6-q2',
        indicator: 'Kata Sandi Kuat',
        question: 'Manakah contoh kata sandi yang paling kuat untuk melindungi akun belajar sekolah?',
        options: ['12345678', 'smpn1bml', 'Budi2012', 'R!b4-K3l4s#8A'],
        correctIndex: 3,
        explanation: 'Kata sandi kuat memadukan panjang memadai, huruf besar, huruf kecil, angka, dan simbol unik.',
      },
      {
        id: 'm6-q3',
        indicator: 'Etika Digital',
        question: 'Sikap bijak saat menerima informasi mencurigakan dari media sosial sebelum membagikannya ke grup kelas adalah...',
        options: [
          'Langsung menyebarkan agar paling cepat tahu',
          'Memeriksa kebenaran sumber informasi terlebih dahulu',
          'Menambahkan judul yang lebih menghebohkan',
          'Menghapus seluruh sumber resmi',
        ],
        correctIndex: 1,
        explanation: 'Verifikasi fakta membantu mencegah penyebaran berita palsu (hoaks) di lingkungan sekolah.',
      },
      {
        id: 'm6-q4',
        indicator: 'Analisis DNS',
        question: 'Komputer berhasil melakukan ping ke 8.8.8.8, namun browser gagal membuka semua nama situs web. Penyebab paling mungkin adalah...',
        options: ['Gangguan layanan DNS', 'Layar monitor rusak', 'Mouse kehabisan baterai', 'Speaker dimatikan'],
        correctIndex: 0,
        explanation: 'Ping ke IP berhasil membuktikan jalur internet aktif; gagalnya nama domain mengarah pada masalah DNS.',
      },
      {
        id: 'm6-q5',
        indicator: 'Wi-Fi Publik',
        question: 'Kebiasaan aman saat terpaksa menggunakan Wi-Fi publik di ruang umum adalah...',
        options: [
          'Mengganti kata sandi akun utama melalui situs tanpa HTTPS',
          'Menghindari transaksi sensitif dan memastikan situs memakai HTTPS',
          'Membagikan kode OTP ke orang asing di sekitar',
          'Mematikan kunci layar ponsel',
        ],
        correctIndex: 1,
        explanation: 'Jaringan publik terbuka rentan penyadapan; hindari aktivitas sensitif dan utamakan koneksi terenkripsi HTTPS.',
      },
    ],
  },
];

export const PRE_TEST_QUESTIONS: QuizQuestion[] = [
  {
    id: 'pre-1',
    indicator: 'Konsep LAN',
    question: 'Jaringan komputer yang menghubungkan 30 PC di dalam satu gedung sekolah untuk berbagi data dan printer termasuk jenis...',
    options: ['PAN', 'LAN', 'MAN', 'WAN'],
    correctIndex: 1,
    explanation: 'LAN (Local Area Network) melayani area terbatas seperti satu ruang laboratorium atau gedung sekolah.',
  },
  {
    id: 'pre-2',
    indicator: 'Sejarah Internet',
    question: 'Jaringan riset tahun 1969 yang dikenal sebagai cikal bakal lahirnya internet modern adalah...',
    options: ['ARPANET', 'Wi-Fi', 'Bluetooth', 'HDMI'],
    correctIndex: 0,
    explanation: 'ARPANET menghubungkan komputer antar universitas dan melahirkan teknologi packet switching.',
  },
  {
    id: 'pre-3',
    indicator: 'Client-Server',
    question: 'Pada model jaringan Client-Server, komputer yang menyediakan layanan halaman web atau berkas terpusat disebut...',
    options: ['Modem', 'Server', 'Kabel UTP', 'Scanner'],
    correctIndex: 1,
    explanation: 'Server bertugas mengelola dan melayani permintaan data dari komputer klien.',
  },
  {
    id: 'pre-4',
    indicator: 'Media Transmisi',
    question: 'Kabel jaringan berkecepatan tinggi yang menghantarkan data menggunakan pulsa cahaya adalah...',
    options: ['Fiber Optic', 'Kabel Audio AUX', 'Kabel NYM', 'Kabel Telepon'],
    correctIndex: 0,
    explanation: 'Fiber optic menggunakan cahaya sehingga kecepatan sangat tinggi dan tahan gangguan elektromagnetik.',
  },
  {
    id: 'pre-5',
    indicator: 'Fungsi Router',
    question: 'Perangkat keras jaringan yang menghubungkan jaringan lokal sekolah (LAN) ke jaringan internet (WAN) adalah...',
    options: ['Router', 'Flashdisk', 'Projector', 'Mouse'],
    correctIndex: 0,
    explanation: 'Router menghubungkan dua jaringan berbeda dan mengatur jalur paket data antar jaringan.',
  },
  {
    id: 'pre-6',
    indicator: 'Topologi Star',
    question: 'Pada topologi Star, seluruh komputer dihubungkan ke satu perangkat pusat seperti...',
    options: ['Printer', 'Switch atau Hub', 'Monitor', 'Speaker'],
    correctIndex: 1,
    explanation: 'Switch/Hub menjadi simpul pusat penghubung seluruh node pada topologi Star.',
  },
  {
    id: 'pre-7',
    indicator: 'Validasi IPv4',
    question: 'Di antara pilihan berikut, manakah penulisan alamat IPv4 yang benar?',
    options: ['192.168.10.5', '192.168.10.300', '999.1.1.1', '10.400.2.1'],
    correctIndex: 0,
    explanation: 'Setiap oktet IPv4 bernilai antara 0 sampai 255.',
  },
  {
    id: 'pre-8',
    indicator: 'Fungsi DNS',
    question: 'Layanan internet yang bertugas menerjemahkan nama domain seperti "sekolah.sch.id" menjadi alamat IP adalah...',
    options: ['DHCP', 'DNS', 'USB', 'LAN'],
    correctIndex: 1,
    explanation: 'DNS (Domain Name System) mengonversi nama situs menjadi alamat IP.',
  },
  {
    id: 'pre-9',
    indicator: 'Keamanan (Phishing)',
    question: 'Upaya penipuan lewat pesan palsu untuk mencuri username dan kata sandi pengguna dikenal sebagai...',
    options: ['Routing', 'Phishing', 'Switching', 'Backup'],
    correctIndex: 1,
    explanation: 'Phishing menyamar sebagai pihak resmi guna mengelabui korban menyerahkan data rahasia.',
  },
  {
    id: 'pre-10',
    indicator: 'HTTPS',
    question: 'Tanda gembok dan awalan "https://" pada peramban menandakan bahwa...',
    options: [
      'Komunikasi data antara browser dan server terenkripsi',
      'Komputer tidak terhubung ke internet',
      'Situs hanya boleh dibuka pada malam hari',
      'Kabel LAN sedang terputus',
    ],
    correctIndex: 0,
    explanation: 'HTTPS melindungi pertukaran informasi menggunakan enkripsi agar lebih aman dari penyadapan.',
  },
];

export const POST_TEST_QUESTIONS: QuizQuestion[] = [
  {
    id: 'post-1',
    indicator: 'Konsep LAN',
    question: 'Sebuah perpustakaan sekolah menghubungkan 12 komputer katalog dan 1 server dalam satu ruangan. Skala jaringan yang tepat adalah...',
    options: ['WAN', 'LAN', 'MAN', 'PAN'],
    correctIndex: 1,
    explanation: 'Koneksi dalam satu ruangan atau gedung sekolah diklasifikasikan sebagai LAN.',
  },
  {
    id: 'post-2',
    indicator: 'Sejarah Web',
    question: 'Ilmuwan yang mengembangkan World Wide Web (WWW) agar halaman internet mudah diakses melalui browser adalah...',
    options: ['Tim Berners-Lee', 'Nikola Tesla', 'James Watt', 'Albert Einstein'],
    correctIndex: 0,
    explanation: 'Tim Berners-Lee menciptakan WWW beserta HTML dan HTTP pada 1989–1991.',
  },
  {
    id: 'post-3',
    indicator: 'Konsep WAN',
    question: 'Ketika siswa di Belitang Mulya melakukan panggilan video dengan pelajar di Tokyo melalui internet, mereka memanfaatkan jaringan berskala...',
    options: ['PAN', 'LAN', 'WAN', 'Bluetooth'],
    correctIndex: 2,
    explanation: 'Komunikasi lintas negara melalui internet merupakan penerapan WAN.',
  },
  {
    id: 'post-4',
    indicator: 'Media Transmisi',
    question: 'Untuk menghubungkan dua gedung sekolah terpisah sejauh 350 meter dengan kestabilan tinggi, pilihan kabel paling tepat adalah...',
    options: ['Kabel UTP pendek', 'Fiber Optic', 'Bluetooth', 'Inframerah'],
    correctIndex: 1,
    explanation: 'Fiber optic mampu menjangkau jarak jauh antar gedung dengan redaman sangat rendah.',
  },
  {
    id: 'post-5',
    indicator: 'Fungsi Switch',
    question: 'Untuk menghubungkan 20 PC menggunakan kabel UTP dalam satu ruang lab, perangkat utama yang tepat adalah...',
    options: ['Switch', 'Webcam', 'Modem dial-up', 'Flashdisk'],
    correctIndex: 0,
    explanation: 'Switch memiliki banyak port Ethernet untuk menghubungkan komputer-komputer di dalam satu LAN.',
  },
  {
    id: 'post-6',
    indicator: 'Topologi Star',
    question: 'Kelebihan topologi Star dibandingkan topologi Bus saat dilakukan pemeliharaan kabel adalah...',
    options: [
      'Jika satu kabel komputer putus, perangkat lain tetap dapat bekerja',
      'Tidak membutuhkan perangkat pusat sama sekali',
      'Semua data dikirim tanpa alamat',
      'Hanya bisa dipakai untuk 2 komputer',
    ],
    correctIndex: 0,
    explanation: 'Isolasi gangguan tiap port membuat kerusakan satu kabel klien tidak menjatuhkan seluruh jaringan.',
  },
  {
    id: 'post-7',
    indicator: 'DHCP & IPv4',
    question: 'Supaya 40 ponsel guru langsung memperoleh alamat IP tanpa mengisi manual satu per satu, router mengaktifkan layanan...',
    options: ['DHCP', 'Bluetooth', 'Phishing', 'Format ulang'],
    correctIndex: 0,
    explanation: 'DHCP secara otomatis membagikan konfigurasi IP kepada perangkat yang bergabung ke jaringan.',
  },
  {
    id: 'post-8',
    indicator: 'Troubleshooting DNS',
    question: 'Komputer dapat melakukan ping ke 8.8.8.8 tetapi gagal membuka alamat "wikipedia.org". Hal pertama yang patut dicurigai adalah...',
    options: ['Gangguan layanan DNS', 'Monitor rusak', 'Kabel listrik mati', 'Tombol spasi macet'],
    correctIndex: 0,
    explanation: 'Keberhasilan ping IP membuktikan jalur internet hidup; kegagalan nama domain mengarah pada masalah DNS.',
  },
  {
    id: 'post-9',
    indicator: 'Keamanan (Kata Sandi)',
    question: 'Langkah terbaik untuk melindungi akun belajar sekolah selain memakai kata sandi kuat adalah mengaktifkan...',
    options: [
      'Berbagi kata sandi ke teman sebangku',
      'Verifikasi Dua Langkah (2FA)',
      'Menyimpan password di status media sosial',
      'Mematikan layar kunci selamanya',
    ],
    correctIndex: 1,
    explanation: 'Autentikasi dua faktor (2FA) memberi lapisan keamanan ekstra meskipun kata sandi sempat diketahui orang lain.',
  },
  {
    id: 'post-10',
    indicator: 'Wi-Fi Publik',
    question: 'Saat menggunakan jaringan Wi-Fi gratis di fasilitas umum, tindakan yang sebaiknya DIHINDARI adalah...',
    options: [
      'Membaca artikel edukasi umum',
      'Memeriksa ikon HTTPS di peramban',
      'Melakukan login ke layanan penting/sensitif tanpa perlindungan',
      'Memutuskan koneksi Wi-Fi setelah selesai',
    ],
    correctIndex: 2,
    explanation: 'Jaringan publik terbuka rentan penyadapan sehingga tidak aman untuk memasukkan kata sandi sensitif.',
  },
];

export const ADDIE_STAGES: AddieStage[] = [
  {
    code: 'A',
    phase: 'Analysis',
    indoTitle: 'Analisis Kebutuhan',
    summary: `Mengidentifikasi kendala pembelajaran Jaringan Komputer & Internet di ${SCHOOL_NAME}, kebutuhan siswa Fase D, serta karakteristik perangkat kelas.`,
    deliverable: 'Analisis kurikulum, profil siswa kelas VII–IX, dan rumusan tujuan belajar.',
  },
  {
    code: 'D',
    phase: 'Design',
    indoTitle: 'Perancangan',
    summary: 'Merancang alur 6 bab materi, rancangan simulator interaktif, instrumen Pre-Test/Post-Test, Peringkat Kelas, serta antarmuka terpisah Siswa dan Admin.',
    deliverable: 'Storyboard antarmuka, peta materi 6 bab, dan kisi-kisi 50 butir soal.',
  },
  {
    code: 'D',
    phase: 'Development',
    indoTitle: 'Pengembangan',
    summary: 'Membangun aplikasi web AlgoLoka berbasis React, TypeScript, Cloud Firestore, ekspor CSV Excel, fitur chat real-time, serta mode sensor tangan opsional.',
    deliverable: 'Prototipe produk siap uji ahli materi dan ahli media.',
  },
  {
    code: 'I',
    phase: 'Implementation',
    indoTitle: 'Implementasi',
    summary: `Mengujicobakan media kepada peserta didik ${SCHOOL_NAME} (kelas VII, VIII, IX) dengan alur Pre-Test, eksplorasi 6 modul, diskusi kelas, dan Post-Test.`,
    deliverable: 'Rekap skor belajar, data respons siswa, dan catatan pelaksanaan uji coba.',
  },
  {
    code: 'E',
    phase: 'Evaluation',
    indoTitle: 'Evaluasi',
    summary: 'Menganalisis efektivitas peningkatan hasil belajar menggunakan perhitungan Normalized Gain (Hake) dari data Pre-Test dan Post-Test untuk penyempurnaan akhir.',
    deliverable: 'Indeks N-Gain, kategori efektivitas, dan laporan validasi akhir.',
  },
];

export const DEFAULT_THESIS_PROFILE: ThesisProfileSettings = {
  thesisTitle:
    'Pengembangan Media Pembelajaran Interaktif Berbasis Web pada Materi Jaringan Komputer dan Internet untuk Siswa SMP Negeri 01 Belitang Mulya',
  researcherName: 'Nama Peneliti (Edit di Portal Admin)',
  studentId: 'NIM / NPM Peneliti',
  studyProgram: 'Pendidikan Informatika / Teknologi Pendidikan',
  faculty: 'Fakultas Keguruan dan Ilmu Pendidikan',
  institution: SCHOOL_NAME,
  advisorOne: 'Nama Dosen Pembimbing I',
  advisorTwo: 'Nama Dosen Pembimbing II',
  researchYear: '2026',
  targetLevel: `${SCHOOL_NAME} — Fase D (Kelas VII–IX)`,
  learningOutcomes: [
    'Menjelaskan pengertian jaringan komputer, komponen pembentuk, serta model Client-Server dan Peer-to-Peer.',
    'Menelusuri sejarah perkembangan internet mulai dari ARPANET, TCP/IP, World Wide Web hingga Wi-Fi dan fiber optic.',
    'Membedakan jenis jaringan PAN, LAN, MAN, dan WAN serta memahami pengalamatan IPv4, DHCP, dan DNS.',
    'Membandingkan karakteristik media transmisi kabel (UTP, Fiber Optic) dan nirkabel (Wi-Fi, Bluetooth, seluler).',
    'Mengidentifikasi fungsi perangkat keras jaringan (Modem, Router, Switch, Access Point) dan topologi Star, Bus, Ring.',
    'Menerapkan etika digital, perlindungan dari phishing, kata sandi kuat, dan langkah troubleshooting jaringan dasar.',
  ],
  references: [
    'Branch, R. M. (2009). Instructional Design: The ADDIE Approach. New York: Springer.',
    'Forouzan, B. A. (2017). Data Communications and Networking (5th ed.). New York: McGraw-Hill Education.',
    'Hake, R. R. (1998). Interactive-engagement versus traditional methods: A six-thousand-student survey of mechanics test data for introductory physics courses. American Journal of Physics, 66(1), 64–74.',
    'Kemendikbudristek. (2022). Capaian Pembelajaran Mata Pelajaran Informatika Fase D untuk SMP/MTs. Jakarta: Badan Standar, Kurikulum, dan Asesmen Pendidikan.',
    'Kurose, J. F., & Ross, K. W. (2021). Computer Networking: A Top-Down Approach (8th ed.). Boston: Pearson.',
    'Maresha Caroline Wijanto, dkk. (2021). Informatika untuk SMP Kelas VII & VIII. Jakarta: Pusat Kurikulum dan Perbukuan Kemendikbudristek.',
    'Sugiyono. (2019). Metode Penelitian Pendidikan (Kuantitatif, Kualitatif, Kombinasi, R&D dan Penelitian Tindakan). Bandung: Alfabeta.',
  ],
};
