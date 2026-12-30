import React, { useState } from 'react';
import {
  Activity,
  Cable,
  Clock,
  Cloud,
  Globe,
  KeyRound,
  Laptop,
  Link2,
  Monitor,
  Network,
  Package,
  Pause,
  Play,
  Router,
  Server,
  ShieldCheck,
  Wifi,
} from 'lucide-react';

interface ModuleSectionDiagramProps {
  moduleId: string;
  sectionIndex: number;
}

export const ModuleSectionDiagram: React.FC<ModuleSectionDiagramProps> = ({
  moduleId,
  sectionIndex,
}) => {
  const [paused, setPaused] = useState(false);
  const flowClass = `diagram-flow ${paused ? 'is-paused' : ''}`;

  const renderFooter = (caption: string) => (
    <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
      <span>{caption}</span>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Putar animasi diagram' : 'Jeda animasi diagram'}
        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-sky-300 hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors cursor-pointer shrink-0"
      >
        {paused ? (
          <>
            <Play className="w-3 h-3" aria-hidden="true" />
            Putar
          </>
        ) : (
          <>
            <Pause className="w-3 h-3" aria-hidden="true" />
            Jeda
          </>
        )}
      </button>
    </figcaption>
  );

  if (moduleId === 'modul-1' && sectionIndex === 1) {
    return (
      <figure className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1120] p-4 sm:p-5 space-y-2.5">
        <svg
          viewBox="0 0 640 224"
          className="w-full h-auto"
          role="img"
          aria-labelledby="diag-m1-title"
        >
          <title id="diag-m1-title">Perbandingan Arsitektur Client-Server dan Peer-to-Peer</title>

          {/* Left: Client-Server */}
          <rect x="12" y="12" width="296" height="200" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="160" y="36" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold">
            Client-Server
          </text>

          {/* Server */}
          <rect x="102" y="50" width="116" height="36" rx="9" className="fill-[#0284C7] dark:fill-sky-500" />
          <Server x={114} y={60} width={16} height={16} className="text-white dark:text-slate-950" />
          <text x="136" y="72" textAnchor="start" className="fill-white dark:fill-slate-950 text-[11px] font-bold">
            Server Pusat
          </text>

          {/* Animated Lines to clients */}
          <line x1="160" y1="86" x2="68" y2="146" className={`stroke-sky-500 dark:stroke-sky-400 ${flowClass}`} strokeWidth="2.2" />
          <line x1="160" y1="86" x2="160" y2="146" className={`stroke-sky-500 dark:stroke-sky-400 ${flowClass}`} strokeWidth="2.2" />
          <line x1="160" y1="86" x2="252" y2="146" className={`stroke-sky-500 dark:stroke-sky-400 ${flowClass}`} strokeWidth="2.2" />

          {/* Clients */}
          {[
            { x: 28, label: 'PC 1', Icon: Monitor },
            { x: 120, label: 'PC 2', Icon: Monitor },
            { x: 212, label: 'Laptop', Icon: Laptop },
          ].map(({ x, label, Icon }) => (
            <g key={label}>
              <rect x={x} y="146" width="80" height="36" rx="9" className="fill-sky-50 dark:fill-sky-950/60 stroke-sky-300 dark:stroke-sky-700" strokeWidth="1.5" />
              <Icon x={x + 10} y={157} width={14} height={14} className="text-[#0284C7] dark:text-sky-400" />
              <text x={x + 29} y="168" textAnchor="start" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">
                {label}
              </text>
            </g>
          ))}

          {/* Right: Peer-to-Peer */}
          <rect x="332" y="12" width="296" height="200" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="480" y="36" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold">
            Peer-to-Peer (P2P)
          </text>

          {/* Animated Mesh lines */}
          <line x1="480" y1="82" x2="402" y2="152" className={`stroke-emerald-500 dark:stroke-emerald-400 ${flowClass}`} strokeWidth="2.2" />
          <line x1="480" y1="82" x2="558" y2="152" className={`stroke-emerald-500 dark:stroke-emerald-400 ${flowClass}`} strokeWidth="2.2" />
          <line x1="402" y1="164" x2="558" y2="164" className={`stroke-emerald-500 dark:stroke-emerald-400 ${flowClass}`} strokeWidth="2.2" />

          {[
            { x: 440, y: 52, label: 'PC A' },
            { x: 362, y: 146, label: 'PC B' },
            { x: 518, y: 146, label: 'PC C' },
          ].map((p) => (
            <g key={p.label}>
              <rect x={p.x} y={p.y} width="80" height="36" rx="9" className="fill-emerald-50 dark:fill-emerald-950/50 stroke-emerald-400 dark:stroke-emerald-700" strokeWidth="1.5" />
              <Monitor x={p.x + 12} y={p.y + 11} width={14} height={14} className="text-emerald-700 dark:text-emerald-400" />
              <text x={p.x + 32} y={p.y + 22} textAnchor="start" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">
                {p.label}
              </text>
            </g>
          ))}
        </svg>
        {renderFooter('Gambar 1.1: Client-Server bergantung pada satu server pusat, sedangkan Peer-to-Peer menghubungkan perangkat secara setara.')}
      </figure>
    );
  }

  if (moduleId === 'modul-2' && sectionIndex === 0) {
    const steps = [
      { x: 20, year: '1969', title: 'ARPANET', sub: '4 komputer riset', Icon: Clock },
      { x: 175, year: '1989', title: 'World Wide Web', sub: 'Halaman & tautan', Icon: Globe },
      { x: 330, year: '1997', title: 'Era Wi-Fi', sub: 'Koneksi nirkabel', Icon: Wifi },
      { x: 485, year: 'Kini', title: 'Fiber & Cloud', sub: 'Cepat & global', Icon: Cloud },
    ];
    return (
      <figure className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1120] p-4 sm:p-5 space-y-2.5">
        <svg viewBox="0 0 640 144" className="w-full h-auto" role="img" aria-labelledby="diag-m2-title">
          <title id="diag-m2-title">Linimasa Evolusi Internet</title>
          <line x1="60" y1="72" x2="580" y2="72" className={`stroke-sky-400 dark:stroke-sky-600 ${flowClass}`} strokeWidth="3" />
          {steps.map(({ x, year, title, sub, Icon }) => (
            <g key={year}>
              <rect x={x} y="22" width="135" height="100" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
              <rect x={x + 12} y="34" width="48" height="20" rx="6" className="fill-[#0284C7] dark:fill-sky-500" />
              <text x={x + 36} y="48" textAnchor="middle" className="fill-white dark:fill-slate-950 text-[10px] font-bold">
                {year}
              </text>
              <Icon x={x + 104} y={35} width={17} height={17} className="text-[#0284C7] dark:text-sky-400" />
              <text x={x + 12} y="78" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">
                {title}
              </text>
              <text x={x + 12} y="98" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                {sub}
              </text>
            </g>
          ))}
        </svg>
        {renderFooter('Gambar 2.1: Perkembangan internet dari jaringan riset ARPANET hingga layanan cloud modern.')}
      </figure>
    );
  }

  if (moduleId === 'modul-3' && sectionIndex === 0) {
    return (
      <figure className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1120] p-4 sm:p-5 space-y-2.5">
        <svg viewBox="0 0 640 160" className="w-full h-auto" role="img" aria-labelledby="diag-m3-title">
          <title id="diag-m3-title">Perjalanan Paket Data dan Alamat IP</title>

          {/* Pengirim */}
          <rect x="14" y="30" width="134" height="96" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <Laptop x={72} y={40} width={18} height={18} className="text-[#0284C7] dark:text-sky-400" />
          <text x="81" y="72" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">Pengirim</text>
          <text x="81" y="90" textAnchor="middle" className="fill-[#0284C7] dark:fill-sky-400 text-[10px] font-mono">192.168.1.5</text>
          <text x="81" y="108" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">Pecah jadi paket</text>

          <line x1="148" y1="78" x2="206" y2="78" className={`stroke-sky-500 dark:stroke-sky-400 ${flowClass}`} strokeWidth="2.5" />

          {/* Paket 1, 2, 3 */}
          {[
            { y: 26, label: 'Paket 1/3' },
            { y: 63, label: 'Paket 2/3' },
            { y: 100, label: 'Paket 3/3' },
          ].map((pk) => (
            <g key={pk.label}>
              <rect x="206" y={pk.y} width="114" height="28" rx="7" className="fill-sky-100 dark:fill-sky-900/60 stroke-sky-400 dark:stroke-sky-600" strokeWidth="1.2" />
              <Package x={218} y={pk.y + 7} width={14} height={14} className="text-[#0284C7] dark:text-sky-300" />
              <text x="238" y={pk.y + 18} textAnchor="start" className="fill-sky-900 dark:fill-sky-200 text-[10px] font-mono font-bold">
                {pk.label}
              </text>
            </g>
          ))}

          <line x1="320" y1="78" x2="368" y2="78" className={`stroke-sky-500 dark:stroke-sky-400 ${flowClass}`} strokeWidth="2.5" />

          {/* Router */}
          <rect x="368" y="40" width="98" height="76" rx="12" className="fill-[#0284C7] dark:fill-sky-500" />
          <Router x={408} y={49} width={18} height={18} className="text-white dark:text-slate-950" />
          <text x="417" y="82" textAnchor="middle" className="fill-white dark:fill-slate-950 text-[12px] font-bold">Router</text>
          <text x="417" y="100" textAnchor="middle" className="fill-sky-100 dark:fill-slate-900 text-[10px]">Cari rute terbaik</text>

          <line x1="466" y1="78" x2="492" y2="78" className={`stroke-emerald-500 dark:stroke-emerald-400 ${flowClass}`} strokeWidth="2.5" />

          {/* Tujuan */}
          <rect x="492" y="30" width="134" height="96" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <Server x={550} y={40} width={18} height={18} className="text-emerald-600 dark:text-emerald-400" />
          <text x="559" y="72" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">Penerima</text>
          <text x="559" y="90" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[10px] font-mono">103.24.10.8</text>
          <text x="559" y="108" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">Susun ulang data</text>
        </svg>
        {renderFooter('Gambar 3.1: Data dipecah menjadi paket-paket kecil dengan alamat IP tujuan sebelum diarahkan oleh router.')}
      </figure>
    );
  }

  if (moduleId === 'modul-4' && sectionIndex === 0) {
    const media = [
      { x: 16, name: 'Kabel UTP', type: 'Sinyal Listrik', range: 'Jarak ~100 m', stroke: 'stroke-amber-500', iconClass: 'text-amber-600 dark:text-amber-400', Icon: Cable },
      { x: 224, name: 'Fiber Optic', type: 'Pulsa Cahaya', range: 'Jarak Puluhan km', stroke: 'stroke-[#0284C7] dark:stroke-sky-400', iconClass: 'text-[#0284C7] dark:text-sky-400', Icon: Activity },
      { x: 432, name: 'Wi-Fi / Radio', type: 'Gelombang Nirkabel', range: 'Fleksibel tanpa kabel', stroke: 'stroke-emerald-500', iconClass: 'text-emerald-600 dark:text-emerald-400', Icon: Wifi },
    ];
    return (
      <figure className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1120] p-4 sm:p-5 space-y-2.5">
        <svg viewBox="0 0 640 144" className="w-full h-auto" role="img" aria-labelledby="diag-m4-title">
          <title id="diag-m4-title">Perbandingan Media Transmisi Jaringan</title>
          {media.map(({ x, name, type, range, stroke, iconClass, Icon }) => (
            <g key={name}>
              <rect x={x} y="12" width="192" height="120" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
              <Icon x={x + 18} y={29} width={18} height={18} className={iconClass} />
              <text x={x + 44} y="43" className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold">{name}</text>
              <line x1={x + 20} y1="64" x2={x + 172} y2="64" className={`${stroke} ${flowClass}`} strokeWidth="2.5" strokeLinecap="round" />
              <text x={x + 20} y="88" className="fill-slate-700 dark:fill-slate-300 text-[11px] font-medium">{type}</text>
              <text x={x + 20} y="110" className="fill-slate-500 dark:fill-slate-400 text-[11px]">{range}</text>
            </g>
          ))}
        </svg>
        {renderFooter('Gambar 4.1: Tiga media transmisi utama memiliki cara hantar sinyal dan jangkauan jarak yang berbeda.')}
      </figure>
    );
  }

  if (moduleId === 'modul-5' && sectionIndex === 1) {
    return (
      <figure className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1120] p-4 sm:p-5 space-y-2.5">
        <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-labelledby="diag-m5-title">
          <title id="diag-m5-title">Diagram Topologi Star, Bus, dan Ring</title>

          {/* Star */}
          <rect x="12" y="12" width="196" height="166" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="110" y="34" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">Topologi Star</text>
          <line x1="110" y1="104" x2="110" y2="58" className={`stroke-sky-500 dark:stroke-sky-400 ${flowClass}`} strokeWidth="2.2" />
          <line x1="110" y1="104" x2="54" y2="144" className={`stroke-sky-500 dark:stroke-sky-400 ${flowClass}`} strokeWidth="2.2" />
          <line x1="110" y1="104" x2="166" y2="144" className={`stroke-sky-500 dark:stroke-sky-400 ${flowClass}`} strokeWidth="2.2" />
          <rect x="78" y="90" width="64" height="26" rx="7" className="fill-[#0284C7] dark:fill-sky-500" />
          <Network x={84} y={97} width={12} height={12} className="text-white dark:text-slate-950" />
          <text x="100" y="106" textAnchor="start" className="fill-white dark:fill-slate-950 text-[9.5px] font-bold">Switch</text>
          {[
            { cx: 110, cy: 56 },
            { cx: 54, cy: 144 },
            { cx: 166, cy: 144 },
          ].map((pt, i) => (
            <g key={i}>
              <circle cx={pt.cx} cy={pt.cy} r="13" className="fill-sky-100 dark:fill-sky-900 stroke-sky-500" strokeWidth="1.5" />
              <Monitor x={pt.cx - 7} y={pt.cy - 7} width={14} height={14} className="text-[#0284C7] dark:text-sky-300" />
            </g>
          ))}

          {/* Bus */}
          <rect x="222" y="12" width="196" height="166" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="320" y="34" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">Topologi Bus</text>
          <line x1="246" y1="114" x2="394" y2="114" className={`stroke-amber-500 ${flowClass}`} strokeWidth="3.5" />
          {[268, 320, 372].map((cx) => (
            <g key={cx}>
              <line x1={cx} y1="114" x2={cx} y2="70" className="stroke-amber-500" strokeWidth="2" />
              <circle cx={cx} cy="68" r="13" className="fill-amber-100 dark:fill-amber-900/60 stroke-amber-500" strokeWidth="1.5" />
              <Monitor x={cx - 7} y={61} width={14} height={14} className="text-amber-700 dark:text-amber-300" />
            </g>
          ))}
          <text x="320" y="146" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">1 kabel utama (backbone)</text>

          {/* Ring */}
          <rect x="432" y="12" width="196" height="166" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="530" y="34" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">Topologi Ring</text>
          <circle cx="530" cy="106" r="40" className={`fill-none stroke-emerald-500 dark:stroke-emerald-400 ${flowClass}`} strokeWidth="2.5" />
          {[
            { cx: 530, cy: 66 },
            { cx: 492, cy: 126 },
            { cx: 568, cy: 126 },
          ].map((pt, i) => (
            <g key={i}>
              <circle cx={pt.cx} cy={pt.cy} r="13" className="fill-emerald-100 dark:fill-emerald-900 stroke-emerald-500" strokeWidth="1.5" />
              <Monitor x={pt.cx - 7} y={pt.cy - 7} width={14} height={14} className="text-emerald-700 dark:text-emerald-300" />
            </g>
          ))}
        </svg>
        {renderFooter('Gambar 5.1: Perbedaan susunan kabel pada topologi Star (switch pusat), Bus (1 jalur), dan Ring (melingkar).')}
      </figure>
    );
  }

  if (moduleId === 'modul-6' && sectionIndex === 0) {
    return (
      <figure className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1120] p-4 sm:p-5 space-y-2.5">
        <svg viewBox="0 0 640 150" className="w-full h-auto" role="img" aria-labelledby="diag-m6-title">
          <title id="diag-m6-title">Lapisan Perlindungan Keamanan Digital</title>
          <rect x="20" y="24" width="160" height="102" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <Link2 x={91} y={36} width={18} height={18} className="text-[#0284C7] dark:text-sky-400" />
          <text x="100" y="74" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">1. Cek Tautan</text>
          <text x="100" y="96" textAnchor="middle" className="fill-[#0284C7] dark:fill-sky-400 text-[11px] font-mono">https://</text>

          <line x1="180" y1="75" x2="236" y2="75" className={`stroke-sky-500 dark:stroke-sky-400 ${flowClass}`} strokeWidth="2.5" />

          <rect x="236" y="24" width="168" height="102" rx="12" className="fill-white dark:fill-[#111A2E] stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.5" />
          <KeyRound x={311} y={36} width={18} height={18} className="text-amber-600 dark:text-amber-400" />
          <text x="320" y="74" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">2. Sandi Kuat + 2FA</text>
          <text x="320" y="96" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px]">Jangan bagi OTP</text>

          <line x1="404" y1="75" x2="460" y2="75" className={`stroke-emerald-500 dark:stroke-emerald-400 ${flowClass}`} strokeWidth="2.5" />

          <rect x="460" y="24" width="160" height="102" rx="12" className="fill-emerald-50 dark:fill-emerald-950/50 stroke-emerald-400 dark:stroke-emerald-700" strokeWidth="1.5" />
          <ShieldCheck x={531} y={36} width={18} height={18} className="text-emerald-700 dark:text-emerald-400" />
          <text x="540" y="74" textAnchor="middle" className="fill-emerald-900 dark:fill-emerald-200 text-[12px] font-bold">Akun Terlindungi</text>
          <text x="540" y="96" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[11px]">Aman dari phishing</text>
        </svg>
        {renderFooter('Gambar 6.1: Kebiasaan memeriksa HTTPS dan mengaktifkan 2FA melindungi akun siswa dari penipuan phishing.')}
      </figure>
    );
  }

  return null;
};
