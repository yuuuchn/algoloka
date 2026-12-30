import React, { useCallback, useEffect, useState } from 'react';
import { MessageCircle, RefreshCw, Send, Trash2, Users, UserCheck } from 'lucide-react';
import {
  deleteChatMessage,
  fetchDmThreadsForAdmin,
  sendChatMessage,
  subscribeClassMessages,
  subscribeDmMessages,
} from '../lib/storage';
import { ChatMessage, LIMITS } from '../types';
import { DAFTAR_KELAS } from '../utils/kelasUtils';

interface AdminChatPanelProps {
  adminUid: string;
  adminName: string;
  onNotify: (tone: 'success' | 'info' | 'warning' | 'error', message: string) => void;
}

export const AdminChatPanel: React.FC<AdminChatPanelProps> = ({
  adminUid,
  adminName,
  onNotify,
}) => {
  const [mode, setMode] = useState<'dm' | 'class'>('dm');
  const [selectedClass, setSelectedClass] = useState(DAFTAR_KELAS[0] || 'VII.1');
  const [dmThreads, setDmThreads] = useState<
    { dmOwnerUid: string; dmOwnerName: string; className: string; lastText: string; lastAt: string }[]
  >([]);
  const [selectedDmUid, setSelectedDmUid] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  const loadThreads = useCallback(async () => {
    try {
      const threads = await fetchDmThreadsForAdmin();
      setDmThreads(threads);
      if (threads.length > 0 && !selectedDmUid) {
        setSelectedDmUid(threads[0].dmOwnerUid);
      }
    } catch {
      onNotify('warning', 'Daftar pesan pribadi belum dapat dimuat.');
    }
  }, [selectedDmUid, onNotify]);

  useEffect(() => {
    if (mode === 'dm') {
      void loadThreads();
    }
  }, [mode, loadThreads]);

  useEffect(() => {
    const unsub =
      mode === 'class'
        ? subscribeClassMessages(selectedClass, (items) => setMessages(items))
        : selectedDmUid
        ? subscribeDmMessages(selectedDmUid, (items) => setMessages(items))
        : (() => {
            setMessages([]);
            return () => {};
          })();
    return () => unsub();
  }, [mode, selectedClass, selectedDmUid]);

  const activeThread = dmThreads.find((t) => t.dmOwnerUid === selectedDmUid);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = replyText.trim();
    if (!cleaned || sending) return;
    if (mode === 'dm' && !selectedDmUid) return;

    setSending(true);
    try {
      await sendChatMessage({
        threadType: mode,
        className: mode === 'class' ? selectedClass : activeThread?.className || '',
        dmOwnerUid: mode === 'dm' ? selectedDmUid : '',
        dmOwnerName: mode === 'dm' ? activeThread?.dmOwnerName || 'Siswa' : '',
        senderUid: adminUid,
        senderName: adminName || 'Guru',
        senderRole: 'admin',
        text: cleaned,
      });
      setReplyText('');
    } catch {
      onNotify('error', 'Pesan gagal dikirim.');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (msgId: string) => {
    try {
      await deleteChatMessage(msgId);
      onNotify('success', 'Pesan dihapus.');
    } catch {
      onNotify('error', 'Gagal menghapus pesan.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[520px]">
      {/* Left Room Selector */}
      <div className="lg:col-span-4 card-surface rounded-2xl p-4 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('dm')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold cursor-pointer ${
              mode === 'dm'
                ? 'bg-white dark:bg-[#111A2E] text-[#0284C7] dark:text-[#38BDF8] shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Pesan Siswa
          </button>
          <button
            type="button"
            onClick={() => setMode('class')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold cursor-pointer ${
              mode === 'class'
                ? 'bg-white dark:bg-[#111A2E] text-[#0284C7] dark:text-[#38BDF8] shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Ruang Kelas
          </button>
        </div>

        {mode === 'dm' ? (
          <div className="flex-1 flex flex-col gap-2 overflow-y-auto">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Utas Tanya Guru</span>
              <button
                type="button"
                onClick={() => void loadThreads()}
                className="text-slate-500 dark:text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] cursor-pointer"
                aria-label="Segarkan daftar pesan"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
            {dmThreads.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 p-4 text-center border border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                Belum ada pertanyaan pribadi masuk dari siswa.
              </p>
            ) : (
              dmThreads.map((thread) => (
                <button
                  key={thread.dmOwnerUid}
                  type="button"
                  onClick={() => setSelectedDmUid(thread.dmOwnerUid)}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    selectedDmUid === thread.dmOwnerUid
                      ? 'bg-sky-50 dark:bg-sky-950/50 border-[#0284C7] dark:border-[#38BDF8]'
                      : 'bg-slate-50/70 dark:bg-[#0B1120] border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {thread.dmOwnerName}{' '}
                    {thread.className ? (
                      <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        ({thread.className})
                      </span>
                    ) : null}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{thread.lastText}</p>
                </button>
              ))
            )}
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5 content-start overflow-y-auto">
            {DAFTAR_KELAS.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setSelectedClass(cls)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                  selectedClass === cls
                    ? 'bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-slate-950 border-[#0284C7] dark:border-[#38BDF8]'
                    : 'bg-slate-50 dark:bg-[#0B1120] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Chat Stream */}
      <div className="lg:col-span-8 card-surface rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
            <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-slate-100">
              {mode === 'class'
                ? `Diskusi Kelas ${selectedClass}`
                : activeThread
                ? `Tanya Guru: ${activeThread.dmOwnerName}`
                : 'Pilih percakapan siswa'}
            </h3>
          </div>
        </div>

        <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px] bg-[#F8FAFC] dark:bg-[#0B1120]/60">
          {messages.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-10">
              Belum ada pesan pada ruang ini.
            </p>
          ) : (
            messages.map((msg) => {
              const isAdminMsg = msg.senderRole === 'admin';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isAdminMsg ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-xs border ${
                      isAdminMsg
                        ? 'bg-[#0284C7] dark:bg-sky-500 text-white dark:text-slate-950 border-[#0284C7] dark:border-sky-500'
                        : 'bg-white dark:bg-[#111A2E] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span
                        className={`text-[10px] font-semibold ${
                          isAdminMsg ? 'text-sky-100 dark:text-slate-800' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {msg.senderName} {isAdminMsg ? '(Guru)' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDelete(msg.id)}
                        aria-label="Hapus pesan"
                        className="opacity-70 hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.text}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] flex items-center gap-2"
        >
          <input
            type="text"
            maxLength={LIMITS.CHAT_TEXT_MAX}
            disabled={mode === 'dm' && !selectedDmUid}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Tulis balasan atau arahan untuk siswa..."
            className="flex-1 min-w-0 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm focus:border-[#0284C7] dark:focus:border-[#38BDF8] outline-none disabled:bg-slate-50 dark:disabled:bg-slate-900"
          />
          <button
            type="submit"
            disabled={sending || !replyText.trim() || (mode === 'dm' && !selectedDmUid)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#0EA5E9] text-white text-sm font-semibold hover:bg-sky-700 dark:hover:bg-sky-400 disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Kirim
          </button>
        </form>
      </div>
    </div>
  );
};
