import React, { useState } from 'react';
import {
  Bluetooth,
  Building2,
  Cable,
  CheckCircle2,
  Clock,
  Globe,
  Laptop,
  Monitor,
  Network,
  Radio,
  RotateCcw,
  Router,
  Scissors,
  Server,
  ShieldCheck,
  SkipForward,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  SIMULATOR 1: Klasifikasi Skala Jaringan (PAN / LAN / MAN / WAN)           */
/* -------------------------------------------------------------------------- */

type NetType = 'PAN' | 'LAN' | 'MAN' | 'WAN';

interface NetScenario {
  id: string;
  statement: string;
  answer: NetType;
  explanation: string;
}

const NET_SCENARIOS: NetScenario[] = [
  {
    id: 'n1',
    statement: 'Ponsel siswa mengirim lagu ke speaker Bluetooth berjarak sekitar 3 meter di kamar.',
    answer: 'PAN',
    explanation: 'PAN (Personal Area Network) menghubungkan perangkat pribadi jarak sangat dekat.',
  },
  {
    id: 'n2',
    statement: 'Seluruh 30 komputer di ruang Laboratorium Informatika terhubung ke satu switch dan printer.',
    answer: 'LAN',
    explanation: 'LAN (Local Area Network) mencakup area satu ruangan atau satu gedung sekolah.',
  },
  {
    id: 'n3',
    statement: 'Kantor pusat dan 4 cabang dinas pendidikan di dalam satu kota saling terhubung lewat fiber optic.',
    answer: 'MAN',
    explanation: 'MAN (Metropolitan Area Network) menjangkau beberapa gedung dalam lingkup satu kota.',
  },
  {
    id: 'n4',
    statement: 'Siswa di Surabaya mengikuti kelas daring bersama narasumber di Kuala Lumpur dan Tokyo.',
    answer: 'WAN',
    explanation: 'WAN (Wide Area Network) mencakup area lintas kota, negara, hingga seluruh dunia (internet).',
  },
];

const NET_OPTIONS: { id: NetType; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'PAN', icon: Bluetooth },
  { id: 'LAN', icon: Monitor },
  { id: 'MAN', icon: Building2 },
  { id: 'WAN', icon: Globe },
];

export const NetClassifySimulator: React.FC = () => {
  const [selected, setSelected] = useState<Record<string, NetType>>({});
  const answeredCount = Object.keys(selected).length;
  const correctCount = NET_SCENARIOS.filter((s) => selected[s.id] === s.answer).length;

  return (
    <div className="card-surface rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100">
            Latihan Interaktif: Klasifikasi Jenis Jaringan
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tentukan apakah setiap kasus termasuk PAN, LAN, MAN, atau WAN berdasarkan luas cakupannya.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200 tabular-nums">
            Skor: {correctCount}/{NET_SCENARIOS.length}
          </span>
          <button
            type="button"
            onClick={() => setSelected({})}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ulangi
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {NET_SCENARIOS.map((item, idx) => {
          const choice = selected[item.id];
          const isCorrect = choice === item.answer;
          return (
            <div
              key={item.id}
              className="rounded-xl bg-slate-50/70 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 p-4 space-y-3"
            >
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                <span className="font-mono text-xs text-[#0284C7] dark:text-[#38BDF8] mr-2">0{idx + 1}.</span>
                {item.statement}
              </p>
              <div className="flex flex-wrap gap-2">
                {NET_OPTIONS.map(({ id: opt, icon: OptIcon }) => {
                  const active = choice === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelected((prev) => ({ ...prev, [item.id]: opt }))}
                      className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                        active
                          ? opt === item.answer
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-red-700 text-white border-red-700'
                          : 'bg-white dark:bg-[#111A2E] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-300 dark:hover:border-[#38BDF8] hover:text-[#0284C7] dark:hover:text-[#38BDF8]'
                      }`}
                    >
                      <OptIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {opt}
                    </button>
                  );
                })}
              </div>
              {choice && (
                <p
                  className={`text-xs flex items-start gap-1.5 ${
                    isCorrect
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : 'text-red-800 dark:text-red-300'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>
                    <strong>{isCorrect ? 'Tepat.' : 'Kurang tepat.'}</strong> {item.explanation}
                  </span>
                </p>
              )}
            </div>
          );
        })}
      </div>

      {answeredCount === NET_SCENARIOS.length && (
        <div className="rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 px-4 py-3 text-sm text-slate-800 dark:text-slate-200">
          Latihan selesai! Kamu menjawab benar{' '}
          <strong className="tabular-nums">{correctCount}</strong> dari{' '}
          <strong className="tabular-nums">{NET_SCENARIOS.length}</strong> kasus.
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  SIMULATOR 2: Topologi Jaringan & Uji Kabel Putus (Bab 2)                  */
/* -------------------------------------------------------------------------- */

type TopoType = 'star' | 'bus' | 'ring';

export const TopologySimulator: React.FC = () => {
  const [topo, setTopo] = useState<TopoType>('star');
  const [faultActive, setFaultActive] = useState(false);

  const handleTopoSwitch = (next: TopoType) => {
    setTopo(next);
    setFaultActive(false);
  };

  // Determine per-PC connectivity when a single link/cable fault occurs
  const pcStatus =
    topo === 'star'
      ? { pc1: true, pc2: !faultActive, pc3: true, pc4: true }
      : topo === 'bus'
      ? { pc1: true, pc2: true, pc3: !faultActive, pc4: !faultActive }
      : { pc1: !faultActive, pc2: !faultActive, pc3: !faultActive, pc4: !faultActive };

  const activeCount = Object.values(pcStatus).filter(Boolean).length;

  const summaryNote =
    topo === 'star'
      ? faultActive
        ? 'Kabel dari PC-2 menuju Switch putus. Hanya PC-2 yang terputus; PC-1, PC-3, dan PC-4 tetap terhubung normal.'
        : 'Seluruh 4 komputer terhubung ke Switch pusat. Coba putus kabel PC-2 untuk melihat isolasi gangguan.'
      : topo === 'bus'
      ? faultActive
        ? 'Kabel tulang punggung (backbone) terputus di tengah! Komputer di sisi kanan (PC-3 & PC-4) kehilangan koneksi ke segmen utama.'
        : 'Keempat komputer berbagi satu kabel backbone utama. Coba uji gangguan kabel utama di tengah jalur.'
      : faultActive
      ? 'Pada topologi Ring satu arah, satu kabel putus memutus aliran data melingkar sehingga seluruh komunikasi cincin terganggu.'
      : 'Data mengalir satu arah membentuk cincin tertutup dari PC-1 ke PC-2, PC-3, PC-4, lalu kembali ke PC-1.';

  const pcStrokeClass = (ok: boolean) =>
    ok ? 'stroke-[#0284C7] dark:stroke-[#38BDF8]' : 'stroke-red-600 dark:stroke-red-500';
  const pcFillClass = (ok: boolean) =>
    ok ? 'fill-[#E0F2FE] dark:fill-sky-950/80' : 'fill-[#FEE2E2] dark:fill-red-950/80';
  const pcTextClass = (ok: boolean) =>
    ok ? 'fill-[#0F172A] dark:fill-slate-100' : 'fill-[#991B1B] dark:fill-red-200';

  return (
    <div className="card-surface rounded-2xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100">
            Simulator Topologi &amp; Uji Gangguan Kabel
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Bandingkan ketahanan topologi Star, Bus, dan Ring saat satu kabel mengalami putus.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
          {(['star', 'bus', 'ring'] as TopoType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleTopoSwitch(t)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${
                topo === t
                  ? 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#F8FAFC] dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <svg
            viewBox="0 0 460 280"
            className="w-full max-w-[460px] mx-auto block select-none"
            role="img"
            aria-label={`Diagram simulasi topologi ${topo}`}
          >
            {topo === 'star' && (
              <>
                <line x1="230" y1="140" x2="90" y2="65" className="stroke-[#0284C7] dark:stroke-sky-400 diagram-flow" strokeWidth="2.5" />
                <line
                  x1="230"
                  y1="140"
                  x2="370"
                  y2="65"
                  stroke={faultActive ? '#DC2626' : '#0284C7'}
                  className={faultActive ? undefined : 'diagram-flow'}
                  strokeWidth="2.5"
                  strokeDasharray={faultActive ? '4 6' : undefined}
                />
                <line x1="230" y1="140" x2="90" y2="215" className="stroke-[#0284C7] dark:stroke-sky-400 diagram-flow" strokeWidth="2.5" />
                <line x1="230" y1="140" x2="370" y2="215" className="stroke-[#0284C7] dark:stroke-sky-400 diagram-flow" strokeWidth="2.5" />

                {faultActive && (
                  <g>
                    <Scissors x={294} y={76} width={15} height={15} className="text-red-600 dark:text-red-400" />
                    <text x="313" y="88" fontSize="11" fontWeight="700" fill="#DC2626">
                      PUTUS
                    </text>
                  </g>
                )}

                <rect x="174" y="116" width="112" height="48" rx="10" className="fill-[#0284C7] dark:fill-sky-600 stroke-sky-300/40" strokeWidth="1.5" />
                <Network x={188} y={131} width={18} height={18} className="text-white" />
                <text x="212" y="144" textAnchor="start" fontSize="12" fontWeight="700" fill="#FFFFFF">
                  SWITCH
                </text>
              </>
            )}

            {topo === 'bus' && (
              <>
                {/* Backbone left segment */}
                <line x1="50" y1="145" x2="210" y2="145" className="stroke-[#0284C7] dark:stroke-sky-400 diagram-flow" strokeWidth="3.5" />
                {/* Backbone right segment */}
                <line
                  x1="250"
                  y1="145"
                  x2="410"
                  y2="145"
                  className={faultActive ? 'stroke-red-600 dark:stroke-red-500' : 'stroke-[#0284C7] dark:stroke-sky-400 diagram-flow'}
                  strokeWidth="3.5"
                  strokeDasharray={faultActive ? '6 6' : undefined}
                />
                {!faultActive ? (
                  <line x1="210" y1="145" x2="250" y2="145" className="stroke-[#0284C7] dark:stroke-sky-400 diagram-flow" strokeWidth="3.5" />
                ) : (
                  <g>
                    <Scissors x={204} y={118} width={14} height={14} className="text-red-600 dark:text-red-400" />
                    <text x="222" y="130" textAnchor="start" fontSize="11" fontWeight="700" className="fill-red-600 dark:fill-red-400">
                      PUTUS
                    </text>
                  </g>
                )}

                {/* Vertical taps */}
                <line x1="90" y1="90" x2="90" y2="145" className="stroke-[#0284C7] dark:stroke-sky-400" strokeWidth="2.5" />
                <line x1="170" y1="145" x2="170" y2="195" className="stroke-[#0284C7] dark:stroke-sky-400" strokeWidth="2.5" />
                <line
                  x1="290"
                  y1="90"
                  x2="290"
                  y2="145"
                  stroke={faultActive ? '#DC2626' : '#0284C7'}
                  strokeWidth="2.5"
                />
                <line
                  x1="370"
                  y1="145"
                  x2="370"
                  y2="195"
                  stroke={faultActive ? '#DC2626' : '#0284C7'}
                  strokeWidth="2.5"
                />

                {/* Terminators */}
                <rect x="42" y="133" width="10" height="24" rx="2" fill="#475569" />
                <rect x="408" y="133" width="10" height="24" rx="2" fill="#475569" />
                <text x="230" y="260" textAnchor="middle" fontSize="11" fill="#64748B">
                  Kabel Utama (Backbone)
                </text>
              </>
            )}

            {topo === 'ring' && (
              <>
                <line x1="90" y1="65" x2="370" y2="65" className={`stroke-[#0284C7] dark:stroke-sky-400 ${faultActive ? '' : 'diagram-flow'}`} strokeWidth="2.5" />
                <line
                  x1="370"
                  y1="65"
                  x2="370"
                  y2="215"
                  stroke={faultActive ? '#DC2626' : '#0284C7'}
                  className={faultActive ? undefined : 'diagram-flow'}
                  strokeWidth="2.5"
                  strokeDasharray={faultActive ? '4 6' : undefined}
                />
                <line x1="370" y1="215" x2="90" y2="215" className={`stroke-[#0284C7] dark:stroke-sky-400 ${faultActive ? '' : 'diagram-flow'}`} strokeWidth="2.5" />
                <line x1="90" y1="215" x2="90" y2="65" className={`stroke-[#0284C7] dark:stroke-sky-400 ${faultActive ? '' : 'diagram-flow'}`} strokeWidth="2.5" />
                {faultActive && (
                  <g>
                    <Scissors x={380} y={131} width={14} height={14} className="text-red-600 dark:text-red-400" />
                    <text x="398" y="143" fontSize="11" fontWeight="700" fill="#DC2626">
                      PUTUS
                    </text>
                  </g>
                )}
              </>
            )}

            {/* Nodes */}
            {(topo === 'bus'
              ? [
                  { id: 'PC-1', x: 90, y: 65, ok: pcStatus.pc1 },
                  { id: 'PC-2', x: 170, y: 215, ok: pcStatus.pc2 },
                  { id: 'PC-3', x: 290, y: 65, ok: pcStatus.pc3 },
                  { id: 'PC-4', x: 370, y: 215, ok: pcStatus.pc4 },
                ]
              : [
                  { id: 'PC-1', x: 90, y: 65, ok: pcStatus.pc1 },
                  { id: 'PC-2', x: 370, y: 65, ok: pcStatus.pc2 },
                  { id: 'PC-3', x: 90, y: 215, ok: pcStatus.pc3 },
                  { id: 'PC-4', x: 370, y: 215, ok: pcStatus.pc4 },
                ]
            ).map((n) => (
              <g key={n.id}>
                <rect
                  x={n.x - 50}
                  y={n.y - 23}
                  width="100"
                  height="46"
                  rx="10"
                  className={`${pcFillClass(n.ok)} ${pcStrokeClass(n.ok)}`}
                  strokeWidth="2"
                />
                <Monitor
                  x={n.x - 42}
                  y={n.y - 10}
                  width={20}
                  height={20}
                  className={n.ok ? 'text-[#0284C7] dark:text-sky-400' : 'text-red-600 dark:text-red-400'}
                />
                <text
                  x={n.x - 16}
                  y={n.y - 3}
                  textAnchor="start"
                  fontSize="12"
                  fontWeight="700"
                  className={pcTextClass(n.ok)}
                >
                  {n.id}
                </text>
                <text
                  x={n.x - 16}
                  y={n.y + 12}
                  textAnchor="start"
                  fontSize="9"
                  fontWeight="600"
                  className={n.ok ? 'fill-emerald-600 dark:fill-emerald-400' : 'fill-red-700 dark:fill-red-400'}
                >
                  {n.ok ? 'TERHUBUNG' : 'TERPUTUS'}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Perangkat Aktif</p>
              <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                {activeCount} / 4 PC
              </p>
            </div>
            <div
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border ${
                faultActive
                  ? 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800'
                  : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              }`}
            >
              {faultActive ? <WifiOff className="w-3.5 h-3.5" /> : <Network className="w-3.5 h-3.5" />}
              {faultActive ? 'Gangguan Aktif' : 'Normal'}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFaultActive((v) => !v)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                faultActive
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'bg-red-700 text-white hover:bg-red-800'
              }`}
            >
              {faultActive ? (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Perbaiki Kabel Putus
                </>
              ) : (
                <>
                  <Scissors className="w-4 h-4" aria-hidden="true" />
                  Simulasikan 1 Kabel Putus
                </>
              )}
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-4 space-y-1.5">
            <p className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] uppercase tracking-wider">
              Analisis Topologi {topo}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{summaryNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  SIMULATOR 3: Validator IPv4 & Perjalanan Paket Web (Bab 3)                */
/* -------------------------------------------------------------------------- */

const PACKET_STEPS = [
  {
    node: 'Laptop Siswa',
    icon: Laptop,
    label: '1. DHCP (Meminta Alamat IP)',
    desc: 'Laptop memperoleh alamat IP lokal otomatis dari router, misalnya 192.168.1.15.',
  },
  {
    node: 'Router Sekolah',
    icon: Router,
    label: '2. Menuju Server DNS',
    desc: 'Siswa mengetik "belajar.kemdikbud.go.id". Router meneruskan pertanyaan ke server DNS.',
  },
  {
    node: 'Server DNS',
    icon: Globe,
    label: '3. Terjemahkan Nama -> IP',
    desc: 'Server DNS membalas bahwa domain tersebut berada di alamat IP server tujuan (contoh: 103.10.220.45).',
  },
  {
    node: 'Server Web',
    icon: Server,
    label: '4. Kirim Permintaan HTTPS',
    desc: 'Browser membuka koneksi aman HTTPS terenkripsi ke IP server dan meminta halaman materi.',
  },
  {
    node: 'Laptop Siswa',
    icon: CheckCircle2,
    label: '5. Halaman Tampil di Layar',
    desc: 'Paket data respons diterima kembali secara utuh dan dirakit oleh browser siswa.',
  },
];

export const IpPacketSimulator: React.FC = () => {
  const [octets, setOctets] = useState<[string, string, string, string]>(['192', '168', '1', '15']);
  const [packetStep, setPacketStep] = useState(0);

  const isOctetValid = (val: string) => {
    if (!/^\d{1,3}$/.test(val)) return false;
    const num = Number(val);
    return num >= 0 && num <= 255;
  };

  const validIp = octets.every(isOctetValid);
  const ipString = octets.map((o) => o || '0').join('.');
  const isPrivate =
    validIp &&
    ((Number(octets[0]) === 192 && Number(octets[1]) === 168) ||
      Number(octets[0]) === 10 ||
      (Number(octets[0]) === 172 && Number(octets[1]) >= 16 && Number(octets[1]) <= 31));

  return (
    <div className="card-surface rounded-2xl p-6 space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100">
          Lab Interaktif: Validasi IPv4 &amp; Alur Paket Web
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Uji apakah sebuah alamat IPv4 valid (0–255 per oktet), lalu telusuri perjalanan permintaan web hingga tampil di browser.
        </p>
      </div>

      {/* IPv4 Checker */}
      <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">1. Pemeriksa Alamat IPv4</p>
        <div className="flex flex-wrap items-center gap-2">
          {octets.map((val, idx) => {
            const ok = isOctetValid(val);
            return (
              <React.Fragment key={idx}>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label={`Oktet ${idx + 1}`}
                  maxLength={3}
                  value={val}
                  onChange={(e) => {
                    const next = [...octets] as [string, string, string, string];
                    next[idx] = e.target.value.replace(/\D/g, '');
                    setOctets(next);
                  }}
                  className={`w-20 text-center font-mono text-base font-semibold py-2 rounded-lg border outline-none tabular-nums ${
                    ok
                      ? 'bg-white dark:bg-[#111A2E] border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-[#0284C7] dark:focus:border-[#38BDF8]'
                      : 'border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50'
                  }`}
                />
                {idx < 3 && <span className="font-mono font-bold text-slate-400">.</span>}
              </React.Fragment>
            );
          })}
        </div>

        <div
          className={`text-sm flex items-start gap-2 rounded-lg px-3.5 py-2.5 border ${
            validIp
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
          }`}
        >
          {validIp ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
          ) : (
            <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700 dark:text-red-400" />
          )}
          <span>
            {validIp ? (
              <>
                Alamat <strong className="font-mono">{ipString}</strong> <strong>VALID</strong> (
                {isPrivate ? 'termasuk rentang IP Lokal / Private LAN' : 'termasuk IP Publik / rentang luar LAN'}).
              </>
            ) : (
              'Tidak valid! Setiap kelompok angka (oktet) pada IPv4 harus bernilai antara 0 sampai 255.'
            )}
          </span>
        </div>
      </div>

      {/* Packet Journey Stepper */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            2. Simulasi Perjalanan Paket Data (DHCP → DNS → HTTPS)
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPacketStep((s) => Math.min(PACKET_STEPS.length - 1, s + 1))}
              disabled={packetStep >= PACKET_STEPS.length - 1}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-xs font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-50 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Langkah Berikutnya
            </button>
            <button
              type="button"
              onClick={() => setPacketStep(0)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ulangi
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {PACKET_STEPS.map((st, idx) => {
            const active = idx === packetStep;
            const passed = idx < packetStep;
            const StepIcon = st.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setPacketStep(idx)}
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0284C7] dark:bg-[#0EA5E9] border-[#0284C7] dark:border-[#0EA5E9] text-white'
                    : passed
                    ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800 text-slate-900 dark:text-slate-100'
                    : 'bg-white dark:bg-[#0B1120] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <p className={`font-mono text-[10px] ${active ? 'text-sky-100' : 'text-slate-400 dark:text-slate-500'}`}>
                    Tahap 0{idx + 1}
                  </p>
                  <StepIcon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active
                        ? 'text-white'
                        : passed
                        ? 'text-[#0284C7] dark:text-sky-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <p className="text-xs font-semibold leading-snug">{st.node}</p>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-[#0F172A] dark:bg-[#070D19] border border-transparent dark:border-slate-800 text-slate-100 p-4 space-y-1.5">
          <p className="font-mono text-xs text-sky-300">{PACKET_STEPS[packetStep].label}</p>
          <p className="text-sm text-slate-200 leading-relaxed">
            {PACKET_STEPS[packetStep].desc}
          </p>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  SIMULATOR 4: Pelacak Gangguan Jaringan / Troubleshooting (Bab 4)          */
/* -------------------------------------------------------------------------- */

interface TroubleshootFrame {
  command: string;
  result: string;
  status: 'ok' | 'fail' | 'fix';
  layer: string;
  note: string;
}

const TROUBLESHOOT_FRAMES: TroubleshootFrame[] = [
  {
    command: 'Cek fisik kabel UTP & lampu indikator port LAN',
    result: 'STATUS: LINK UP (Hijau menyala)',
    status: 'ok',
    layer: 'Lapisan Fisik',
    note: 'Kabel LAN terpasang rapat dan perangkat terhubung ke switch laboratorium.',
  },
  {
    command: 'ipconfig / cek alamat IP lokal',
    result: 'IPv4: 192.168.1.24 · Gateway: 192.168.1.1',
    status: 'ok',
    layer: 'Pengalamatan IP (DHCP)',
    note: 'Laptop berhasil menerima alamat IP valid dari server DHCP router.',
  },
  {
    command: 'ping 192.168.1.1  (uji koneksi ke Router)',
    result: 'Reply from 192.168.1.1: time=2ms (4/4 berhasil)',
    status: 'ok',
    layer: 'Jaringan Lokal (LAN)',
    note: 'Jalur komunikasi dari laptop ke router sekolah berjalan lancar.',
  },
  {
    command: 'ping 8.8.8.8  (uji jalur internet langsung)',
    result: 'Reply from 8.8.8.8: time=28ms (4/4 berhasil)',
    status: 'ok',
    layer: 'Jalur Internet (WAN)',
    note: 'Router sudah tersambung ke internet dengan baik.',
  },
  {
    command: 'Akses nama situs "belajar.kemdikbud.go.id"',
    result: 'ERROR: DNS_PROBE_FINISHED_NXDOMAIN (Gagal menerjemahkan nama)',
    status: 'fail',
    layer: 'Layanan DNS',
    note: 'Akar masalah ditemukan! IP internet aktif, tetapi server DNS tidak merespons nama domain.',
  },
  {
    command: 'Perbarui DNS ke 1.1.1.1 / 8.8.8.8 lalu muat ulang',
    result: 'BERHASIL: Situs HTTPS terbuka aman dengan ikon gembok aktif.',
    status: 'fix',
    layer: 'Solusi Selesai',
    note: 'Setelah pengaturan DNS diperbaiki, seluruh situs web kembali bisa diakses normal.',
  },
];

export const TroubleshootSimulator: React.FC = () => {
  const [step, setStep] = useState(0);
  const frame = TROUBLESHOOT_FRAMES[step];

  return (
    <div className="card-surface rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100">
            Simulasi Troubleshooting: Mengapa Situs Tidak Bisa Dibuka?
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Ikuti pemeriksaan berurutan seperti teknisi jaringan hingga menemukan penyebab gangguan DNS.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(TROUBLESHOOT_FRAMES.length - 1, s + 1))}
            disabled={step >= TROUBLESHOOT_FRAMES.length - 1}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
            Uji Langkah Berikutnya
          </button>
          <button
            type="button"
            onClick={() => setStep(0)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Ulangi
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#0F172A] dark:bg-[#070D19] border border-transparent dark:border-slate-800 rounded-xl p-4 font-mono text-xs sm:text-sm space-y-2 overflow-x-auto">
          {TROUBLESHOOT_FRAMES.slice(0, step + 1).map((item, idx) => {
            const color =
              item.status === 'fail'
                ? 'text-red-300'
                : item.status === 'fix'
                ? 'text-emerald-300'
                : 'text-sky-200';
            return (
              <div
                key={idx}
                className={`p-2.5 rounded-lg ${idx === step ? 'bg-slate-800' : 'opacity-75'}`}
              >
                <p className="text-slate-400">
                  [{idx + 1}] {item.command}
                </p>
                <p className={`mt-1 ${color}`}>{item.result}</p>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div
            className={`rounded-xl border p-4 space-y-2 ${
              frame.status === 'fail'
                ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800'
                : frame.status === 'fix'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
              <span>{frame.layer}</span>
              <span className="font-mono tabular-nums">
                Langkah {step + 1}/{TROUBLESHOOT_FRAMES.length}
              </span>
            </div>
            <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed flex items-start gap-2">
              {frame.status === 'fix' && (
                <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              )}
              {frame.status === 'fail' && (
                <XCircle className="w-5 h-5 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
              )}
              <span>{frame.note}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  SIMULATOR 5: Garis Waktu Sejarah Internet (Bab 2)                         */
/* -------------------------------------------------------------------------- */

interface HistoryMilestone {
  year: string;
  title: string;
  era: string;
  summary: string;
  impact: string;
}

const HISTORY_MILESTONES: HistoryMilestone[] = [
  {
    year: '1969',
    title: 'ARPANET Diluncurkan',
    era: 'Awal Packet Switching',
    summary:
      'Empat komputer universitas di Amerika Serikat berhasil saling terhubung untuk bertukar paket data tanpa harus menggunakan jalur telepon khusus terus-menerus.',
    impact: 'Menjadi fondasi utama teknologi pengiriman paket data yang dipakai internet hingga hari ini.',
  },
  {
    year: '1971',
    title: 'Lahirnya Email & Simbol "@"',
    era: 'Komunikasi Digital Awal',
    summary:
      'Ray Tomlinson mengirim pesan elektronik pertama antar komputer berbeda dan memilih simbol "@" untuk memisahkan nama pengguna dan alamat mesin.',
    impact: 'Memungkinkan pertukaran pesan tertulis lintas kota jauh lebih cepat dibanding surat pos.',
  },
  {
    year: '1983',
    title: 'Adopsi Standar TCP/IP',
    era: 'Penyatuan Jaringan',
    summary:
      'Beragam jaringan kampus dan riset mulai memakai bahasa protokol yang sama yaitu TCP/IP agar bisa saling terhubung menjadi satu jaringan besar (internet).',
    impact: 'Semua komputer dari merek berbeda akhirnya dapat saling berkomunikasi tanpa batas.',
  },
  {
    year: '1991',
    title: 'World Wide Web (WWW)',
    era: 'Internet untuk Publik',
    summary:
      'Tim Berners-Lee memperkenalkan sistem halaman bertautan (HTML), alamat web (URL), HTTP, dan peramban web pertama.',
    impact: 'Internet menjadi ramah bagi pelajar, guru, dan masyarakat umum melalui situs web informatif.',
  },
  {
    year: '1999',
    title: 'Era Wi-Fi (IEEE 802.11b)',
    era: 'Koneksi Tanpa Kabel',
    summary:
      'Standar jaringan nirkabel Wi-Fi mulai masuk ke rumah, kantor, dan sekolah sehingga laptop tidak lagi terikat kabel LAN di meja.',
    impact: 'Mendorong pembelajaran mobile menggunakan tablet, Chromebook, dan laptop di ruang kelas.',
  },
  {
    year: 'Kini',
    title: 'Fiber Optic, 5G & Cloud Learning',
    era: 'Belajar Real-Time',
    summary:
      'Serat optik berkecepatan gigabit dan jaringan seluler modern mendukung video konferensi, kuis langsung, diskusi kelas, serta media belajar interaktif seperti AlgoLoka.',
    impact: 'Siswa di seluruh Indonesia dapat mengakses materi interaktif kapan saja dan dari mana saja.',
  },
];

export const InternetHistorySimulator: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = HISTORY_MILESTONES[activeIdx];

  return (
    <div className="card-surface rounded-2xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100">
            Garis Waktu Interaktif: Evolusi Internet
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Pilih setiap tonggak tahun untuk melihat perubahan teknologi jaringan dari 1969 hingga era Wi-Fi dan cloud.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
          <Clock className="w-4 h-4" />
          Tonggak {activeIdx + 1}/{HISTORY_MILESTONES.length}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {HISTORY_MILESTONES.map((item, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={item.year}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0284C7] dark:bg-[#0EA5E9] border-[#0284C7] dark:border-[#0EA5E9] text-white'
                  : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-[#38BDF8]'
              }`}
            >
              <p className={`font-mono text-base font-bold tabular-nums ${active ? 'text-white' : 'text-[#0F172A] dark:text-slate-100'}`}>
                {item.year}
              </p>
              <p className={`text-[11px] leading-snug mt-1 line-clamp-2 ${active ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'}`}>
                {item.title}
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-[#0F172A] dark:bg-[#070D19] border border-transparent dark:border-slate-800 text-slate-100 p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-700 pb-3">
          <div>
            <p className="font-mono text-xs text-sky-300">{current.era}</p>
            <h4 className="font-display text-xl font-bold text-white mt-0.5">
              {current.year} — {current.title}
            </h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={activeIdx === HISTORY_MILESTONES.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(HISTORY_MILESTONES.length - 1, i + 1))}
              className="px-3 py-1.5 rounded-lg bg-[#0284C7] text-xs font-semibold text-white hover:bg-sky-600 disabled:opacity-40 cursor-pointer"
            >
              Lanjut
            </button>
          </div>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">{current.summary}</p>
        <p className="text-xs text-emerald-300 leading-relaxed">
          <strong>Dampak pada pembelajaran:</strong> {current.impact}
        </p>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  SIMULATOR 6: Perbandingan Media Transmisi Kabel vs Nirkabel (Bab 4)       */
/* -------------------------------------------------------------------------- */

interface MediaProfile {
  id: 'utp' | 'fiber' | 'wifi';
  name: string;
  category: string;
  maxDistance: string;
  typicalSpeed: string;
  interference: string;
  relativeCost: string;
  bestFor: string;
  scores: { speed: number; range: number; stability: number; mobility: number };
}

const MEDIA_PROFILES: MediaProfile[] = [
  {
    id: 'utp',
    name: 'Kabel UTP Cat6 (RJ45)',
    category: 'Kabel Tembaga (Guided)',
    maxDistance: '±100 meter per segmen',
    typicalSpeed: '1 – 10 Gbps',
    interference: 'Sedang (rentan gangguan listrik kuat)',
    relativeCost: 'Terjangkau',
    bestFor: 'Komputer laboratorium informatika dan PC ruang tata usaha.',
    scores: { speed: 80, range: 45, stability: 90, mobility: 15 },
  },
  {
    id: 'fiber',
    name: 'Fiber Optic (Serat Optik)',
    category: 'Kabel Cahaya (Guided)',
    maxDistance: 'Hingga puluhan kilometer',
    typicalSpeed: '10 – 100+ Gbps',
    interference: 'Sangat tahan (kebal induksi listrik)',
    relativeCost: 'Tinggi',
    bestFor: 'Penghubung antar gedung sekolah (backbone) dan layanan ISP.',
    scores: { speed: 100, range: 100, stability: 98, mobility: 10 },
  },
  {
    id: 'wifi',
    name: 'Wi-Fi (IEEE 802.11)',
    category: 'Gelombang Radio (Unguided)',
    maxDistance: '±20–50 meter di dalam ruangan',
    typicalSpeed: '100 Mbps – 2+ Gbps',
    interference: 'Tinggi (dinding beton & perangkat lain)',
    relativeCost: 'Ekonomis untuk banyak perangkat',
    bestFor: 'Ponsel, tablet, dan laptop siswa yang berpindah-pindah ruang.',
    scores: { speed: 68, range: 35, stability: 62, mobility: 100 },
  },
];

export const TransmissionMediaSimulator: React.FC = () => {
  const [selectedId, setSelectedId] = useState<'utp' | 'fiber' | 'wifi'>('utp');
  const [distanceMeters, setDistanceMeters] = useState(40);
  const [needMobility, setNeedMobility] = useState(false);

  const selected = MEDIA_PROFILES.find((m) => m.id === selectedId) || MEDIA_PROFILES[0];

  const recommendation =
    distanceMeters > 100
      ? {
          media: 'Fiber Optic',
          reason: `Jarak ${distanceMeters} meter melampaui batas efektif kabel UTP (±100 m) maupun Wi-Fi, sehingga serat optik paling aman dan cepat.`,
        }
      : needMobility
      ? {
          media: 'Wi-Fi (Access Point)',
          reason: `Perangkat perlu bergerak bebas pada jarak ${distanceMeters} meter. Pasang Access Point di lokasi terbuka agar sinyal tetap kuat.`,
        }
      : {
          media: 'Kabel UTP Cat6',
          reason: `Untuk perangkat tetap berjarak ${distanceMeters} meter di dalam gedung, UTP Cat6 paling ekonomis sekaligus stabil.`,
        };

  return (
    <div className="card-surface rounded-2xl p-6 space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100">
          Simulator Pemilihan Media Transmisi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Bandingkan karakteristik kabel UTP, Fiber Optic, dan Wi-Fi lalu uji rekomendasi media berdasarkan kebutuhan jarak dan mobilitas.
        </p>
      </div>

      {/* Media Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {MEDIA_PROFILES.map((m) => {
          const active = m.id === selectedId;
          const Icon = m.id === 'wifi' ? Wifi : m.id === 'fiber' ? Radio : Cable;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-50 dark:bg-sky-950/50 border-[#0284C7] dark:border-[#38BDF8] text-[#0F172A] dark:text-slate-100'
                  : 'bg-slate-50/70 dark:bg-[#0B1120] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Icon className={`w-5 h-5 mb-2 ${active ? 'text-[#0284C7] dark:text-[#38BDF8]' : 'text-slate-500 dark:text-slate-400'}`} />
              <p className="text-sm font-semibold">{m.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.category}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-slate-500 dark:text-slate-400">Jarak Efektif</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{selected.maxDistance}</p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400">Kecepatan Umum</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">{selected.typicalSpeed}</p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400">Ketahanan Gangguan</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{selected.interference}</p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400">Biaya Instalasi</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{selected.relativeCost}</p>
            </div>
          </div>
          <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            {[
              { label: 'Kecepatan', value: selected.scores.speed },
              { label: 'Jarak Jangkau', value: selected.scores.range },
              { label: 'Stabilitas Sinyal', value: selected.scores.stability },
              { label: 'Mobilitas Perangkat', value: selected.scores.mobility },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>{bar.label}</span>
                  <span className="font-mono tabular-nums">{bar.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0284C7] dark:bg-[#38BDF8] transition-all duration-300"
                    style={{ width: `${bar.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-5 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">Uji Skenario Sekolah</p>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                <label htmlFor="media-distance-range">Jarak antar perangkat</label>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {distanceMeters} meter
                </span>
              </div>
              <input
                id="media-distance-range"
                type="range"
                min={5}
                max={500}
                step={5}
                value={distanceMeters}
                onChange={(e) => setDistanceMeters(Number(e.target.value))}
                className="w-full edu-slider"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={needMobility}
                onChange={(e) => setNeedMobility(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 accent-[#0284C7] dark:accent-[#38BDF8]"
              />
              <span>Perangkat sering berpindah tempat (laptop/ponsel/tablet)</span>
            </label>
          </div>

          <div className="rounded-xl bg-[#0F172A] dark:bg-[#070D19] border border-transparent dark:border-slate-800 text-slate-100 p-4 space-y-1.5">
            <p className="text-xs font-mono text-sky-300">REKOMENDASI OTOMATIS</p>
            <p className="font-display text-lg font-bold text-white">{recommendation.media}</p>
            <p className="text-xs text-slate-300 leading-relaxed">{recommendation.reason}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

