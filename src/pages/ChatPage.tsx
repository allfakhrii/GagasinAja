import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Edit3,
  Hash,
  MessageCircle,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import { LMSLayout } from '../components/LMSLayout';
import { PaymentGate } from '../components/PaymentGate';
import { cn } from '../utils/cn';

export function ChatPage() {
  const {
    currentUser,
    isLmsUnlocked,
    activePackages,
    chatRooms,
    chatMessages,
    sendMessage,
    editMessage,
    deleteMessage,
  } = useLMS();

  const accessibleRooms = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'ADMIN') return chatRooms;
    if (currentUser.role === 'MENTOR') {
      return chatRooms.filter(
        (r) => r.roomType !== 'MENTOR_DIRECT' || r.mentorId === currentUser.id
      );
    }
    return chatRooms.filter((r) => {
      if (r.roomType === 'MENTOR_DIRECT') return r.studentId === currentUser.id;
      if (r.roomType === 'BATCH_CLASS') return activePackages.includes('REGULER_BATCH');
      return isLmsUnlocked;
    });
  }, [currentUser, chatRooms, activePackages, isLmsUnlocked]);

  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [mobileShowChat, setMobileShowChat] = useState<boolean>(false);
  const activeRoom =
    accessibleRooms.find((r) => r.id === selectedRoomId) || accessibleRooms[0] || null;

  const [draft, setDraft] = useState('');
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  if (!currentUser) return null;

  if (currentUser.role === 'STUDENT' && !isLmsUnlocked) {
    return (
      <LMSLayout
        title="Room Chat Mentor & Forum Kelas"
        subtitle="Diskusi privat bersama mentor, forum kelas reguler lifetime, dan Lounge Pejuang."
      >
        <PaymentGate featureName="Room Chat Mentor & Forum LMS" />
      </LMSLayout>
    );
  }

  const roomMessages = activeRoom
    ? chatMessages.filter((m) => m.roomId === activeRoom.id)
    : [];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !draft.trim()) return;
    sendMessage(activeRoom.id, draft);
    setDraft('');
  };

  const handleSaveEdit = (msgId: string) => {
    editMessage(msgId, editingText);
    setEditingMsgId(null);
    setEditingText('');
  };

  return (
    <LMSLayout
      title="Room Chat Mentor & Forum Kelas LMS"
      subtitle="Terpusat di dalam Gagasin.Aja LMS — tanpa perlu pindah grup eksternal."
    >
      <div className="flex h-[calc(100dvh-11.5rem)] min-h-[460px] w-full max-w-full flex-col overflow-hidden rounded-[22px] border border-[#D5DFEE] bg-white shadow-sm sm:h-[72vh] sm:min-h-[520px] sm:rounded-[26px] lg:grid lg:grid-cols-12">
        {/* Rooms List (Full screen on mobile when !mobileShowChat, sidebar on desktop) */}
        <aside
          className={cn(
            'min-h-0 min-w-0 w-full flex-1 flex-col border-b border-[#E6EEF9] bg-[#FAF8F3] lg:col-span-4 lg:flex lg:border-r lg:border-b-0',
            mobileShowChat ? 'hidden' : 'flex'
          )}
        >
          <div className="border-b border-[#E6EEF9] px-4 py-3.5">
            <div className="font-display text-sm font-extrabold text-[#0B2358]">
              Daftar Ruang Diskusi ({accessibleRooms.length})
            </div>
            <p className="mt-0.5 text-[11px] text-[#52627A] lg:hidden">
              Ketuk ruang diskusi untuk membuka percakapan
            </p>
          </div>
          <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
            {accessibleRooms.map((room) => {
              const isSelected = activeRoom?.id === room.id;
              const count = chatMessages.filter((m) => m.roomId === room.id).length;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    setSelectedRoomId(room.id);
                    setMobileShowChat(true);
                  }}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-2xl p-3.5 text-left transition cursor-pointer',
                    isSelected
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'bg-white text-[#0B2358] ring-1 ring-[#E4ECF8] hover:ring-[#2563EB]'
                  )}
                >
                  <div
                    className={cn(
                      'mt-0.5 rounded-xl p-2',
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#EBF2FF] text-[#2563EB]'
                    )}
                  >
                    {room.roomType === 'MENTOR_DIRECT' ? (
                      <ShieldCheck className="h-4 w-4" />
                    ) : room.roomType === 'BATCH_CLASS' ? (
                      <Users className="h-4 w-4" />
                    ) : (
                      <Hash className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-display text-sm font-extrabold">
                      {room.roomName}
                    </div>
                    <div
                      className={cn(
                        'mt-0.5 line-clamp-1 text-[11px]',
                        isSelected ? 'text-blue-100' : 'text-[#52627A]'
                      )}
                    >
                      {room.description}
                    </div>
                    <div
                      className={cn(
                        'mt-1 text-[10px] font-bold uppercase',
                        isSelected ? 'text-[#F5B71A]' : 'text-[#0B7A6B]'
                      )}
                    >
                      {room.roomType.replaceAll('_', ' ')} • {count} pesan
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Chat Thread (Full screen on mobile when mobileShowChat, main pane on desktop) */}
        <section
          className={cn(
            'min-h-0 min-w-0 w-full flex-1 flex-col lg:col-span-8 lg:flex',
            mobileShowChat ? 'flex' : 'hidden'
          )}
        >
          {activeRoom ? (
            <>
              <div className="flex min-w-0 items-center justify-between gap-2 border-b border-[#E6EEF9] bg-white px-3.5 py-3 sm:px-5 sm:py-4">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#D5DFEE] bg-[#FAF8F3] p-1.5 text-[#0B2358] hover:bg-[#EBF2FF] lg:hidden cursor-pointer"
                    aria-label="Kembali ke daftar ruang diskusi"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-sm font-black text-[#0B2358] sm:text-base">
                      {activeRoom.roomName}
                    </h2>
                    <p className="truncate text-[11px] text-[#52627A] sm:text-xs">
                      {activeRoom.description}
                    </p>
                  </div>
                </div>
                <span className="hidden shrink-0 rounded-full bg-[#E6F7F4] px-3 py-1 text-[11px] font-extrabold text-[#0B7A6B] sm:inline-block">
                  AKTIF
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-3.5 overflow-x-hidden overflow-y-auto bg-[#FAF8F3]/60 p-3.5 sm:p-5">
                {roomMessages.map((msg) => {
                  const isMine = msg.senderId === currentUser.id;
                  const canDelete = isMine || currentUser.role === 'ADMIN';
                  return (
                    <div
                      key={msg.id}
                      className={cn('flex flex-col', isMine ? 'items-end' : 'items-start')}
                    >
                      <div className="mb-1 flex items-center gap-2 px-1 text-[11px]">
                        <span className="font-extrabold text-[#0B2358]">{msg.senderName}</span>
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.5 text-[9px] font-black uppercase',
                            msg.senderRole === 'MENTOR'
                              ? 'bg-teal-100 text-teal-800'
                              : msg.senderRole === 'ADMIN'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-blue-100 text-blue-700'
                          )}
                        >
                          {msg.senderRole}
                        </span>
                      </div>

                      <div
                        className={cn(
                          'group relative max-w-[85%] break-words [overflow-wrap:anywhere] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs sm:px-4 sm:py-3',
                          isMine
                            ? 'rounded-tr-sm bg-[#2563EB] text-white'
                            : 'rounded-tl-sm border border-[#D5DFEE] bg-white text-[#0B2358]'
                        )}
                      >
                        {editingMsgId === msg.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              className="min-w-0 flex-1 rounded-lg bg-white px-2.5 py-1 text-xs text-[#0B2358]"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(msg.id)}
                              className="shrink-0 rounded-lg bg-emerald-500 p-1.5 text-white cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingMsgId(null)}
                              className="shrink-0 rounded-lg bg-white/20 p-1.5 text-white cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <p>{msg.content}</p>
                            <div
                              className={cn(
                                'mt-1.5 flex items-center justify-end gap-2 text-[10px]',
                                isMine ? 'text-blue-100' : 'text-[#52627A]'
                              )}
                            >
                              {msg.editedAt && <span>(diedit)</span>}
                              <span>
                                {new Date(msg.sentAt).toLocaleTimeString('id-ID', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              {isMine && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMsgId(msg.id);
                                    setEditingText(msg.content);
                                  }}
                                  className="opacity-70 hover:opacity-100 cursor-pointer"
                                  title="Edit pesan"
                                >
                                  <Edit3 className="h-3 w-3" />
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => deleteMessage(msg.id)}
                                  className="opacity-70 hover:opacity-100 cursor-pointer"
                                  title="Hapus pesan"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSend}
                className="flex w-full min-w-0 items-center gap-2 border-t border-[#E6EEF9] bg-white p-2.5 sm:gap-2.5 sm:p-3.5"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Tulis pesan untuk mentor..."
                  className="w-0 min-w-0 flex-1 rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-3.5 py-2.5 text-base focus:border-[#2563EB] focus:bg-white focus:outline-none sm:px-4 sm:text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#1652D8] cursor-pointer sm:h-auto sm:px-5 sm:py-2.5"
                  aria-label="Kirim pesan"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Kirim</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <MessageCircle className="h-10 w-10 text-[#2563EB]" />
              <h3 className="mt-3 font-display text-base font-extrabold text-[#0B2358]">
                Pilih Ruang Chat
              </h3>
            </div>
          )}
        </section>
      </div>
    </LMSLayout>
  );
}
