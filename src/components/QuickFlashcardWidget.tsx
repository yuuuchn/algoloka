import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  RefreshCw,
  RotateCw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { CelebrationBurst } from './CelebrationBurst';

interface FlashcardItem {
  id: string;
  topic: string;
  front: string;
  back: string;
  example: string;
}

interface QuickQuizItem {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-lan',
    topic: 'Jenis Jaringan',
    front: 'Apa bedanya LAN dan WAN?',
    back: 'LAN mencakup area kecil seperti 1 lab komputer atau rumah. WAN mencakup jarak sangat luas antar kota bahkan antar negara (contohnya internet).',
    example: 'Contoh LAN: komputer di Lab Komputer SMP saling terhubung.',
  },
  {
    id: 'fc-ip',
    topic: 'Alamat Data',
    front: 'Untuk apa Alamat IP (IP Address)?',
    back: 'IP Address adalah alamat unik setiap perangkat agar paket data tahu persis ke mana harus dikirim dan ke mana balasannya kembali.',
    example: 'Contoh IPv4 lokal: 192.168.1.10',
  },
  {
    id: 'fc-dns',
    topic: 'Cara Kerja Web',
    front: 'Apa tugas DNS saat kita buka website?',
    back: 'DNS menerjemahkan nama website yang mudah diingat manusia menjadi alamat IP angka yang dipahami komputer.',
    example: 'Seperti buku kontak di HP: ketik nama, keluar nomornya.',
  },
  {
    id: 'fc-router-switch',
    topic: 'Perangkat Jaringan',
    front: 'Router vs Switch, apa bedanya?',
    back: 'Switch menghubungkan banyak komputer dalam 1 jaringan lokal (LAN). Router menghubungkan jaringan yang berbeda (misal LAN sekolah ke internet).',
    example: 'Di rumah, kotak Wi-Fi modem biasanya merangkap router & access point.',
  },
  {
    id: 'fc-fiber',
    topic: 'Media Transmisi',
    front: 'Kenapa Fiber Optic sangat cepat?',
    back: 'Karena mengirim data memakai pulsa cahaya di dalam serat kaca tipis, sehingga minim gangguan listrik dan stabil di jarak jauh.',
    example: 'Cocok untuk jalur internet utama antar gedung dan antar kota.',
  },
  {
    id: 'fc-star',
    topic: 'Topologi',
    front: 'Mengapa Topologi Star banyak dipakai sekolah?',
    back: 'Kalau 1 kabel komputer putus, komputer lain tetap menyala normal karena semua terhubung sendiri-sendiri ke Switch di tengah.',
    example: 'Mudah dicari saat ada 1 PC yang tidak tersambung internet.',
  },
  {
    id: 'fc-phishing',
    topic: 'Keamanan Digital',
    front: 'Apa itu Phishing?',
    back: 'Trik penipuan online yang menyamar sebagai pesan atau situs resmi untuk mencuri kata sandi dan data pribadimu.',
    example: 'Waspada tautan hadiah gratis yang meminta password akun!',
  },
  {
    id: 'fc-arpanet',
    topic: 'Sejarah Internet',
    front: 'Apa cikal bakal internet pada tahun 1969?',
    back: 'ARPANET, jaringan riset komputer pertama di Amerika Serikat yang menghubungkan beberapa universitas dan menjadi fondasi internet modern.',
    example: 'Dulu hanya untuk teks riset, sekarang dipakai miliaran orang.',
  },
];

const QUICK_QUIZ: QuickQuizItem[] = [
  {
    id: 'qq-1',
    topic: 'Perangkat',
    question: 'Di lab komputer ada 20 PC yang ingin terhubung satu sama lain dalam 1 ruangan. Alat penghubung utamanya adalah?',
    options: ['Switch', 'Monitor', 'Printer', 'Proyektor'],
    correctIndex: 0,
    explanation: 'Switch menghubungkan banyak perangkat dalam satu jaringan lokal (LAN) memakai kabel LAN.',
  },
  {
    id: 'qq-2',
    topic: 'Media',
    question: 'Kabel jaringan yang mengirim data menggunakan gelombang cahaya berkecepatan tinggi adalah?',
    options: ['Kabel Koaksial', 'Fiber Optic', 'Kabel Telepon', 'Kabel USB'],
    correctIndex: 1,
    explanation: 'Fiber optic memanfaatkan serat kaca dan cahaya sehingga sangat cepat serta tahan gangguan listrik.',
  },
  {
    id: 'qq-3',
    topic: 'Keamanan',
    question: 'Kamu menerima chat: "Selamat! Klik link ini & masukkan password akunmu." Apa tindakan paling aman?',
    options: [
      'Langsung klik dan isi password',
      'Kirimkan ke grup kelas biar ramai',
      'Abaikan & laporkan karena ciri phishing',
      'Pakai tanggal lahir sebagai password',
    ],
    correctIndex: 2,
    explanation: 'Pesan iming-iming hadiah yang meminta kata sandi adalah ciri klasik penipuan phishing.',
  },
  {
    id: 'qq-4',
    topic: 'Jenis Jaringan',
    question: 'Earphone Bluetooth yang terhubung ke HP-mu termasuk jenis jaringan apa?',
    options: ['PAN', 'MAN', 'WAN', 'LAN Antar Kota'],
    correctIndex: 0,
    explanation: 'PAN (Personal Area Network) mencakup jarak sangat dekat di sekitar tubuh pengguna (± 10 meter).',
  },
  {
    id: 'qq-5',
    topic: 'Topologi',
    question: 'Pada topologi Star, jika satu kabel ke komputer siswa nomor 5 putus, apa yang terjadi pada komputer lain?',
    options: [
      'Semua komputer langsung mati',
      'Hanya komputer nomor 5 yang terputus',
      'Router otomatis terbakar',
      'Internet menjadi 2x lebih cepat',
    ],
    correctIndex: 1,
    explanation: 'Itulah keunggulan topologi Star: kerusakan pada satu cabang kabel tidak melumpuhkan jaringan lain.',
  },
  {
    id: 'qq-6',
    topic: 'Protokol',
    question: 'Ikon gembok kecil (HTTPS) di bilah alamat browser menandakan bahwa...',
    options: [
      'Situs hanya bisa dibuka di HP',
      'Komunikasi data dienkripsi lebih aman',
      'Wi-Fi sedang tidak ada kuota',
      'Komputer harus segera dimatikan',
    ],
    correctIndex: 1,
    explanation: 'HTTPS mengenkripsi data antara browser dan server agar lebih sulit disadap pihak lain.',
  },
];

const STREAK_KEY = 'algoloka_warmup_streak';

export const QuickFlashcardWidget: React.FC = () => {
  const [mode, setMode] = useState<'flashcard' | 'quiz'>('flashcard');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [quizIndex, setQuizIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [streak, setStreak] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(STREAK_KEY) || '0');
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [burstTrigger, setBurstTrigger] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(STREAK_KEY, String(streak));
    } catch {
      // Ignore storage errors
    }
  }, [streak]);

  const card = FLASHCARDS[cardIndex];
  const quiz = QUICK_QUIZ[quizIndex];

  const handleNextCard = () => {
    setFlipped(false);
    window.setTimeout(() => {
      setCardIndex((prev) => (prev + 1) % FLASHCARDS.length);
    }, 120);
  };

  const handleShuffleCard = () => {
    setFlipped(false);
    window.setTimeout(() => {
      setCardIndex((prev) => {
        if (FLASHCARDS.length <= 1) return 0;
        let next = prev;
        while (next === prev) {
          next = Math.floor(Math.random() * FLASHCARDS.length);
        }
        return next;
      });
    }, 120);
  };

  const handleAnswerQuickQuiz = (idx: number) => {
    if (pickedOption !== null) return;
    setPickedOption(idx);
    if (idx === quiz.correctIndex) {
      setStreak((prev) => {
        const next = prev + 1;
        if (next === 3 || next === 5 || next % 5 === 0) {
          setBurstTrigger((b) => b + 1);
        }
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handleNextQuickQuiz = () => {
    setPickedOption(null);
    setQuizIndex((prev) => (prev + 1) % QUICK_QUIZ.length);
  };

  return (
    <section
      aria-label="Latihan cepat interaktif"
      className="card-surface rounded-2xl p-5 space-y-3.5 h-full flex flex-col justify-between"
    >
      <CelebrationBurst trigger={burstTrigger} />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
            Pemanasan Interaktif
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Balik kartu atau tebak cepat sebelum belajar.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {streak > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              {streak}
            </span>
          )}
          <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
            <button
              type="button"
              onClick={() => setMode('flashcard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                mode === 'flashcard'
                  ? 'bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              Kartu Balik
            </button>
            <button
              type="button"
              onClick={() => setMode('quiz')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                mode === 'quiz'
                  ? 'bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              Tebak Cepat
            </button>
          </div>
        </div>
      </div>

      {mode === 'flashcard' ? (
        <div className="space-y-3">
          <button
            type="button"
            aria-label={flipped ? 'Balik kartu ke pertanyaan' : 'Balik kartu untuk melihat jawaban'}
            onClick={() => setFlipped((f) => !f)}
            className="flip-scene w-full text-left cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] rounded-xl"
          >
            <div className={`flip-card ${flipped ? 'is-flipped' : ''}`}>
              {/* Front */}
              <div className="flip-face rounded-xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/35 p-4 sm:p-5 flex flex-col justify-between gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#0284C7] dark:text-sky-400">
                    {card.topic}
                  </span>
                  <span className="font-mono tabular-nums">
                    {cardIndex + 1} / {FLASHCARDS.length}
                  </span>
                </div>
                <p className="font-display text-base sm:text-xl font-bold text-[#0F172A] dark:text-white text-center text-balance leading-snug py-1">
                  {card.front}
                </p>
                <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 text-center">
                  <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Ketuk kartu untuk melihat jawaban</span>
                </div>
              </div>

              {/* Back */}
              <div className="flip-face flip-face-back rounded-xl border border-emerald-300 dark:border-emerald-700/80 bg-emerald-50/70 dark:bg-emerald-950/35 p-4 sm:p-5 flex flex-col justify-between gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                  <span className="text-emerald-700 dark:text-emerald-400">Jawaban Singkat</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {card.topic}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                    {card.back}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {card.example}
                  </p>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 text-center">
                  <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Ketuk untuk kembali</span>
                </div>
              </div>
            </div>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleShuffleCard}
              className="btn-press flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5 shrink-0" />
              Acak Kartu
            </button>
            <button
              type="button"
              onClick={handleNextCard}
              className="btn-press flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 cursor-pointer whitespace-nowrap"
            >
              Kartu Berikutnya
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-[#0284C7] dark:text-sky-400">
              {quiz.topic}
            </span>
            <span className="font-mono tabular-nums">
              Soal {quizIndex + 1} / {QUICK_QUIZ.length}
            </span>
          </div>

          <p className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-white leading-relaxed">
            {quiz.question}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {quiz.options.map((opt, idx) => {
              const answered = pickedOption !== null;
              const isChosen = pickedOption === idx;
              const isRight = idx === quiz.correctIndex;
              let cls =
                'bg-slate-50/80 dark:bg-[#0F172A] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#0284C7] dark:hover:border-sky-400';
              if (answered) {
                if (isRight) {
                  cls =
                    'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-950 dark:text-emerald-200 font-semibold';
                } else if (isChosen) {
                  cls =
                    'bg-red-50 dark:bg-red-950/50 border-red-400 text-red-950 dark:text-red-200';
                } else {
                  cls =
                    'bg-slate-50/40 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() => handleAnswerQuickQuiz(idx)}
                  className={`btn-press text-left rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span>{opt}</span>
                  {answered && isRight && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {answered && isChosen && !isRight && (
                    <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {pickedOption !== null && (
            <div
              className={`animate-pop rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs leading-relaxed ${
                pickedOption === quiz.correctIndex
                  ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                  : 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200'
              }`}
            >
              <span className="max-w-xl">
                <strong>
                  {pickedOption === quiz.correctIndex ? 'Mantap, benar!' : 'Belum tepat:'}
                </strong>{' '}
                {quiz.explanation}
              </span>
              <button
                type="button"
                onClick={handleNextQuickQuiz}
                className="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 cursor-pointer shrink-0"
              >
                Soal Berikutnya
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
