import React, { useEffect, useRef, useState } from 'react';
import { WakeLogo } from './WakeLogo';

interface SplashScreenProps {
  onFinish?: () => void;
  minDurationMs?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  minDurationMs = 1800,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const hasFinishedRef = useRef(false);

  useEffect(() => {
    if (hasFinishedRef.current) return;

    // Animate progress smoothly
    const intervalTime = 30;
    const step = 100 / (minDurationMs / intervalTime);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + step;
        if (next >= 100) {
          clearInterval(timer);
          return 100;
        }
        return next;
      });
    }, intervalTime);

    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, Math.max(100, minDurationMs - 400));

    const endTimer = setTimeout(() => {
      if (!hasFinishedRef.current) {
        hasFinishedRef.current = true;
        setIsVisible(false);
        if (onFinishRef.current) {
          onFinishRef.current();
        }
      }
    }, minDurationMs);

    return () => {
      clearInterval(timer);
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
    };
  }, [minDurationMs]);

  if (!isVisible) return null;

  const handleManualSkip = () => {
    if (hasFinishedRef.current) return;
    setIsFadingOut(true);
    setTimeout(() => {
      if (!hasFinishedRef.current) {
        hasFinishedRef.current = true;
        setIsVisible(false);
        if (onFinishRef.current) {
          onFinishRef.current();
        }
      }
    }, 200);
  };

  return (
    <div
      onClick={handleManualSkip}
      className={`fixed inset-0 z-[9999] bg-[#0B0E14] flex flex-col items-center justify-center cursor-pointer select-none transition-opacity duration-500 ease-out ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Ambient background glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#00F0FF]/15 rounded-full blur-[100px] pointer-events-none animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-600/15 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center px-6 animate-fadeIn">
        {/* Animated Brand Logo Icon with authentic reference badge */}
        <div className="relative mb-6">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-[#145d73] border-2 border-[#00F0FF]/40 flex items-center justify-center shadow-[0_0_50px_rgba(0,240,255,0.4)] text-white transform hover:scale-105 transition-transform p-3">
            <WakeLogo className="w-full h-full text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]" />
          </div>
          <div className="absolute -inset-2 rounded-3xl border border-[#00F0FF]/30 animate-ping opacity-30 pointer-events-none" />
        </div>

        {/* Brand App Name */}
        <h1 className="text-4xl sm:text-5xl font-black italic tracking-tighter uppercase text-white font-montserrat">
          <span className="bg-gradient-to-r from-white via-cyan-100 to-[#00F0FF] bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(0,240,255,0.4)]">
            WakeLevel
          </span>
        </h1>

        <p className="text-xs text-cyan-300/80 font-bold uppercase tracking-widest mt-2">
          336 Профессиональных трюков & Спортивный грейдинг
        </p>

        {/* Minimal loading indicator bar */}
        <div className="mt-8 w-48 sm:w-56 h-1.5 bg-[#151921] rounded-full overflow-hidden border border-white/10 p-0.5 shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-[#00F0FF] to-[#BFFF00] rounded-full transition-all duration-100 shadow-[0_0_12px_rgba(0,240,255,0.8)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
