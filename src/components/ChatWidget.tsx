import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Trash2, Users, UserCheck, X } from 'lucide-react';
import {
  deleteChatMessage,
  sendChatMessage,
  subscribeClassMessages,
  subscribeDmMessages,
} from '../lib/storage';
import { ChatMessage, LIMITS, StudentProgressState } from '../types';

interface ChatWidgetProps {
  progress: StudentProgressState;
  isSignedIn: boolean;
  authUid: string | null;
  onLogin: () => void;
  onOpenAccountModal: () => void;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({
  progress,
  isSignedIn,
  authUid,
  onLogin,
  onOpenAccountModal,
}) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'class' | 'dm'>('class');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [textInput, setTextInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || !isSignedIn || !authUid) {
      setMessages([]);
      return;
    }

    setErrorMsg('');
    const unsub =
      tab === 'class'
        ? subscribeClassMessages(
            progress.className,
            (items) => setMessages(items),
            () => setErrorMsg('Diskusi kelas sedang tidak tersedia. Pastikan kelas sudah dipilih.')
          )
        : subscribeDmMessages(
            authUid,
            (items) => setMessages(items),
            () => setErrorMsg('Pesan pribadi sedang tidak tersedia.')
          );

    return () => unsub();
  }, [open, isSignedIn, authUid, tab, progress.className]);

  useEffect(() => {
    if (open && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = textInput.trim();
    if (!cleaned || !authUid || sending) return;
    if (tab === 'class' && !progress.className) return;

    setSending(true);
    setErrorMsg('');
    try {
      await sendChatMessage({
        threadType: tab,
        className: progress.className || '',
        dmOwnerUid: tab === 'dm' ? authUid : '',
        dmOwnerName: tab === 'dm' ? progress.displayName : '',
        senderUid: authUid,
        senderName: progress.displayName || 'Siswa',
        senderRole: 'student',
        text: cleaned,
      });
      setTextInput('');
    } catch {
      setErrorMsg('Pesan gagal dikirim. Coba beberapa saat lagi.');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteChatMessage(id);
    } catch {
      setErrorMsg('Gagal menghapus pesan.');
    }
  };

  const needsClass = tab === 'class' && !progress.className;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka Tanya Guru & Diskusi Kelas"
          className="btn-press inline-flex items-center gap-2.5 px-3.5 py-3 sm:px-4 rounded-2xl bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold shadow-[0_12px_28px_-10px_rgba(2,132,199,0.45)] hover:bg-sky-700 dark:hover:bg-sky-400 transition-all cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 text-white dark:text-slate-950" />
          <span className="hidden sm:inline">Tanya Guru</span>
        </button>
      ) : (
        <div className="w-[350px] max-w-[calc(100vw-2rem)] h-[470px] max-h-[calc(100vh-5.5rem)] bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-[0_24px_48px_-16px_rgba(15,23,42,0.35)] flex flex-col overflow-hidden animate-chat-open">
          {/* Header */}
          <div className="bg-[#0284C7] dark:bg-[#0D1526] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0 border-b border-transparent dark:border-slate-800">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold truncate">
                {tab === 'class' ? `Diskusi Kelas ${progress.className || ''}` : 'Tanya Guru (Pribadi)'}
              </p>
              <p className="text-[11px] text-sky-100 dark:text-slate-300 mt-0.5">Langsung terhubung ke guru</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup jendela obrolan"
              className="p-1.5 rounded-lg text-sky-100 dark:text-slate-300 hover:text-white hover:bg-sky-700 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Room Tabs */}
          <div className="grid grid-cols-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1526] p-1.5 gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setTab('class')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                tab === 'class'
                  ? 'bg-white dark:bg-slate-800 text-[#0284C7] dark:text-sky-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Kelas
            </button>
            <button
              type="button"
              onClick={() => setTab('dm')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                tab === 'dm'
                  ? 'bg-white dark:bg-slate-800 text-[#0284C7] dark:text-sky-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Guru
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#F8FAFC] dark:bg-[#0B1120]">
            {!isSignedIn ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-5 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-900/30 border border-sky-200 dark:border-sky-800 text-[#0284C7] dark:text-sky-400 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Masuk dengan Google dulu supaya bisa mengobrol dengan teman sekelas dan bertanya ke guru.
                </p>
                <button
                  type="button"
                  onClick={onLogin}
                  className="px-4 py-2 rounded-xl bg-[#0284C7] text-white text-xs font-semibold hover:bg-sky-700 cursor-pointer"
                >
                  Masuk dengan Google
                </button>
              </div>
            ) : needsClass ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-5 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Pilih kelasmu dulu agar pesan masuk ke ruang diskusi kelas yang tepat.
                </p>
                <button
                  type="button"
                  onClick={onOpenAccountModal}
                  className="px-4 py-2 rounded-xl bg-[#0284C7] text-white text-xs font-semibold hover:bg-sky-700 cursor-pointer"
                >
                  Pilih Kelas Saya
                </button>
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-5">
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {tab === 'class'
                    ? 'Belum ada pesan di kelas ini. Ayo mulai menyapa!'
                    : 'Bingung dengan materi? Kirim pertanyaan langsung ke guru di sini.'}
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMine = msg.senderUid === authUid;
                const isTeacher = msg.senderRole === 'admin';
                return (
                  <div
                    key={msg.id}
                    className={`animate-fade-up flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border ${
                        isMine
                          ? 'bg-[#0284C7] text-white border-[#0284C7] rounded-br-sm'
                          : isTeacher
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 border-emerald-200 dark:border-emerald-800 rounded-bl-sm'
                          : 'bg-white dark:bg-[#111A2E] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 rounded-bl-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span
                          className={`text-[10px] font-semibold ${
                            isMine
                              ? 'text-sky-100'
                              : isTeacher
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {isTeacher ? `${msg.senderName} (Guru)` : msg.senderName}
                        </span>
                        {isMine && (
                          <button
                            type="button"
                            onClick={() => void handleDelete(msg.id)}
                            aria-label="Hapus pesan"
                            className="text-sky-100 hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {errorMsg && (
            <div className="px-3.5 py-2 bg-red-50 dark:bg-red-950/50 border-t border-red-200 dark:border-red-800 text-[11px] text-red-700 dark:text-red-300 shrink-0">
              {errorMsg}
            </div>
          )}

          {/* Composer */}
          {isSignedIn && !needsClass && (
            <form
              onSubmit={handleSend}
              className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                maxLength={LIMITS.CHAT_TEXT_MAX}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={tab === 'class' ? 'Tulis pesan ke kelas...' : 'Tanya guru di sini...'}
                className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:border-[#0284C7] outline-none"
              />
              <button
                type="submit"
                disabled={sending || !textInput.trim()}
                aria-label="Kirim pesan"
                className="p-2.5 rounded-xl bg-[#0284C7] text-white hover:bg-sky-700 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
