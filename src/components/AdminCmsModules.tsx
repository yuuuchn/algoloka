import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  deleteCmsModule,
  saveCmsModule,
  seedDefaultModulesToCloud,
} from '../lib/storage';
import { LearningModule, SimulatorType } from '../types';

interface AdminCmsModulesProps {
  modules: LearningModule[];
  onRefresh: () => Promise<void>;
  onNotify: (tone: 'success' | 'info' | 'warning' | 'error', message: string) => void;
}

const SIMULATOR_OPTIONS: { id: SimulatorType; label: string }[] = [
  { id: 'net-classify', label: 'Klasifikasi PAN/LAN/MAN/WAN' },
  { id: 'internet-history', label: 'Garis Waktu Sejarah Internet' },
  { id: 'ip-packet', label: 'Validator IPv4 & Paket DNS' },
  { id: 'transmission-media', label: 'Perbandingan Media Transmisi' },
  { id: 'topology', label: 'Topologi Star/Bus/Ring' },
  { id: 'troubleshoot', label: 'Troubleshooting DNS' },
];

export const AdminCmsModules: React.FC<AdminCmsModulesProps> = ({
  modules,
  onRefresh,
  onNotify,
}) => {
  const [editing, setEditing] = useState<LearningModule | null>(null);
  const [objectivesText, setObjectivesText] = useState('');
  const [sectionTitle, setSectionTitle] = useState('');
  const [sectionBody, setSectionBody] = useState('');
  const [sectionPoints, setSectionPoints] = useState('');
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<LearningModule | null>(null);

  useEffect(() => {
    if (!editing && !confirmDelete) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDelete) setConfirmDelete(null);
        else if (editing) setEditing(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editing, confirmDelete]);

  const openEditor = (mod: LearningModule) => {
    setEditing({ ...mod });
    setObjectivesText(mod.objectives.join('\n'));
    const first = mod.sections[0];
    setSectionTitle(first?.title || '');
    setSectionBody(first?.body || '');
    setSectionPoints((first?.keyPoints || []).join('\n'));
  };

  const openNewModule = () => {
    const nextOrder = modules.length + 1;
    const ch = String(nextOrder).padStart(2, '0');
    const blank: LearningModule = {
      id: `modul-${Date.now().toString(36)}`,
      chapterNumber: ch,
      order: nextOrder,
      shortTitle: '',
      title: '',
      subtitle: '',
      durationMinutes: 15,
      objectives: [],
      sections: [],
      simulatorType: 'net-classify',
      quiz: [],
    };
    openEditor(blank);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) {
      onNotify('warning', 'Judul modul wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const updatedSections = [...editing.sections];
      const primarySection = {
        title: sectionTitle.trim() || 'Materi Utama',
        body: sectionBody.trim() || editing.subtitle.trim(),
        keyPoints: sectionPoints
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        codeExample: updatedSections[0]?.codeExample || '',
        tip: updatedSections[0]?.tip || '',
      };
      if (updatedSections.length === 0) {
        updatedSections.push(primarySection);
      } else {
        updatedSections[0] = primarySection;
      }

      await saveCmsModule({
        ...editing,
        shortTitle: editing.shortTitle.trim() || editing.title.trim().slice(0, 28),
        title: editing.title.trim(),
        subtitle: editing.subtitle.trim(),
        chapterNumber: String(editing.order).padStart(2, '0'),
        objectives: objectivesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        sections: updatedSections,
      });
      setEditing(null);
      await onRefresh();
      onNotify('success', 'Materi modul berhasil disimpan ke database.');
    } catch {
      onNotify('error', 'Gagal menyimpan modul. Periksa koneksi atau izin admin.');
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= modules.length) return;
    const current = modules[index];
    const swap = modules[targetIdx];
    try {
      await saveCmsModule({
        ...current,
        order: swap.order,
        chapterNumber: String(swap.order).padStart(2, '0'),
      });
      await saveCmsModule({
        ...swap,
        order: current.order,
        chapterNumber: String(current.order).padStart(2, '0'),
      });
      await onRefresh();
      onNotify('success', 'Urutan modul berhasil diperbarui.');
    } catch {
      onNotify('error', 'Gagal mengubah urutan modul.');
    }
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      await seedDefaultModulesToCloud();
      await onRefresh();
      onNotify('success', 'Seluruh 6 modul standar berhasil dimuat ke Cloud Firestore.');
    } catch {
      onNotify('error', 'Gagal menyalin modul default ke cloud.');
    } finally {
      setSeeding(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteCmsModule(confirmDelete.id);
      setConfirmDelete(null);
      await onRefresh();
      onNotify('success', `Modul "${confirmDelete.title}" telah dihapus.`);
    } catch {
      onNotify('error', 'Gagal menghapus modul.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="card-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100">
            Kelola Materi Pembelajaran ({modules.length} Bab)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Ubah, tambah, hapus, atau atur urutan bab. Jika cloud masih kosong, aplikasi otomatis memakai 6 bab bawaan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedDefaults()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            {seeding ? 'Memuat...' : 'Muat 6 Bab Default ke Cloud'}
          </button>
          <button
            type="button"
            onClick={openNewModule}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-xs font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Bab Baru
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {modules.map((mod, idx) => (
          <div
            key={mod.id}
            className="card-surface rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="min-w-0 flex-1">
              <p className="text-xs font-mono text-[#0284C7] dark:text-[#38BDF8] mb-1">
                Bab {mod.chapterNumber} · {mod.durationMinutes} menit · {mod.quiz.length} soal
              </p>
              <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-slate-100 truncate">
                {mod.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">{mod.subtitle}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => void handleReorder(idx, -1)}
                aria-label="Naikkan urutan"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === modules.length - 1}
                onClick={() => void handleReorder(idx, 1)}
                aria-label="Turunkan urutan"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEditor(mod)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(mod)}
                aria-label={`Hapus ${mod.title}`}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Add Modal */}
      {editing &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50"
            role="dialog"
            aria-modal="true"
            onClick={() => setEditing(null)}
          >
            <form
              onSubmit={handleSave}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl"
            >
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-100">
                Edit Materi Bab {editing.chapterNumber}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Judul Lengkap Bab
                  </label>
                  <input
                    type="text"
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Urutan Bab
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={editing.order}
                    onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Judul Pendek (Sidebar)
                  </label>
                  <input
                    type="text"
                    value={editing.shortTitle}
                    onChange={(e) => setEditing({ ...editing, shortTitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Durasi (Menit)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={180}
                    value={editing.durationMinutes}
                    onChange={(e) =>
                      setEditing({ ...editing, durationMinutes: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Simulator Interaktif
                  </label>
                  <select
                    value={editing.simulatorType}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        simulatorType: e.target.value as SimulatorType,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                  >
                    {SIMULATOR_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Ringkasan / Subjudul
                </label>
                <textarea
                  rows={2}
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Tujuan Pembelajaran (1 poin per baris)
                </label>
                <textarea
                  rows={3}
                  value={objectivesText}
                  onChange={(e) => setObjectivesText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Isi Bagian Utama Materi</p>
                <input
                  type="text"
                  placeholder="Subjudul bagian..."
                  value={sectionTitle}
                  onChange={(e) => setSectionTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
                <textarea
                  rows={3}
                  placeholder="Paragraf penjelasan materi..."
                  value={sectionBody}
                  onChange={(e) => setSectionBody(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
                <textarea
                  rows={3}
                  placeholder="Poin-poin penting (1 poin per baris)..."
                  value={sectionPoints}
                  onChange={(e) => setSectionPoints(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : 'Simpan Bab'}
              </button>
            </div>
          </form>
        </div>,
        document.body
      )}

      {/* Delete confirmation */}
      {confirmDelete &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50"
            role="dialog"
            aria-modal="true"
            onClick={() => setConfirmDelete(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
            >
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Hapus Modul?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Modul <strong>{confirmDelete.title}</strong> akan dihapus dari database.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  className="px-5 py-2 rounded-lg bg-red-700 text-white text-sm font-semibold hover:bg-red-800 cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
