import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  CheckCheck,
  ChevronDown,
  Headphones,
  Maximize2,
  MessageSquare,
  Minimize2,
  RefreshCw,
  Send,
  Sparkles,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import type { PlayerProfile } from '../types/game';
import {
  type ChatMessage,
  loadCommunityChat,
  loadSupportChat,
  saveCommunityChat,
  saveSupportChat,
} from '../utils/arcadeRewards';
import { sfx } from '../utils/sound';

interface LiveChatWidgetProps {
  profile: PlayerProfile | null;
  muted: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
  onNavigatePromo?: () => void;
  onNavigateReferral?: () => void;
}

type ChatChannel = 'support' | 'community';

const FAQ_CHIPS = [
  { label: '🎁 Cara klaim bonus', query: 'Bagaimana cara klaim bonus harian dan lucky wheel?' },
  { label: '👥 Cara ajak teman', query: 'Bagaimana cara membagikan kode referal ke teman?' },
  { label: '🏆 Info turnamen', query: 'Kapan turnamen mingguan diumumkan hasilnya?' },
  { label: '📱 Tips main di HP', query: 'Bagaimana tips main game arcade di layar HP agar lancar?' },
  { label: '⚡ Reset rekor skor', query: 'Apakah rekor skorku bisa di-reset?' },
];

export function LiveChatWidget({
  profile,
  muted,
  isOpen,
  onToggleOpen,
  onNavigatePromo,
  onNavigateReferral,
}: LiveChatWidgetProps) {
  const [channel, setChannel] = useState<ChatChannel>('support');
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [supportMessages, setSupportMessages] = useState<ChatMessage[]>(() =>
    loadSupportChat()
  );
  const [communityMessages, setCommunityMessages] = useState<ChatMessage[]>(() =>
    loadCommunityChat()
  );
  const [unreadCount, setUnreadCount] = useState(1);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      scrollToBottom();
    }
  }, [isOpen, channel, supportMessages, communityMessages]);

  const generateSupportReply = (query: string): string => {
    const q = query.toLowerCase();
    if (q.includes('bonus') || q.includes('klaim') || q.includes('harian') || q.includes('wheel') || q.includes('roda')) {
      return 'Untuk klaim bonus harian, silakan buka tab "Promosi" di menu atas! Di sana kamu bisa klaim Absensi Harian (hingga 1.000 koin) dan memutar Roda Keberuntungan harian secara gratis setiap hari.';
    }
    if (q.includes('referal') || q.includes('teman') || q.includes('kode') || q.includes('ajak')) {
      return 'Buka halaman "Referal" di menu atas untuk melihat kode unik pribadimu. Bagikan ke WhatsApp atau Telegram. Setiap teman bergabung, kamu dapat hingga 250 koin arcade dan naik ke tingkat Ambassador!';
    }
    if (q.includes('turnamen') || q.includes('piala') || q.includes('juara') || q.includes('skor')) {
      return 'Piala Raja Arcade diadakan setiap minggu untuk game Neon Snake dan Brick Breaker. Cetak skor tertinggi dan namamu akan tercatat di papan leaderboard dengan trofi khusus!';
    }
    if (q.includes('hp') || q.includes('mobile') || q.includes('lag') || q.includes('lemot')) {
      return 'Semua game FreePlay didesain responsif untuk layar HP maupun PC. Jika terasa patah-patah, pastikan tutup aplikasi latar belakang dan gunakan browser Google Chrome atau Safari versi terbaru ya!';
    }
    if (q.includes('uang') || q.includes('bayar') || q.includes('deposit') || q.includes('topup') || q.includes('taruhan')) {
      return 'FreePlay Arcade 100% GRATIS seumur hidup! Kami tidak menerima deposit atau taruhan uang nyata. Semua koin dan lencana murni untuk pencapaian bermain game santai.';
    }
    return `Terima kasih pertanyaannya, ${profile?.username ?? 'Gamer'}! Tim CS FreePlay siap membantu. Jika butuh info lain seputar 12 game gratis atau event mingguan, jangan ragu untuk bertanya lagi ya! 🎮✨`;
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend ?? inputText).trim();
    if (!text) return;

    sfx.click(muted);
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: profile?.username ?? 'Kamu (Tamu)',
      senderRole: 'user',
      avatarIndex: profile?.avatarIndex ?? 0,
      text,
      timestamp: timeStr,
      isSelf: true,
    };

    if (channel === 'support') {
      const nextMsgs = [...supportMessages, userMsg];
      setSupportMessages(nextMsgs);
      saveSupportChat(nextMsgs);
      setInputText('');
      setIsTyping(true);

      setTimeout(() => {
        setIsTyping(false);
        sfx.pop(muted);
        const replyText = generateSupportReply(text);
        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          sender: 'CS Sarah',
          senderRole: 'agent',
          text: replyText,
          timestamp: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`,
        };
        const withReply = [...nextMsgs, botMsg];
        setSupportMessages(withReply);
        saveSupportChat(withReply);
      }, 700);
    } else {
      const nextCommunity = [...communityMessages, userMsg];
      setCommunityMessages(nextCommunity);
      saveCommunityChat(nextCommunity);
      setInputText('');

      // Occasionally trigger simulated player reaction in lounge
      if (Math.random() > 0.5) {
        setTimeout(() => {
          sfx.pop(muted);
          const gamerReactions = [
            'Keren banget tuh! Gas mabar! 🔥',
            'Setuju bro, game seru banget! 🚀',
            'Skor mantap! Ayo kejar di papan klasemen 🏆',
            'Good game! Salam sesama gamer arcade! 👾',
          ];
          const reactText = gamerReactions[Math.floor(Math.random() * gamerReactions.length)];
          const peerMsg: ChatMessage = {
            id: `peer-${Date.now()}`,
            sender: 'Kiki_Speed',
            senderRole: 'player',
            avatarIndex: 1,
            text: reactText,
            timestamp: 'Baru saja',
          };
          const withPeer = [...nextCommunity, peerMsg];
          setCommunityMessages(withPeer);
          saveCommunityChat(withPeer);
        }, 1200);
      }
    }
  };

  const handleSendEmoji = (emoji: string) => {
    handleSendMessage(emoji);
  };

  return (
    <>
      {/* Floating Bottom Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => {
            sfx.click(muted);
            onToggleOpen();
          }}
          aria-label="Buka Live Chat Layanan Pelanggan"
          className="fixed bottom-4 right-4 z-40 group inline-flex items-center gap-2.5 px-4 sm:px-5 py-3 rounded-full bg-gradient-to-r from-[#9333EA] via-[#C026D3] to-[#EC4899] hover:from-[#A855F7] hover:to-[#F43F5E] text-white font-bold text-xs sm:text-sm shadow-[0_10px_25px_-5px_rgba(192,38,211,0.6)] border border-pink-300/40 transition-transform active:scale-95 cursor-pointer"
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5 fill-current" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-[#0D0419] animate-pulse" />
          </div>
          <span className="font-display tracking-wide">Live Chat 24/7</span>
          {unreadCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-yellow-400 text-black text-[10px] font-extrabold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Floating Chat Window Modal / Drawer */}
      {isOpen && (
        <div
          className={`fixed z-50 transition-all duration-200 flex flex-col ${
            isExpanded
              ? 'inset-4 sm:inset-10 rounded-2xl'
              : 'bottom-4 right-4 w-[calc(100vw-32px)] sm:w-[420px] h-[580px] max-h-[85vh] rounded-2xl'
          } bg-[#120524] border border-fuchsia-400/40 shadow-2xl overflow-hidden`}
          role="dialog"
          aria-modal="true"
        >
          {/* Header Bar */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#240A48] via-[#3B0E68] to-[#240A48] border-b border-fuchsia-500/25 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-fuchsia-500 to-pink-500 flex items-center justify-center shrink-0 shadow-md">
                {channel === 'support' ? (
                  <Headphones className="w-5 h-5 text-white" />
                ) : (
                  <Users className="w-5 h-5 text-white" />
                )}
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#120524]" />
              </div>

              <div className="min-w-0">
                <h3 className="font-display text-sm font-bold text-white truncate flex items-center gap-1.5">
                  {channel === 'support' ? 'CS FreePlay Live' : 'Lounge Komunitas Arcade'}
                </h3>
                <p className="text-[11px] text-emerald-300 font-medium flex items-center gap-1 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                  Online · Siap Membantu 24 Jam
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsExpanded((e) => !e)}
                aria-label={isExpanded ? 'Kecilkan chat' : 'Perbesar chat'}
                className="w-8 h-8 rounded-lg hover:bg-white/10 text-purple-200 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click(muted);
                  onToggleOpen();
                }}
                aria-label="Tutup chat"
                className="w-8 h-8 rounded-lg hover:bg-white/10 text-purple-200 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Channel Tabs */}
          <div className="grid grid-cols-2 bg-[#17082E] border-b border-fuchsia-500/20 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setChannel('support');
              }}
              className={`py-2.5 flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                channel === 'support'
                  ? 'border-yellow-300 text-yellow-300 bg-white/5'
                  : 'border-transparent text-purple-300 hover:text-white'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              Bantuan CS (24/7)
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setChannel('community');
              }}
              className={`py-2.5 flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                channel === 'community'
                  ? 'border-yellow-300 text-yellow-300 bg-white/5'
                  : 'border-transparent text-purple-300 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Obrolan Komunitas
            </button>
          </div>

          {/* Quick FAQ Suggestion Bar (CS Channel only) */}
          {channel === 'support' && (
            <div className="px-3 py-2 bg-[#1C0A36]/80 border-b border-fuchsia-500/15 overflow-x-auto scrollbar-none flex items-center gap-1.5 shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 shrink-0 ml-1" />
              {FAQ_CHIPS.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(chip.query)}
                  className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-fuchsia-400/20 text-[11px] text-purple-200 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          {/* Message History List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#0F041D]/90">
            {(channel === 'support' ? supportMessages : communityMessages).map((msg) => {
              const isMe = msg.isSelf || msg.senderRole === 'user';
              const isAgent = msg.senderRole === 'agent' || msg.senderRole === 'bot';

              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {/* Sender Avatar */}
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                      isMe
                        ? 'bg-gradient-to-tr from-amber-400 to-yellow-500 text-black'
                        : isAgent
                        ? 'bg-gradient-to-tr from-fuchsia-600 to-pink-600 text-white'
                        : 'bg-gradient-to-tr from-indigo-500 to-purple-600 text-white'
                    }`}
                  >
                    {isMe ? (
                      <User className="w-3.5 h-3.5" />
                    ) : isAgent ? (
                      <Bot className="w-3.5 h-3.5" />
                    ) : (
                      msg.sender.slice(0, 1).toUpperCase()
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs shadow-md ${
                      isMe
                        ? 'bg-gradient-to-r from-[#9333EA] to-[#C026D3] text-white rounded-tr-none'
                        : 'bg-[#1D0A35] border border-fuchsia-500/20 text-purple-100 rounded-tl-none'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span
                        className={`font-bold text-[10px] ${
                          isMe ? 'text-yellow-200' : isAgent ? 'text-pink-300' : 'text-purple-300'
                        }`}
                      >
                        {msg.sender}
                      </span>
                      <span className="text-[9px] text-purple-300/70 font-mono">
                        {msg.timestamp}
                      </span>
                    </div>

                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && channel === 'support' && (
              <div className="flex items-center gap-2 text-xs text-purple-300/80 italic pl-9">
                <span className="w-2 h-2 rounded-full bg-pink-400 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-pink-400 animate-bounce [animation-delay:0.15s]" />
                <span className="w-2 h-2 rounded-full bg-pink-400 animate-bounce [animation-delay:0.3s]" />
                <span>CS Sarah sedang mengetik jawaban...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Reaction Bar (Community Channel) */}
          {channel === 'community' && (
            <div className="px-3 py-1.5 bg-[#17082E] border-t border-fuchsia-500/15 flex items-center justify-between gap-1 overflow-x-auto scrollbar-none">
              {['🔥', '🏆', '🚀', '🎮', '👾', '💯', '❤️', '🎉'].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleSendEmoji(emoji)}
                  className="px-2 py-1 rounded-lg hover:bg-white/10 text-sm transition-transform active:scale-125 cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-[#17082E] border-t border-fuchsia-500/20 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                channel === 'support'
                  ? 'Ketik pertanyaan untuk CS FreePlay...'
                  : 'Tulis pesan untuk komunitas pemain...'
              }
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white placeholder:text-purple-400/50 text-xs focus:outline-none focus:border-yellow-400"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              aria-label="Kirim pesan"
              className="w-10 h-10 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-black flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed shadow transition-transform active:scale-95 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
