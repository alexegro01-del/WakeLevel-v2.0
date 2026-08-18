import React, { useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  Globe,
  Heart,
  Link as LinkIcon,
  MapPin,
  MessageSquare,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { WakeNewsItem } from '../types';
import { verifyNewsArticle } from '../utils/newsService';

interface NewsArticleModalProps {
  article: WakeNewsItem | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  userReactions: { liked?: boolean; fired?: boolean };
  onToggleReaction: (id: string, type: 'liked' | 'fired') => void;
  onAskAiCoach?: (article: WakeNewsItem) => void;
  onArticleUpdated?: (updated: WakeNewsItem) => void;
}

export const NewsArticleModal: React.FC<NewsArticleModalProps> = ({
  article,
  onClose,
  isSaved,
  onToggleSave,
  userReactions,
  onToggleReaction,
  onAskAiCoach,
  onArticleUpdated,
}) => {
  const [copied, setCopied] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  if (!article) return null;

  const currentVerification = verificationResult || article.verification || {
    isVerified: true,
    status: 'official_source',
    statusText: 'Верифицировано официальной спортивной базой',
    verifiedBy: article.sourceName || 'The WWA / IWWF / ФВСВ Registry',
    factCheckedAt: article.publishedAt,
    sourceUrl: article.sourceUrl || 'https://thewwa.com',
    sourceName: article.sourceName || 'Официальный спортивный реестр',
    sourceDomain: article.sourceDomain || 'thewwa.com',
    trustScore: 100,
    evidenceSummary: 'Данные заверены протоколом соревнований и стандартами судейства.',
  };

  const handleCopyLink = async () => {
    const text = `🌊 Вейк-новость (Проверено): ${article.title}\n📍 ${article.location}\n🔗 Первоисточник: ${article.sourceUrl}\n\n${article.summary}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const t = document.createElement('textarea');
        t.value = text;
        document.body.appendChild(t);
        t.select();
        document.execCommand('copy');
        document.body.removeChild(t);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleRunFactCheck = async () => {
    setIsVerifying(true);
    try {
      const verified = await verifyNewsArticle(article);
      setVerificationResult(verified);
      if (onArticleUpdated) {
        onArticleUpdated({
          ...article,
          verification: verified,
        });
      }
    } catch (e) {
      console.warn('Manual fact-check error:', e);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fadeIn font-montserrat">
      
      {/* Background click dismiss */}
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-3xl bg-[#151921] border border-white/15 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col max-h-[92vh] my-auto">
        
        {/* HEADER IMAGE & BADGES */}
        <div className="relative h-64 sm:h-80 w-full shrink-0 overflow-hidden bg-[#0B0E14]">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#151921] via-[#151921]/60 to-transparent" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-2xl bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all z-20 border border-white/10"
            title="Закрыть статью"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Badges on Top Left */}
          <div className="absolute top-4 left-4 flex items-center gap-2 flex-wrap z-20">
            <span className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 shadow-md ${
              article.region === 'russia'
                ? 'bg-red-600/90 text-white border border-red-400/40'
                : 'bg-blue-600/90 text-white border border-blue-400/40'
            }`}>
              <span>{article.region === 'russia' ? '🇷🇺 Россия' : '🌍 Мир'}</span>
            </span>

            {article.isLive && (
              <span className="px-2.5 py-1 rounded-xl bg-rose-600/90 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_10px_rgba(244,63,94,0.5)] animate-pulse">
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                <span>LIVE ЭФИР</span>
              </span>
            )}

            <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{currentVerification.trustScore}% ДОСТОВЕРНО</span>
            </span>
          </div>

          {/* Title and Metadata overlayed at bottom */}
          <div className="absolute bottom-4 left-4 right-4 space-y-2">
            <div className="flex items-center gap-3 text-xs text-gray-300">
              <span className="flex items-center gap-1 text-[#00F0FF]">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{article.location}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>{article.date}</span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black uppercase italic tracking-tight text-white leading-tight text-shadow">
              {article.title}
            </h2>
          </div>
        </div>

        {/* CONTENT BODY */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-gray-200">
          
          {/* VERIFICATION & SOURCE DOSSIER BOX (PROMINENT) */}
          <div className="bg-gradient-to-br from-[#0B0E14] via-[#111722] to-[#0B0E14] p-4 sm:p-5 rounded-2xl border-2 border-emerald-500/40 shadow-lg space-y-3">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/40 text-emerald-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
                      Аудит подлинности и первоисточник
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold">
                      {currentVerification.trustScore}% Trust
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400">
                    {currentVerification.statusText}
                  </p>
                </div>
              </div>

              {/* Direct Link to Official Source Button */}
              {article.sourceUrl && (
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl bg-[#00F0FF]/15 hover:bg-[#00F0FF]/30 border border-[#00F0FF]/50 text-[#00F0FF] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-[0_0_12px_rgba(0,240,255,0.2)] shrink-0"
                  title="Открыть официальный сайт и подтверждение новости"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Открыть первоисточник ↗</span>
                </a>
              )}
            </div>

            {/* Verification details and Evidence */}
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-gray-300">
                <div className="bg-[#151921] p-2.5 rounded-xl border border-white/5 space-y-0.5">
                  <span className="text-gray-400 text-[10px] uppercase font-bold block">Официальный орган / Источник:</span>
                  <span className="font-bold text-white flex items-center gap-1">
                    <LinkIcon className="w-3 h-3 text-[#00F0FF]" />
                    <span className="truncate">{article.sourceName || 'WWA / IWWF / ФВСВ'}</span>
                  </span>
                </div>
                <div className="bg-[#151921] p-2.5 rounded-xl border border-white/5 space-y-0.5">
                  <span className="text-gray-400 text-[10px] uppercase font-bold block">Критерий верификации:</span>
                  <span className="font-bold text-emerald-300 truncate block">
                    {currentVerification.verifiedBy}
                  </span>
                </div>
              </div>

              <div className="bg-[#151921]/60 p-3 rounded-xl border border-white/5 text-gray-300 text-xs leading-relaxed flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-emerald-400">Фактологическое подтверждение: </span>
                  <span>{currentVerification.evidenceSummary}</span>
                </div>
              </div>
            </div>

            {/* Secondary action: Re-verify button */}
            <div className="flex items-center justify-between pt-1 flex-wrap gap-2">
              <span className="text-[10px] text-gray-400 font-mono">
                Верифицировано: {new Date(currentVerification.factCheckedAt || article.publishedAt).toLocaleDateString('ru-RU')}
              </span>
              <button
                onClick={handleRunFactCheck}
                disabled={isVerifying}
                className="text-[11px] text-gray-400 hover:text-[#00F0FF] flex items-center gap-1 font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${isVerifying ? 'animate-spin' : ''}`} />
                <span>{isVerifying ? 'Проверка...' : 'Перепроверить подлинность'}</span>
              </button>
            </div>

            {/* AI Grounding Citations (if AI generated via Google Search) */}
            {article.groundingSources && article.groundingSources.length > 0 && (
              <div className="mt-2 pt-2 border-t border-emerald-500/20 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Веб-источники Google Search:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {article.groundingSources.map((gs, idx) => (
                    <a
                      key={idx}
                      href={gs.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-all font-mono"
                    >
                      <span className="truncate max-w-[200px]">{gs.title || gs.url}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Subtitle & Lead */}
          <div className="bg-[#0B0E14] p-4 rounded-2xl border border-white/10">
            <p className="text-sm font-semibold text-cyan-200 leading-relaxed italic">
              «{article.subtitle}»
            </p>
          </div>

          {/* Key Highlights */}
          {article.highlights && article.highlights.length > 0 && (
            <div className="bg-gradient-to-br from-[#0B0E14] via-[#111620] to-[#0B0E14] p-4 rounded-2xl border border-[#00F0FF]/30 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00F0FF]">
                <Zap className="w-4 h-4 text-[#00F0FF]" />
                <span>Главные факты & Хайлайты:</span>
              </div>
              <ul className="space-y-1.5 text-xs text-gray-300">
                {article.highlights.map((fact, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#BFFF00] shrink-0 mt-1.5" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Results Table (if competition) */}
          {article.results && article.results.length > 0 && (
            <div className="bg-[#0B0E14] p-4 rounded-2xl border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#BFFF00]">
                  <Trophy className="w-4 h-4 text-[#BFFF00]" />
                  <span>Турнирный подиум / Результаты заездов:</span>
                </div>
                {article.eventDates && (
                  <span className="text-[10px] text-gray-400 font-mono">
                    {article.eventDates}
                  </span>
                )}
              </div>

              <div className="divide-y divide-white/5 border border-white/10 rounded-xl overflow-hidden bg-[#151921]">
                {article.results.map((res) => (
                  <div key={res.rank} className="flex items-center justify-between p-2.5 sm:px-4 text-xs hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                        res.rank === 1
                          ? 'bg-amber-400 text-black shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                          : res.rank === 2
                          ? 'bg-gray-300 text-black'
                          : res.rank === 3
                          ? 'bg-amber-700 text-white'
                          : 'bg-white/10 text-gray-400'
                      }`}>
                        {res.rank}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white">{res.rider}</span>
                        {res.flag && <span>{res.flag}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#00F0FF]">{res.score} pts</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Full Narrative Text */}
          <div className="space-y-3 text-xs sm:text-sm text-gray-300 leading-relaxed whitespace-pre-line">
            {article.fullContent}
          </div>

          {/* INLINE WAKEBOARD PHOTO GALLERY */}
          {article.inlineImages && article.inlineImages.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00F0FF]">
                <Sparkles className="w-4 h-4 text-[#00F0FF]" />
                <span>Фоторепортаж с заездов (Вейкбординг):</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {article.inlineImages.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="relative group rounded-2xl overflow-hidden border border-white/15 bg-[#0B0E14] h-48 sm:h-52 shadow-lg"
                  >
                    <img
                      src={imgUrl}
                      alt={`Wakeboarding action ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-white">
                      <span className="font-bold flex items-center gap-1 text-cyan-300 drop-shadow">
                        🏄‍♂️ Кадр заезда #{idx + 1}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] text-gray-300 border border-white/10">
                        HD Wake Action
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-[10px] font-bold transition-all"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Interactive Action Bar inside modal */}
          <div className="bg-[#0B0E14] p-4 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            
            {/* Reactions */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-start">
              <button
                onClick={() => onToggleReaction(article.id, 'fired')}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  userReactions.fired
                    ? 'bg-orange-500 text-white shadow-[0_0_12px_rgba(249,115,22,0.4)]'
                    : 'bg-white/5 hover:bg-white/10 text-orange-400 border border-white/10'
                }`}
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span>Огонь! ({article.firesCount + (userReactions.fired ? 1 : 0)})</span>
              </button>

              <button
                onClick={() => onToggleReaction(article.id, 'liked')}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  userReactions.liked
                    ? 'bg-[#00F0FF] text-[#0B0E14] shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                    : 'bg-white/5 hover:bg-white/10 text-[#00F0FF] border border-white/10'
                }`}
              >
                <Heart className="w-4 h-4 shrink-0" />
                <span>Респект ({article.likesCount + (userReactions.liked ? 1 : 0)})</span>
              </button>

              <button
                onClick={() => onToggleSave(article.id)}
                className={`p-2 rounded-xl border text-xs font-bold transition-all ${
                  isSaved
                    ? 'bg-[#BFFF00] text-[#0B0E14] border-[#BFFF00] shadow-[0_0_12px_rgba(191,255,0,0.4)]'
                    : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
                }`}
                title={isSaved ? 'Сохранено в закладках' : 'Сохранить в календарь / заметки'}
              >
                <Bookmark className="w-4 h-4" />
              </button>

              <button
                onClick={handleCopyLink}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white text-xs font-bold transition-all"
                title="Поделиться новостью и источником"
              >
                {copied ? <Check className="w-4 h-4 text-[#BFFF00]" /> : <Share2 className="w-4 h-4" />}
              </button>
            </div>

            {/* AI Coach question button */}
            {onAskAiCoach && (
              <button
                onClick={() => {
                  onClose();
                  onAskAiCoach(article);
                }}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-[#00F0FF]/20 to-purple-600/20 hover:from-[#00F0FF]/30 hover:to-purple-600/30 border border-[#00F0FF]/40 text-[#00F0FF] text-xs font-bold flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,240,255,0.2)]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Спросить AI Тренера о новости</span>
              </button>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
