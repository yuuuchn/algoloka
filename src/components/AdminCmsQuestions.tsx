import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Edit3, Plus, Save, Trash2, UploadCloud, X } from 'lucide-react';
import {
  deleteCmsQuizItem,
  saveCmsQuizItem,
  seedDefaultQuizItemsToCloud,
} from '../lib/storage';
import { CmsQuizItem, LearningModule, QuizQuestion, QuizScope } from '../types';

interface AdminCmsQuestionsProps {
  modules: LearningModule[];
  preTestQuestions: QuizQuestion[];
  postTestQuestions: QuizQuestion[];
  onRefresh: () => Promise<void>;
  onNotify: (tone: 'success' | 'info' | 'warning' | 'error', message: string) => void;
}

export const AdminCmsQuestions: React.FC<AdminCmsQuestionsProps> = ({
  modules,
  preTestQuestions,
  postTestQuestions,
  onRefresh,
  onNotify,
}) => {
  const [scope, setScope] = useState<QuizScope>('pretest');
  const [editing, setEditing] = useState<CmsQuizItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<QuizQuestion | null>(null);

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

  const tabs: { id: QuizScope; label: string }[] = useMemo(() => {
    return [
      { id: 'pretest', label: `Pre-Test (${preTestQuestions.length})` },
      { id: 'posttest', label: `Post-Test (${postTestQuestions.length})` },
      ...modules.map((m) => ({
        id: m.id as QuizScope,
        label: `Bab ${m.chapterNumber} (${m.quiz.length})`,
      })),
    ];
  }, [modules, preTestQuestions.length, postTestQuestions.length]);

  const activeItems: QuizQuestion[] = useMemo(() => {
    if (scope === 'pretest') return preTestQuestions;
    if (scope === 'posttest') return postTestQuestions;
    return modules.find((m) => m.id === scope)?.quiz || [];
  }, [scope, modules, preTestQuestions, postTestQuestions]);

  const openNewQuestion = () => {
    setEditing({
      id: `q_${scope}_${Date.now().toString(36)}`,
      scope,
      order: activeItems.length + 1,
      indicator: '',
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    });
  };

  const openEditQuestion = (q: QuizQuestion, idx: number) => {
    setEditing({
      ...q,
      scope,
      order: idx + 1,
      options: [...q.options] as [string, string, string, string],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.question.trim()) {
      onNotify('warning', 'Pertanyaan wajib diisi.');
      return;
    }
    if (editing.options.some((o) => !o.trim())) {
      onNotify('warning', 'Keempat pilihan jawaban (A–D) wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      await saveCmsQuizItem(editing);
      setEditing(null);
      await onRefresh();
      onNotify('success', 'Soal berhasil disimpan ke database.');
    } catch {
      onNotify('error', 'Gagal menyimpan soal.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteCmsQuizItem(confirmDelete.id);
      setConfirmDelete(null);
      await onRefresh();
      onNotify('success', 'Soal telah dihapus dari cloud.');
    } catch {
      onNotify('error', 'Gagal menghapus soal.');
    }
  };

  const handleSeedAll = async () => {
    setSeeding(true);
    try {
      await seedDefaultQuizItemsToCloud();
      await onRefresh();
      onNotify('success', 'Seluruh 50 soal standar berhasil disalin ke Cloud Firestore.');
    } catch {
      onNotify('error', 'Gagal menyalin bank soal default.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="card-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100">
            Kelola Soal &amp; Kunci Jawaban
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tambah, ubah, atau hapus butir soal untuk Pre-Test, Post-Test, dan kuis tiap bab.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedAll()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            {seeding ? 'Memuat...' : 'Muat 50 Soal Default'}
          </button>
          <button
            type="button"
            onClick={openNewQuestion}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-xs font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Soal
          </button>
        </div>
      </div>

      <div className="card-surface rounded-2xl p-4 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setScope(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              scope === tab.id
                ? 'bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-slate-950 border-[#0284C7] dark:border-[#38BDF8]'
                : 'bg-white dark:bg-[#0B1120] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card-surface rounded-2xl p-6 space-y-6">
        {activeItems.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
            Belum ada soal untuk kategori ini. Klik Tambah Soal untuk mulai membuat soal.
          </p>
        ) : (
          activeItems.map((q, idx) => (
            <div
              key={q.id}
              className="pb-5 border-b border-slate-100 dark:border-slate-800 last:border-b-0 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  Soal {idx + 1} · Indikator: {q.indicator}
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditQuestion(q, idx)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(q)}
                    aria-label="Hapus soal"
                    className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                {q.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const isKey = optIdx === q.correctIndex;
                  return (
                    <div
                      key={optIdx}
                      className={`px-3 py-2 rounded-lg border text-xs ${
                        isKey
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 font-semibold'
                          : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}. {opt}
                      {isKey && ' (Kunci)'}
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong className="text-slate-800 dark:text-slate-200">Pembahasan:</strong> {q.explanation}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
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
              className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-700 rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl"
            >
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-100">
                Form Soal ({editing.scope})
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
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Indikator</label>
                <input
                  type="text"
                  value={editing.indicator}
                  onChange={(e) => setEditing({ ...editing, indicator: e.target.value })}
                  placeholder="Contoh: Validasi IPv4"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Pertanyaan</label>
                <textarea
                  rows={3}
                  value={editing.question}
                  onChange={(e) => setEditing({ ...editing, question: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Pilihan Jawaban &amp; Tandai Kunci Benar
                </p>
                {([0, 1, 2, 3] as const).map((idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctKey"
                      checked={editing.correctIndex === idx}
                      onChange={() => setEditing({ ...editing, correctIndex: idx })}
                      className="w-4 h-4 accent-emerald-600 cursor-pointer"
                      aria-label={`Kunci ${String.fromCharCode(65 + idx)}`}
                    />
                    <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 w-5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <input
                      type="text"
                      value={editing.options[idx]}
                      onChange={(e) => {
                        const next = [...editing.options] as [string, string, string, string];
                        next[idx] = e.target.value;
                        setEditing({ ...editing, options: next });
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Pembahasan</label>
                <textarea
                  rows={2}
                  value={editing.explanation}
                  onChange={(e) => setEditing({ ...editing, explanation: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : 'Simpan Soal'}
              </button>
            </div>
          </form>
        </div>,
        document.body
      )}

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
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">Hapus Soal?</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">{confirmDelete.question}</p>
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
