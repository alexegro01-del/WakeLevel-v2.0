import React, { useState } from 'react';
import { 
  Award, 
  BookOpen, 
  CheckCircle2, 
  ChevronRight, 
  Compass, 
  Droplets, 
  Flame, 
  HeartHandshake, 
  HelpCircle, 
  Layers, 
  Lightbulb, 
  MapPin, 
  Rocket, 
  ShieldAlert, 
  ShieldCheck, 
  Sparkles, 
  Trophy, 
  Waves, 
  Wind, 
  X, 
  Zap 
} from 'lucide-react';
import { WakeLogo } from './WakeLogo';

interface AboutWakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToCatalog?: () => void;
  onOpenAiCoach?: () => void;
  isLiquidGlass?: boolean;
}

export const AboutWakeModal: React.FC<AboutWakeModalProps> = ({
  isOpen,
  onClose,
  onNavigateToCatalog,
  onOpenAiCoach,
  isLiquidGlass = true,
}) => {
  const [activeTab, setActiveTab] = useState<'what_is_wake' | 'who_is_it_for' | 'advantages' | 'rider_rules'>('what_is_wake');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/85 backdrop-blur-xl animate-fadeIn">
      
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#00F0FF]/15 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-[#BFFF00]/10 rounded-full blur-[100px] pointer-events-none" />

      <div className={`relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl overflow-hidden shadow-2xl transition-all ${
        isLiquidGlass
          ? 'bg-[#151921]/90 backdrop-blur-2xl border border-white/20 shadow-[0_20px_60px_rgba(0,0,0,0.8)]'
          : 'bg-[#151921] border border-white/15'
      }`}>
        
        {/* HEADER SECTION */}
        <div className="relative p-5 sm:p-6 pb-4 border-b border-white/10 flex items-center justify-between shrink-0 bg-gradient-to-r from-cyan-950/40 via-transparent to-lime-950/20">
          <div className="flex items-center gap-3.5">
            {/* Authentic WakeLevel Logo */}
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center p-1 shadow-lg shrink-0 ${
              isLiquidGlass
                ? 'liquid-glass-cyan shadow-[0_0_20px_rgba(0,240,255,0.4)]'
                : 'bg-gradient-to-br from-[#00F0FF] to-cyan-500 text-[#0B0E14]'
            }`}>
              <WakeLogo className="w-9 h-9 text-white drop-shadow" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black italic tracking-tighter uppercase text-white">
                  WakeLevel
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#00F0FF]/20 text-[#00F0FF] border border-[#00F0FF]/30">
                  Rider's Guide & Manifesto
                </span>
              </div>
              <p className="text-xs text-gray-400 font-medium mt-0.5 hidden sm:block">
                Гид по вселенной вейкбординга и твой персональный радар прогрессии 🏄‍♂️
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all text-gray-400 hover:text-white cursor-pointer ${
              isLiquidGlass ? 'liquid-glass-neutral' : 'bg-white/5 hover:bg-white/10 border border-white/10'
            }`}
            title="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* NAVIGATION SUB-TABS */}
        <div className="px-4 sm:px-6 pt-3 pb-2 bg-[#0B0E14]/70 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => setActiveTab('what_is_wake')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
              activeTab === 'what_is_wake'
                ? isLiquidGlass
                  ? 'liquid-glass-cyan !font-extrabold shadow-[0_0_15px_rgba(0,240,255,0.3)]'
                  : 'bg-[#00F0FF]/20 text-[#00F0FF] border border-[#00F0FF]/40'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Waves className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span>Что такое вейкбординг?</span>
          </button>

          <button
            onClick={() => setActiveTab('who_is_it_for')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
              activeTab === 'who_is_it_for'
                ? isLiquidGlass
                  ? 'liquid-glass-lime !text-white !font-extrabold shadow-[0_0_15px_rgba(191,255,0,0.3)]'
                  : 'bg-[#BFFF00]/20 text-[#BFFF00] border border-[#BFFF00]/40'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Rocket className="w-3.5 h-3.5 text-[#BFFF00]" />
            <span>Для кого этот апп</span>
          </button>

          <button
            onClick={() => setActiveTab('advantages')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
              activeTab === 'advantages'
                ? isLiquidGlass
                  ? 'liquid-glass-purple !text-white !font-extrabold shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                  : 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-purple-400" />
            <span>Преимущества & Фишки</span>
          </button>

          <button
            onClick={() => setActiveTab('rider_rules')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
              activeTab === 'rider_rules'
                ? isLiquidGlass
                  ? 'liquid-glass-amber !text-white !font-extrabold shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Кодекс райдера</span>
          </button>
        </div>

        {/* SCROLLABLE CONTENT BODY */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 text-sm text-gray-200 leading-relaxed font-sans">
          
          {/* TAB 1: ЧТО ТАКОЕ ВЕЙКБОРДИНГ */}
          {activeTab === 'what_is_wake' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Hero Banner Card */}
              <div className="relative p-6 rounded-2xl bg-gradient-to-br from-[#0B0E14] via-[#151921] to-cyan-950/30 border border-cyan-500/30 shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                  <WakeLogo className="w-48 h-48 text-cyan-400" />
                </div>
                
                <div className="relative z-10 max-w-2xl space-y-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/30">
                    🤙 Взгляд из-под шлема
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight text-white uppercase">
                    Вейк — это не просто спорт, это чистый адреналиновый полет
                  </h2>
                  <p className="text-gray-300 text-sm sm:text-base">
                    Забудь про скучные водные лыжи. Вейкбординг — это бешеная смесь <strong>сноубординга, скейтборда и серфинга на максималках</strong>. Ты несешься по водной глади на скорости 30–35 км/ч, жестко контролируешь натяжение фала в руках и используешь воду как трамплин для амплитудных трюков.
                  </p>
                </div>
              </div>

              {/* 2 Main Disciplines */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div className="p-5 rounded-2xl bg-[#0B0E14]/80 border border-white/10 hover:border-cyan-400/40 transition-all space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/30 flex items-center justify-center text-[#00F0FF]">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-white italic uppercase tracking-tight">
                    1. Кабельный вейкбординг (Cable Park)
                  </h3>
                  <p className="text-xs text-gray-300">
                    Каталка на канатно-буксировочных установках — кольцевых 5-6 опорных дорожках или реверсивных лебедках (2D). В акватории стоят фигуры: <strong>кикеры (трамплины), рейлы, пайпы, фанбоксы и пул-гэпы</strong>. Ты взлетаешь на 3-4 метра над водой, крутишь инверты (Tantrum, Backroll) и скользишь по пластику.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#0B0E14]/80 border border-white/10 hover:border-lime-400/40 transition-all space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#BFFF00]/10 border border-[#BFFF00]/30 flex items-center justify-center text-[#BFFF00]">
                    <Waves className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-white italic uppercase tracking-tight">
                    2. Катерный вейкбординг (Boat Wake)
                  </h3>
                  <p className="text-xs text-gray-300">
                    Каталка за специальным спортивным катером-буксировщиком (Nautique, MasterCraft, Malibu). Балластные цистерны создают мощную стоячую волну-кикер. Райдер режет от волны до волны (Wake-to-Wake), делая амплитудные вылеты, тройные вращения и затяжные грэбы.
                  </p>
                </div>

              </div>

              {/* Pain points of riders */}
              <div className="p-5 rounded-2xl bg-red-950/20 border border-red-500/30 space-y-3">
                <div className="flex items-center gap-2 text-red-400 font-bold text-sm uppercase tracking-wide">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Главная боль райдера: почему 80% застревают на одном уровне?</span>
                </div>
                <p className="text-xs text-gray-300">
                  Многие катаются сезон за сезоном, умеют только стартовать и прыгать базовое олли, но боятся пойти на кикер или закрутить 180. Причина проста: <strong>отсутствие системы пререквизитов</strong>. Нельзя учить сложный инверт вроде KGB или Moby Dick, не умея держать правильный угол зарезки и перехват фала у переднего бедра. Без четкого трекинга каждая тренировка превращается в слив времени и денег на лебедке.
                </p>
              </div>

            </div>
          )}

          {/* TAB 2: ДЛЯ КОГО ЭТОТ АПП */}
          {activeTab === 'who_is_it_for' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="text-center max-w-xl mx-auto space-y-2">
                <h2 className="text-2xl font-black italic tracking-tight text-white uppercase">
                  WakeLevel создан для тех, кто хочет реального прогресса на воде
                </h2>
                <p className="text-xs text-gray-400">
                  От тех, кто вчера впервые надел гидрокостюм, до опытных про-райдеров, мочащих дабл-инверты.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Level 1: Новички */}
                <div className="p-5 rounded-2xl bg-[#0B0E14]/80 border border-cyan-500/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/30">
                      Уровень: Rookie / Beginner
                    </span>
                    <span className="text-xs font-mono font-bold text-gray-400">Level 1–2</span>
                  </div>
                  <h3 className="text-base font-bold text-white">Новичкам и тем, кто только пришел на спот</h3>
                  <p className="text-xs text-gray-300">
                    Поможет выбрать стойку (Regular / Goofy), освоить безопасный старт с понтона, научит не ловить передний кант («швабру»), уверенно проходить угловые опоры на кольце и сделать первые безопасные трюки с воды (Surface 180, Butterslide, Ollie).
                  </p>
                </div>

                {/* Level 2: Любители */}
                <div className="p-5 rounded-2xl bg-[#0B0E14]/80 border border-lime-500/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-[#BFFF00]/15 text-[#BFFF00] border border-[#BFFF00]/30">
                      Уровень: Intermediate / Amateur
                    </span>
                    <span className="text-xs font-mono font-bold text-gray-400">Level 3–4</span>
                  </div>
                  <h3 className="text-base font-bold text-white">Любителям, готовым покорять парковые фигуры</h3>
                  <p className="text-xs text-gray-300">
                    Четкое дерево трюков для первого заезда на кикер (Kicker Straight Air, Indy Grab) и скольжения по рейлу (50-50, Boardslide, Lipslide). Пошаговый план прокачки без страха и ушибов.
                  </p>
                </div>

                {/* Level 3: Продвинутые */}
                <div className="p-5 rounded-2xl bg-[#0B0E14]/80 border border-purple-500/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-purple-500/15 text-purple-300 border border-purple-500/30">
                      Уровень: Advanced / Pro
                    </span>
                    <span className="text-xs font-mono font-bold text-gray-400">Level 5–6</span>
                  </div>
                  <h3 className="text-base font-bold text-white">Продвинутым райдерам и шредерам</h3>
                  <p className="text-xs text-gray-300">
                    Инверты с кикера (Tantrum, Backroll, Scarecrow), мощные флэт-трюки с зарезки (Raley, S-Bend, Krypt) и сложные трансферы на фигурах с перехватом фала (Blind Judge, 313, KGB).
                  </p>
                </div>

                {/* Level 4: Тренеры */}
                <div className="p-5 rounded-2xl bg-[#0B0E14]/80 border border-amber-500/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      Уровень: Coaches & Clubs
                    </span>
                    <span className="text-xs font-mono font-bold text-gray-400">All Levels</span>
                  </div>
                  <h3 className="text-base font-bold text-white">Инструкторам и вейк-школам</h3>
                  <p className="text-xs text-gray-300">
                    Готовый методический инструмент. Контролируйте базу учеников, назначайте следующие пререквизиты и объективно оценивайте уровень по спортивной системе WakeLevel Score.
                  </p>
                </div>

              </div>

            </div>
          )}

          {/* TAB 3: ПРЕИМУЩЕСТВА И ФИШКИ */}
          {activeTab === 'advantages' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Feature 1 */}
                <div className="p-5 rounded-2xl bg-[#0B0E14]/80 border border-white/10 space-y-2">
                  <div className="flex items-center gap-2.5 text-[#00F0FF] font-bold text-sm">
                    <BookOpen className="w-5 h-5 shrink-0" />
                    <span>336 Реальных трюков на русском языке</span>
                  </div>
                  <p className="text-xs text-gray-300">
                    Самая полная в СНГ систематизированная база: 4 категории (Surface, Kicker/Air, Obstacles/Rails, Cable/Flat), профессиональная терминология, точные описания биомеханики и видео-подсказки.
                  </p>
                </div>

                {/* Feature 2 */}
                <div className="p-5 rounded-2xl bg-[#0B0E14]/80 border border-white/10 space-y-2">
                  <div className="flex items-center gap-2.5 text-[#BFFF00] font-bold text-sm">
                    <ShieldCheck className="w-5 h-5 shrink-0" />
                    <span>Система Пререквизитов (Защита от уборок)</span>
                  </div>
                  <p className="text-xs text-gray-300">
                    Трюки связаны в логическое дерево прогрессии. Приложение подскажет, какие базовые движения нужно закрепить, прежде чем рисковать на сложных вращениях.
                  </p>
                </div>

                {/* Feature 3 */}
                <div className="p-5 rounded-2xl bg-[#0B0E14]/80 border border-white/10 space-y-2">
                  <div className="flex items-center gap-2.5 text-purple-400 font-bold text-sm">
                    <Sparkles className="w-5 h-5 shrink-0" />
                    <span>Персональный AI-Тренер прямо в кармане</span>
                  </div>
                  <p className="text-xs text-gray-300">
                    Застрял на бэкфлипе или не получается перехват фала? Спроси нейро-тренера прямо с понтона — он разложит положение рук, натяжение фала и взгляд при приводнении за секунду.
                  </p>
                </div>

                {/* Feature 4 */}
                <div className="p-5 rounded-2xl bg-[#0B0E14]/80 border border-white/10 space-y-2">
                  <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
                    <Trophy className="w-5 h-5 shrink-0" />
                    <span>Спортивный Грейдинг & Очки WakeLevel</span>
                  </div>
                  <p className="text-xs text-gray-300">
                    Каждый посаженный трюк («Landed» или «Mastered») дает реальные очки. Расти по рангам: от Новичка до Мастера Спорта и Легенды Вейка с симулятором прокачки очков.
                  </p>
                </div>

              </div>

              {/* CTA Action Buttons */}
              <div className="p-5 rounded-2xl bg-[#0B0E14] border border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="font-black text-white text-base">Готов к мощной каталке?</h4>
                  <p className="text-xs text-gray-400">Открой каталог всех 336 трюков или спроси совет у AI-тренера прямо сейчас.</p>
                </div>
                
                <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
                  {onNavigateToCatalog && (
                    <button
                      onClick={() => {
                        onClose();
                        onNavigateToCatalog();
                      }}
                      className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        isLiquidGlass
                          ? 'liquid-glass-cyan shadow-[0_0_20px_rgba(0,240,255,0.4)]'
                          : 'bg-[#00F0FF] text-[#0B0E14] font-bold hover:bg-cyan-300'
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Каталог трюков</span>
                    </button>
                  )}

                  {onOpenAiCoach && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenAiCoach();
                      }}
                      className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        isLiquidGlass
                          ? 'liquid-glass-purple shadow-[0_0_20px_rgba(168,85,247,0.4)]'
                          : 'bg-purple-600 text-white font-bold hover:bg-purple-500'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>AI Тренер</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: КОДЕКС РАЙДЕРА */}
          {activeTab === 'rider_rules' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0B0E14] via-[#151921] to-amber-950/20 border border-amber-500/30 space-y-4">
                <div className="flex items-center gap-2 text-amber-400 font-black text-sm uppercase tracking-wide">
                  <Flame className="w-5 h-5" />
                  <span>5 Золотых заповедей вейкбординга (Советы от бывалых райдеров):</span>
                </div>

                <div className="space-y-3.5 text-xs text-gray-200">
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center font-bold shrink-0 text-xs">
                      1
                    </span>
                    <div>
                      <strong className="text-white text-sm">Держи фал у переднего бедра:</strong>
                      <p className="text-gray-300 mt-0.5">
                        Не отдавай руки лебедке или катеру. Согнутые в локтях руки и рукоятка у талии дают максимальный контроль и спасают от вырывания плеч при зарезке.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center font-bold shrink-0 text-xs">
                      2
                    </span>
                    <div>
                      <strong className="text-white text-sm">Колени — твои главные амортизаторы:</strong>
                      <p className="text-gray-300 mt-0.5">
                        Никогда не катай на прямых ногах. Мягкие, пружинящие колени поглощают удары о воду при приземлении и удерживают равновесие на узких рейлах.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center font-bold shrink-0 text-xs">
                      3
                    </span>
                    <div>
                      <strong className="text-white text-sm">Смотри на горизонт, а не под ноги:</strong>
                      <p className="text-gray-300 mt-0.5">
                        Куда направлен взгляд — туда летит тело. Опустил голову в воду — поймал передний кант. Смотри на выход с фигуры или точку приводнения (Spot the Landing).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center font-bold shrink-0 text-xs">
                      4
                    </span>
                    <div>
                      <strong className="text-white text-sm">Прогрессивная зарезка (Progressive Edge):</strong>
                      <p className="text-gray-300 mt-0.5">
                        Начинай заход на кикер плавно и постепенно увеличивай давление на кант к моменту вылета. Максимальное натяжение должно быть в самой верхней точке!
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center font-bold shrink-0 text-xs">
                      5
                    </span>
                    <div>
                      <strong className="text-white text-sm">Уборка — это часть пути к стилю:</strong>
                      <p className="text-gray-300 mt-0.5">
                        Разложился на воде? Подними руку, дай знак оператору, что всё окей, выплывай на берег, проанализируй ошибку в WakeLevel и зайди на вторую попытку с чистой головой!
                      </p>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>

        {/* FOOTER ACTION BAR */}
        <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0B0E14] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
            <span className="hidden sm:inline">Клик по логотипу <strong>WakeLevel</strong> в шапке всегда откроет этот манифест</span>
          </div>

          <button
            onClick={onClose}
            className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
              isLiquidGlass
                ? 'liquid-glass-cyan shadow-[0_0_20px_rgba(0,240,255,0.4)]'
                : 'bg-[#00F0FF] text-[#0B0E14] font-bold hover:bg-cyan-300 shadow-md'
            }`}
          >
            <span>В бой на воду! 🏄‍♂️</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
};
