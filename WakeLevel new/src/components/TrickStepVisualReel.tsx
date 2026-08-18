import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  Flame,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Trick } from '../types';
import {
  generateNanoBananaStepImage,
  getTrickStepVisuals,
  TrickStepVisualData,
} from '../utils/trickVisualGenerator';

interface TrickStepVisualReelProps {
  trick: Trick;
  className?: string;
  onOpenAiChat?: (trick: Trick) => void;
}

export const TrickStepVisualReel: React.FC<TrickStepVisualReelProps> = ({
  trick,
  className = '',
  onOpenAiChat,
}) => {
  const [steps, setSteps] = useState<TrickStepVisualData[]>([]);
  const [activePhase, setActivePhase] = useState<number>(1);
  const [isPlayingSlideshow, setIsPlayingSlideshow] = useState<boolean>(false);
  const [isGeneratingCurrent, setIsGeneratingCurrent] = useState<boolean>(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copiedImage, setCopiedImage] = useState<boolean>(false);

  // Load step data when trick changes
  useEffect(() => {
    const loaded = getTrickStepVisuals(trick);
    setSteps(loaded);
    setActivePhase(1);
    setIsPlayingSlideshow(false);
  }, [trick]);

  // Slideshow auto-advance
  useEffect(() => {
    if (!isPlayingSlideshow) return;

    const timer = setInterval(() => {
      setActivePhase((prev) => (prev >= 5 ? 1 : prev + 1));
    }, 2800);

    return () => clearInterval(timer);
  }, [isPlayingSlideshow]);

  const currentStep = steps.find((s) => s.phase === activePhase) || steps[0];

  // Generate single step with Nano Banana
  const handleGenerateCurrentStep = async () => {
    if (!currentStep || isGeneratingCurrent || isGeneratingAll) return;

    setIsGeneratingCurrent(true);
    setGenerationProgress(`Генерация фазы ${currentStep.phase}/5 через Nano Banana...`);

    try {
      const generatedUrl = await generateNanoBananaStepImage({
        trickId: trick.id,
        trickTitleRu: trick.titleRu,
        trickTitleEn: trick.titleEn,
        phase: currentStep.phase,
        phaseName: currentStep.titleRu,
        prompt: currentStep.prompt,
      });

      setSteps((prev) =>
        prev.map((s) =>
          s.phase === currentStep.phase
            ? { ...s, imageUrl: generatedUrl, isAiGenerated: true }
            : s
        )
      );
    } catch (err: any) {
      console.error('Failed to generate image:', err);
    } finally {
      setIsGeneratingCurrent(false);
      setGenerationProgress('');
    }
  };

  // Generate all 5 steps in sequence
  const handleGenerateAllSteps = async () => {
    if (isGeneratingAll || isGeneratingCurrent) return;

    setIsGeneratingAll(true);

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      setGenerationProgress(`Генерация фазы ${step.phase}/5 (${step.titleRu}) через Nano Banana...`);
      try {
        const generatedUrl = await generateNanoBananaStepImage({
          trickId: trick.id,
          trickTitleRu: trick.titleRu,
          trickTitleEn: trick.titleEn,
          phase: step.phase,
          phaseName: step.titleRu,
          prompt: step.prompt,
        });

        setSteps((prev) =>
          prev.map((s) =>
            s.phase === step.phase
              ? { ...s, imageUrl: generatedUrl, isAiGenerated: true }
              : s
          )
        );
      } catch (e) {
        console.warn(`Error generating step ${step.phase}:`, e);
      }
    }

    setIsGeneratingAll(false);
    setGenerationProgress('');
  };

  const handleDownloadImage = () => {
    if (!currentStep?.imageUrl) return;
    const link = document.createElement('a');
    link.href = currentStep.imageUrl;
    link.download = `wakelevel_${trick.id}_phase_${currentStep.phase}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyImage = async () => {
    if (!currentStep?.imageUrl) return;
    try {
      if (currentStep.imageUrl.startsWith('data:image/svg')) {
        await navigator.clipboard.writeText(decodeURIComponent(currentStep.imageUrl.split(',')[1] || ''));
      } else {
        await navigator.clipboard.writeText(currentStep.imageUrl);
      }
      setCopiedImage(true);
      setTimeout(() => setCopiedImage(false), 2000);
    } catch (e) {
      console.warn('Could not copy image', e);
    }
  };

  if (!currentStep) return null;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase italic tracking-wider text-white flex items-center gap-2">
              <span>Пошаговая фото-серия трюка</span>
              <span className="text-[9px] font-mono font-bold not-italic px-2 py-0.5 rounded bg-gradient-to-r from-amber-400/20 to-orange-500/20 text-amber-300 border border-amber-400/40">
                Nano Banana AI
              </span>
            </h3>
            <p className="text-[11px] text-gray-400">
              Наглядная 5-фазная фото-раскадровка техники исполнения
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Slideshow button */}
          <button
            onClick={() => setIsPlayingSlideshow(!isPlayingSlideshow)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
              isPlayingSlideshow
                ? 'bg-[#BFFF00] text-[#0B0E14] border-[#BFFF00] shadow-[0_0_12px_rgba(191,255,0,0.5)]'
                : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
            }`}
            title="Автовоспроизведение серии"
          >
            <Play className={`w-3.5 h-3.5 ${isPlayingSlideshow ? 'animate-spin' : ''}`} />
            <span>{isPlayingSlideshow ? 'Пауза' : 'Слайд-шоу'}</span>
          </button>

          {/* AI Generator button */}
          <button
            onClick={handleGenerateCurrentStep}
            disabled={isGeneratingCurrent || isGeneratingAll}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400 hover:opacity-90 text-black font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(245,158,11,0.4)] disabled:opacity-50 cursor-pointer"
            title="Сгенерировать реалистичное фото текущей фазы в Nano Banana"
          >
            {isGeneratingCurrent ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Генерация...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Nano Banana Фото</span>
              </>
            )}
          </button>

          {/* Generate all button */}
          <button
            onClick={handleGenerateAllSteps}
            disabled={isGeneratingCurrent || isGeneratingAll}
            className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-50"
            title="Сгенерировать всю серию из 5 фото"
          >
            {isGeneratingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
            ) : (
              <Layers className="w-3.5 h-3.5 text-[#00F0FF]" />
            )}
            <span className="hidden md:inline">Все 5 фаз</span>
          </button>
        </div>
      </div>

      {/* GENERATION STATUS ALERT */}
      {(isGeneratingCurrent || isGeneratingAll) && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 flex items-center gap-3 animate-pulse">
          <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
          <p className="text-xs text-amber-200 font-medium">
            {generationProgress || 'Нейросеть Nano Banana рендерит фото-реализацию фазы трюка...'}
          </p>
        </div>
      )}

      {/* MAIN VISUAL CANVAS & VIEWER */}
      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#0B0E14] group shadow-2xl">
        {/* The Visual Image or SVG Render */}
        <div className="aspect-[16/9] w-full relative flex items-center justify-center bg-gradient-to-b from-[#090C12] to-[#121620]">
          {currentStep.imageUrl ? (
            <img
              src={currentStep.imageUrl}
              alt={`${trick.titleRu} - ${currentStep.titleRu}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover select-none transition-transform duration-500"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-6 text-center text-gray-500">
              <Camera className="w-10 h-10 mb-2 opacity-40 text-[#00F0FF]" />
              <span className="text-xs font-bold">Нажмите «Nano Banana Фото» для генерации</span>
            </div>
          )}

          {/* AI Badge Overlay */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
            <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-lg bg-[#0B0E14]/90 text-[#00F0FF] border border-[#00F0FF]/40 backdrop-blur-md shadow-lg">
              Фаза {currentStep.phase} из 5: {currentStep.titleRu}
            </span>
            {currentStep.isAiGenerated && (
              <span className="text-[9px] font-mono font-bold uppercase px-2 py-1 rounded-lg bg-amber-400/90 text-black shadow-lg">
                ★ Nano Banana
              </span>
            )}
          </div>

          {/* Quick Step Switcher Overlays (Left/Right Arrows) */}
          <button
            onClick={() => setActivePhase((prev) => (prev <= 1 ? 5 : prev - 1))}
            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-black/60 hover:bg-black/90 text-white/80 hover:text-white backdrop-blur-sm transition-all border border-white/10 opacity-70 hover:opacity-100"
            title="Предыдущая фаза"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setActivePhase((prev) => (prev >= 5 ? 1 : prev + 1))}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-black/60 hover:bg-black/90 text-white/80 hover:text-white backdrop-blur-sm transition-all border border-white/10 opacity-70 hover:opacity-100"
            title="Следующая фаза"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Top Right Utility Buttons */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10 opacity-90 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleDownloadImage}
              className="p-2 rounded-xl bg-black/70 hover:bg-black text-white/90 hover:text-white backdrop-blur-md border border-white/10 transition-all text-xs"
              title="Скачать фото"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsFullscreen(true)}
              className="p-2 rounded-xl bg-black/70 hover:bg-black text-white/90 hover:text-white backdrop-blur-md border border-white/10 transition-all text-xs"
              title="Развернуть на весь экран"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bottom Caption Overlay */}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-4 pt-8 text-white z-10">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
              <span className="text-xs font-extrabold uppercase tracking-wide text-[#00F0FF]">
                {currentStep.titleRu} <span className="text-gray-400 text-[11px] italic font-normal">({currentStep.titleEn})</span>
              </span>
              <span className="text-[11px] font-medium text-[#BFFF00] bg-[#BFFF00]/10 px-2 py-0.5 rounded border border-[#BFFF00]/20">
                {currentStep.cue}
              </span>
            </div>
            <p className="text-xs text-gray-200 leading-relaxed line-clamp-2">
              {currentStep.description}
            </p>
          </div>
        </div>
      </div>

      {/* 5-PHASE INTERACTIVE THUMBNAILS REEL */}
      <div className="grid grid-cols-5 gap-2">
        {steps.map((step) => {
          const isActive = step.phase === activePhase;
          return (
            <button
              key={step.phase}
              onClick={() => {
                setActivePhase(step.phase);
                setIsPlayingSlideshow(false);
              }}
              className={`p-2 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between group ${
                isActive
                  ? 'bg-gradient-to-b from-[#00F0FF]/15 to-[#151921] border-[#00F0FF] shadow-[0_0_14px_rgba(0,240,255,0.3)] scale-[1.02]'
                  : 'bg-[#0B0E14] hover:bg-[#151921] border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-mono font-bold ${
                    isActive ? 'bg-[#00F0FF] text-black' : 'bg-white/10 text-gray-400'
                  }`}
                >
                  {step.phase}
                </span>
                {step.isAiGenerated && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.8)]" title="Сгенерировано Nano Banana" />
                )}
              </div>

              <div className="text-[10px] font-bold text-white truncate line-clamp-1">
                {step.titleRu.split(' ')[0]}
              </div>

              {/* Mini step progress bar */}
              <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden mt-1.5">
                <div
                  className={`h-full transition-all ${
                    isActive ? 'bg-[#00F0FF] w-full' : 'bg-transparent w-0'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {isFullscreen && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-between p-4 sm:p-8 animate-fadeIn">
          {/* Header */}
          <div className="w-full max-w-6xl flex items-center justify-between gap-4 text-white">
            <div>
              <span className="text-xs font-mono font-bold text-[#00F0FF] uppercase">
                {trick.titleRu} • Фаза {currentStep.phase}/5
              </span>
              <h2 className="text-xl font-bold uppercase italic text-white">
                {currentStep.titleRu}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadImage}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Скачать</span>
              </button>
              <button
                onClick={() => setIsFullscreen(false)}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all"
              >
                <Minimize2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Big Image Frame */}
          <div className="relative max-w-6xl w-full max-h-[75vh] flex items-center justify-center rounded-3xl overflow-hidden border border-white/15 bg-[#0B0E14] shadow-2xl my-4">
            <img
              src={currentStep.imageUrl}
              alt={currentStep.titleRu}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-auto max-w-full object-contain"
            />
          </div>

          {/* Bottom Thumbnails Strip */}
          <div className="w-full max-w-3xl flex items-center justify-center gap-2">
            {steps.map((s) => (
              <button
                key={s.phase}
                onClick={() => setActivePhase(s.phase)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                  s.phase === activePhase
                    ? 'bg-[#00F0FF] text-black border-[#00F0FF]'
                    : 'bg-white/5 text-gray-300 border-white/10'
                }`}
              >
                {s.phase}. {s.titleRu.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
