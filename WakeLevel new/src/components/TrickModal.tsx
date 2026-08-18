import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle,
  Copy,
  HelpCircle,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Trick, TrickStatus, UserProfile } from '../types';

interface TrickModalProps {
  trick: Trick | null;
  profile: UserProfile;
  allTricks: Trick[];
  onClose: () => void;
  onUpdateStatus: (trickId: string, status: TrickStatus) => void;
  onSaveNote: (trickId: string, note: string) => void;
  onSelectPrerequisite: (trick: Trick) => void;
  onAskAi?: (trick: Trick) => void;
}

export const TrickModal: React.FC<TrickModalProps> = ({
  trick,
  profile,
  allTricks,
  onClose,
  onUpdateStatus,
  onSaveNote,
  onSelectPrerequisite,
  onAskAi,
}) => {
  if (!trick) return null;

  const currentStatus = profile.trickStatuses[trick.id] || 'not_started';
  const existingNote = profile.customNotes[trick.id] || '';
  const [noteText, setNoteText] = useState(existingNote);
  const [isSavedNote, setIsSavedNote] = useState(false);
  const [isCopiedInstruction, setIsCopiedInstruction] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSaveNote = () => {
    onSaveNote(trick.id, noteText);
    setIsSavedNote(true);
    setTimeout(() => setIsSavedNote(false), 2000);
  };

  // Build full synthesized brief instruction text
  const fullBriefInstruction = [
    trick.description,
    trick.steps?.approach ? `1. Подход: ${trick.steps.approach}` : '',
    trick.steps?.cut ? `2. Зарезка: ${trick.steps.cut}` : '',
    trick.steps?.pop ? `3. Толчок: ${trick.steps.pop}` : '',
    trick.steps?.air ? `4. Полет: ${trick.steps.air}` : '',
    trick.steps?.landing ? `5. Приводнение: ${trick.steps.landing}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Copy instruction to clipboard
  const handleCopyInstruction = async () => {
    const textToCopy = `📋 КРАТКАЯ ИНСТРУКЦИЯ: ${trick.titleRu} (${trick.titleEn})\n` +
      `Сложность: ${trick.difficulty}/10 | Баллы: +${trick.points}\n` +
      `Стойка: ${trick.stance === 'heelside' ? 'Пяточная (Heelside)' : trick.stance === 'toeside' ? 'Носочная (Toeside)' : 'Обе (Both)'}\n\n` +
      `• Описание: ${trick.description}\n` +
      `• 1. Подход: ${trick.steps.approach}\n` +
      `• 2. Зарезка: ${trick.steps.cut}\n` +
      `• 3. Толчок: ${trick.steps.pop}\n` +
      `• 4. Полет & Грэб: ${trick.steps.air}\n` +
      `• 5. Приводнение: ${trick.steps.landing}\n\n` +
      `⚠️ Частые ошибки: ${trick.commonMistakes.join(', ')}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setIsCopiedInstruction(true);
      setTimeout(() => setIsCopiedInstruction(false), 2500);
    } catch (e) {
      console.warn('Failed to copy to clipboard', e);
    }
  };

  // Audio speech narration for quick instruction
  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utteranceText = `Инструкция к трюку ${trick.titleRu}. ` +
      `Сначала: ${trick.steps.approach}. ` +
      `Затем: ${trick.steps.cut}. ` +
      `Момент толчка: ${trick.steps.pop}. ` +
      `В воздухе: ${trick.steps.air}. ` +
      `Приводнение: ${trick.steps.landing}.`;

    const utterance = new SpeechSynthesisUtterance(utteranceText);
    utterance.lang = 'ru-RU';
    utterance.rate = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  // Find prerequisite tricks objects
  const prereqTricks = (trick.prerequisites || []).map((id) => allTricks.find((t) => t.id === id)).filter(Boolean) as Trick[];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
        className="relative w-full max-w-4xl bg-[#151921] border border-white/10 rounded-3xl overflow-hidden shadow-2xl text-white my-8 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between p-6 bg-[#0B0E14] border-b border-white/10 sticky top-0 z-10">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#0B0E14] text-[#00F0FF] border border-[#00F0FF]/30">
                Сложность: {trick.difficulty}/10
              </span>
              <span className="text-xs font-mono font-bold text-[#BFFF00] bg-[#BFFF00]/10 px-2 py-0.5 rounded border border-[#BFFF00]/30">
                +{trick.points} pts
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/5 text-gray-300 border border-white/10">
                Стойка: {trick.stance === 'heelside' ? 'Heelside (Пяточная)' : trick.stance === 'toeside' ? 'Toeside (Носочная)' : 'Both (Обе)'}
              </span>
              {trick.grab && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20">
                  Grab: {trick.grab}
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold uppercase italic tracking-tighter text-white">
              {trick.titleRu}
            </h2>
            <p className="text-xs text-gray-400 italic">
              {trick.titleEn} — <span className="text-gray-300 not-italic">{trick.subcategory}</span>
            </p>
          </div>

          <button
            onClick={() => {
              if (typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
              }
              onClose();
            }}
            className="p-2 rounded-2xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* 1. HIGHLIGHTED BRIEF INSTRUCTION BANNER (КРАТКАЯ ИНСТРУКЦИЯ ПО ТРЮКУ) */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#0B0E14] via-[#111620] to-[#0B0E14] border-2 border-[#00F0FF]/40 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-cyan-950/30 space-y-4">
            
            {/* Ambient Cyan glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#00F0FF]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#00F0FF] text-[#0B0E14] shadow-[0_0_12px_rgba(0,240,255,0.4)]">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold uppercase italic tracking-wider text-white flex items-center gap-2">
                    <span>Краткая инструкция по трюку</span>
                    <span className="text-[10px] font-mono font-bold not-italic px-2 py-0.5 rounded bg-[#BFFF00]/20 text-[#BFFF00] border border-[#BFFF00]/30">
                      Экспресс-памятка
                    </span>
                  </h3>
                  <p className="text-xs text-gray-400">
                    Суть выполнения и ключевые действия в одном блоке
                  </p>
                </div>
              </div>

              {/* Utility actions: Copy & Audio */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={handleToggleSpeech}
                  className={`p-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isSpeaking
                      ? 'bg-amber-400 text-black border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                      : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border-white/10'
                  }`}
                  title={isSpeaking ? 'Остановить озвучивание' : 'Озвучить краткую инструкцию'}
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4 animate-pulse" /> : <Volume2 className="w-4 h-4 text-[#00F0FF]" />}
                  <span className="hidden sm:inline">{isSpeaking ? 'Стоп' : 'Озвучить'}</span>
                </button>

                <button
                  onClick={handleCopyInstruction}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isCopiedInstruction
                      ? 'bg-[#BFFF00] text-[#0B0E14] border-[#BFFF00] shadow-[0_0_12px_rgba(191,255,0,0.5)]'
                      : 'bg-[#00F0FF]/10 hover:bg-[#00F0FF]/20 text-[#00F0FF] border-[#00F0FF]/30'
                  }`}
                  title="Скопировать краткую инструкцию"
                >
                  {isCopiedInstruction ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Скопировано!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Скопировать</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Core Description Text */}
            <div className="relative z-10 bg-[#0B0E14]/80 p-3.5 rounded-2xl border border-white/10">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#00F0FF] block mb-1">
                Главная формула трюка:
              </span>
              <p className="text-xs sm:text-sm text-gray-200 leading-relaxed font-medium">
                {trick.description}
              </p>
            </div>

            {/* Compact 5-Phase Quick Flow Timeline */}
            <div className="relative z-10 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                Краткая цепочка движений (5 фаз):
              </span>
              
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {/* 1. Подход */}
                <div className="bg-[#151921] p-2.5 rounded-xl border border-white/10 flex flex-col justify-between">
                  <div className="text-[10px] font-bold text-[#00F0FF] uppercase mb-1 flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#00F0FF]/20 text-[#00F0FF] flex items-center justify-center text-[9px] font-mono">1</span>
                    <span>Подход</span>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-tight">
                    {trick.steps.approach}
                  </p>
                </div>

                {/* 2. Зарезка */}
                <div className="bg-[#151921] p-2.5 rounded-xl border border-white/10 flex flex-col justify-between">
                  <div className="text-[10px] font-bold text-[#00F0FF] uppercase mb-1 flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#00F0FF]/20 text-[#00F0FF] flex items-center justify-center text-[9px] font-mono">2</span>
                    <span>Зарезка</span>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-tight">
                    {trick.steps.cut}
                  </p>
                </div>

                {/* 3. Толчок */}
                <div className="bg-[#151921] p-2.5 rounded-xl border border-white/10 flex flex-col justify-between">
                  <div className="text-[10px] font-bold text-[#00F0FF] uppercase mb-1 flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#00F0FF]/20 text-[#00F0FF] flex items-center justify-center text-[9px] font-mono">3</span>
                    <span>Толчок</span>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-tight">
                    {trick.steps.pop}
                  </p>
                </div>

                {/* 4. Полет & Грэб */}
                <div className="bg-[#151921] p-2.5 rounded-xl border border-white/10 flex flex-col justify-between">
                  <div className="text-[10px] font-bold text-[#00F0FF] uppercase mb-1 flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#00F0FF]/20 text-[#00F0FF] flex items-center justify-center text-[9px] font-mono">4</span>
                    <span>Полет</span>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-tight">
                    {trick.steps.air}
                  </p>
                </div>

                {/* 5. Приводнение */}
                <div className="bg-[#151921] p-2.5 rounded-xl border border-[#BFFF00]/30 bg-[#BFFF00]/5 flex flex-col justify-between">
                  <div className="text-[10px] font-bold text-[#BFFF00] uppercase mb-1 flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#BFFF00]/20 text-[#BFFF00] flex items-center justify-center text-[9px] font-mono">5</span>
                    <span>Вода</span>
                  </div>
                  <p className="text-[11px] text-gray-200 leading-tight font-medium">
                    {trick.steps.landing}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Pro Advice Note */}
            <div className="relative z-10 flex items-center gap-2 p-2.5 rounded-xl bg-cyan-950/30 border border-[#00F0FF]/20 text-[11px] text-cyan-200">
              <Sparkles className="w-4 h-4 text-[#00F0FF] shrink-0" />
              <span className="leading-snug">
                <strong>Главный фокус райдера:</strong>{' '}
                {trick.grab ? `Не забывай фиксировать ${trick.grab} grab в наивысшей точке и ` : ''}
                сохранять натяжение фала на протяжении всей дуги зарезки до полного отрыва.
              </span>
            </div>

          </div>

          {/* STATUS SELECTOR BANNER */}
          <div className="bg-[#0B0E14] p-4 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">Ваш статус по трюку:</span>
              <span className="text-sm font-bold text-[#00F0FF]">
                {currentStatus === 'mastered' && '🌟 Освоил уверенно (Mastered)'}
                {currentStatus === 'landed' && '✓ Сделал / Приводнил (Landed)'}
                {currentStatus === 'learning' && '⏳ Учусь / В процессе'}
                {currentStatus === 'not_started' && '⚪ Не пробовал'}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => onUpdateStatus(trick.id, 'not_started')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  currentStatus === 'not_started'
                    ? 'bg-white/10 text-white'
                    : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                Не пробовал
              </button>

              <button
                onClick={() => onUpdateStatus(trick.id, 'learning')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  currentStatus === 'learning'
                    ? 'bg-amber-400 text-[#0B0E14]'
                    : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                Учусь
              </button>

              <button
                onClick={() => onUpdateStatus(trick.id, 'landed')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  currentStatus === 'landed'
                    ? 'bg-[#00F0FF] text-[#0B0E14] shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                    : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                Сделал (Landed)
              </button>

              <button
                onClick={() => onUpdateStatus(trick.id, 'mastered')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  currentStatus === 'mastered'
                    ? 'bg-[#BFFF00] text-[#0B0E14] shadow-[0_0_10px_rgba(191,255,0,0.4)]'
                    : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                Освоил уверенно
              </button>
            </div>
          </div>

          {/* AI COACH ASK BANNER */}
          {onAskAi && (
            <div className="bg-gradient-to-r from-cyan-950/40 via-[#151921] to-blue-950/40 border border-[#00F0FF]/30 p-3.5 rounded-2xl flex items-center justify-between gap-3 shadow-[0_0_20px_rgba(0,240,255,0.1)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#00F0FF] text-[#0B0E14] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(0,240,255,0.4)]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    Есть вопросы по зарезке или технике?
                  </h4>
                  <p className="text-[11px] text-gray-400">
                    Спроси ИИ-инструктора WakeLevel в режиме живого диалога
                  </p>
                </div>
              </div>

              <button
                onClick={() => onAskAi(trick)}
                className="px-3.5 py-2 rounded-xl bg-[#00F0FF] hover:bg-[#00F0FF]/90 text-[#0B0E14] font-bold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:scale-105 shrink-0"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Задать вопрос ИИ</span>
              </button>
            </div>
          )}

          {/* STEP BY STEP BREAKDOWN */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#BFFF00]" />
              Развернутая техника исполнения по этапам
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-[#0B0E14] p-3.5 rounded-2xl border border-white/10">
                <div className="font-bold text-[#00F0FF] mb-1 uppercase tracking-wider">1. Подход и линия (Approach):</div>
                <p className="text-gray-300 leading-relaxed">{trick.steps.approach}</p>
              </div>

              <div className="bg-[#0B0E14] p-3.5 rounded-2xl border border-white/10">
                <div className="font-bold text-[#00F0FF] mb-1 uppercase tracking-wider">2. Зарезка и фал (Cut):</div>
                <p className="text-gray-300 leading-relaxed">{trick.steps.cut}</p>
              </div>

              <div className="bg-[#0B0E14] p-3.5 rounded-2xl border border-white/10">
                <div className="font-bold text-[#00F0FF] mb-1 uppercase tracking-wider">3. Толчок и взлет (Pop):</div>
                <p className="text-gray-300 leading-relaxed">{trick.steps.pop}</p>
              </div>

              <div className="bg-[#0B0E14] p-3.5 rounded-2xl border border-white/10">
                <div className="font-bold text-[#00F0FF] mb-1 uppercase tracking-wider">4. Вращение и хват (Air & Grab):</div>
                <p className="text-gray-300 leading-relaxed">{trick.steps.air}</p>
              </div>
            </div>

            <div className="bg-[#0B0E14] p-3.5 rounded-2xl border border-white/10 text-xs">
              <div className="font-bold text-[#BFFF00] mb-1 uppercase tracking-wider">5. Приводнение (Landing):</div>
              <p className="text-gray-300 leading-relaxed">{trick.steps.landing}</p>
            </div>
          </div>

          {/* MISTAKES AND SAFETY */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="bg-amber-500/10 p-4 rounded-2xl border border-amber-500/20 text-xs">
              <h4 className="font-bold uppercase tracking-wider text-amber-300 mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Распространенные ошибки:
              </h4>
              <ul className="list-disc list-inside space-y-1 text-gray-300">
                {trick.commonMistakes.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>

            <div className="bg-rose-500/10 p-4 rounded-2xl border border-rose-500/20 text-xs">
              <h4 className="font-bold uppercase tracking-wider text-rose-300 mb-2 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                Техника безопасности:
              </h4>
              <ul className="list-disc list-inside space-y-1 text-gray-300">
                {trick.safetyTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>

          </div>

          {/* PREREQUISITES TREE */}
          {prereqTricks.length > 0 && (
            <div className="bg-[#0B0E14] p-4 rounded-2xl border border-white/10 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Базовые трюки перед изучением (Prerequisites):</h4>
              <div className="flex items-center gap-2 flex-wrap">
                {prereqTricks.map((p) => {
                  const pStatus = profile.trickStatuses[p.id] || 'not_started';
                  return (
                    <button
                      key={p.id}
                      onClick={() => onSelectPrerequisite(p)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                        pStatus === 'mastered' || pStatus === 'landed'
                          ? 'bg-[#BFFF00]/10 text-[#BFFF00] border-[#BFFF00]/30'
                          : 'bg-white/5 text-gray-300 border-white/10'
                      }`}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>{p.titleRu}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* PERSONAL RIDER NOTES */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Личные заметки по трюку:</h4>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Запишите особенности попыток, настройки лески, подводящие упражнения или советы тренера..."
              className="w-full p-3 bg-[#0B0E14] border border-white/10 focus:border-[#00F0FF] rounded-2xl text-xs text-white placeholder-gray-500 outline-none h-24 resize-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-gray-500">Заметки сохраняются в профиле</span>
              <button
                onClick={handleSaveNote}
                className="px-4 py-2 rounded-xl bg-[#00F0FF] hover:bg-[#00F0FF]/80 text-[#0B0E14] font-bold text-xs transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)]"
              >
                {isSavedNote ? '✓ Сохранено!' : 'Сохранить заметку'}
              </button>
            </div>
          </div>

        </div>

      </motion.div>
    </motion.div>
  );
};
