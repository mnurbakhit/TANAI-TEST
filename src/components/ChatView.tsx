import { useEffect, useRef, useState } from 'react';
import { Info, Send } from 'lucide-react';
import type { ChatMessage, UserProfile } from '../types/olympiad';
import { LIMITS } from '../lib/validation';

interface ChatViewProps {
  messages: ChatMessage[];
  userProfile: UserProfile;
  sending: boolean;
  onSend: (text: string) => Promise<void>;
}

export function ChatView({ messages, userProfile, sending, onSend }: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setDraft('');
    await onSend(text);
  };

  return (
    <section className="fade-in flex flex-col h-[calc(100vh-190px)] min-h-[480px] bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
      <div className="bg-blue-50 border border-blue-100 text-[#1B4DB8] px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2.5 mb-4 shrink-0">
        <Info className="w-4 h-4 shrink-0" />
        <span>
          Анхаар: Энэ чатыг ашиглан <strong>ЗӨВХӨН тестийн тухай</strong> асуулт хариулт
          солилцоно.
        </span>
      </div>

      <div className="flex-1 bg-slate-50 rounded-2xl p-4 overflow-y-auto space-y-3 mb-4">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center text-sm text-slate-400 px-6">
            Энд одоогоор зурвас алга. Тест болон бодлогын талаарх эхний асуултаа бичээрэй!
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === userProfile.uid;
            const initial = msg.senderName.charAt(0).toUpperCase();
            const roleBadge =
              msg.senderRole === 'admin'
                ? ' (Админ)'
                : msg.senderRole === 'teacher'
                  ? ' (Багш)'
                  : '';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${isMine ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl text-white text-xs font-bold flex items-center justify-center shrink-0 ${
                    isMine ? 'bg-emerald-600' : 'bg-[#1B4DB8]'
                  }`}
                >
                  {initial}
                </div>
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    isMine
                      ? 'bg-[#1B4DB8] text-white rounded-tr-none'
                      : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'
                  }`}
                >
                  <p
                    className={`font-bold text-xs mb-0.5 ${
                      isMine ? 'text-blue-200' : 'text-[#1B4DB8]'
                    }`}
                  >
                    {isMine ? 'Би' : `${msg.senderName}${roleBadge}`}
                  </p>
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="flex gap-2.5 shrink-0">
        <input
          type="text"
          maxLength={LIMITS.CHAT_TEXT_MAX}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Зөвхөн тестийн тухай асуултаа бичнэ үү..."
          className="flex-1 bg-slate-100 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none rounded-2xl px-4 py-3 text-sm transition font-medium"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          aria-label="Илгээх"
          className="bg-[#1B4DB8] text-white font-bold px-6 rounded-2xl hover:bg-blue-700 disabled:opacity-50 transition flex items-center justify-center cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </section>
  );
}
