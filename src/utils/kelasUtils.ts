export const SCHOOL_NAME = 'SMP Negeri 01 Belitang Mulya';

export const KELAS_GROUPS: { grade: string; label: string; classes: string[] }[] = [
  {
    grade: 'VII',
    label: 'Kelas VII',
    classes: ['VII.1', 'VII.2', 'VII.3', 'VII.4', 'VII.5'],
  },
  {
    grade: 'VIII',
    label: 'Kelas VIII',
    classes: ['VIII.1', 'VIII.2', 'VIII.3', 'VIII.4', 'VIII.5'],
  },
  {
    grade: 'IX',
    label: 'Kelas IX',
    classes: ['IX.1', 'IX.2', 'IX.3', 'IX.4', 'IX.5', 'IX.6', 'IX.7', 'IX.8'],
  },
];

export const DAFTAR_KELAS: string[] = KELAS_GROUPS.flatMap((g) => g.classes);

export function normalizeKelas(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (!cleaned) return '';

  // Handle formats like 9.1, 9A, IX-1, IX.1
  const match = cleaned.match(/^(7|8|9|VII|VIII|IX)[.\-\s]?([1-8A-H])$/);
  if (!match) return raw.trim().slice(0, 30);

  const gradeMap: Record<string, string> = {
    '7': 'VII',
    '8': 'VIII',
    '9': 'IX',
    VII: 'VII',
    VIII: 'VIII',
    IX: 'IX',
  };
  const letterMap: Record<string, string> = {
    A: '1',
    B: '2',
    C: '3',
    D: '4',
    E: '5',
    F: '6',
    G: '7',
    H: '8',
  };

  const grade = gradeMap[match[1]] || match[1];
  const section = letterMap[match[2]] || match[2];
  return `${grade}.${section}`;
}
