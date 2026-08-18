import React, { useState } from 'react';
import { Check, Code, Copy, Download, FileText, X } from 'lucide-react';
import { TRICK_JSON_SCHEMA, USER_PROFILE_JSON_SCHEMA } from '../utils/schemas';

export const SchemaModal: React.FC = () => {
  const [activeSchemaTab, setActiveSchemaTab] = useState<'trick' | 'profile'>('trick');
  const [copied, setCopied] = useState(false);

  const currentSchema = activeSchemaTab === 'trick' ? TRICK_JSON_SCHEMA : USER_PROFILE_JSON_SCHEMA;
  const jsonText = JSON.stringify(currentSchema, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 text-gray-100 animate-fadeIn pb-20">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold uppercase italic tracking-tighter text-white flex items-center gap-2">
            <Code className="w-6 h-6 text-[#00F0FF]" />
            JSON-Спецификация и Архитектура Данных
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Официальные JSON-схемы (Draft-07) для интеграции бэкенда, мобильных приложений и сторонних сервисов WakeLevel.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="px-4 py-2.5 rounded-2xl bg-[#00F0FF] hover:bg-[#00F0FF]/80 text-[#0B0E14] font-bold text-xs shadow-[0_0_15px_rgba(0,240,255,0.4)] flex items-center gap-2 transition-all"
        >
          {copied ? <Check className="w-4 h-4 text-[#BFFF00]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Схема скопирована в буфер!' : 'Копировать JSON Schema'}</span>
        </button>
      </div>

      {/* SCHEMA SELECTOR TABS */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveSchemaTab('trick')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${
            activeSchemaTab === 'trick'
              ? 'bg-[#00F0FF]/10 text-[#00F0FF] border-[#00F0FF] shadow-[0_0_10px_rgba(0,240,255,0.3)]'
              : 'bg-[#151921] text-gray-400 border-white/10 hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>1. Схема трюка (Trick JSON Schema)</span>
        </button>

        <button
          onClick={() => setActiveSchemaTab('profile')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${
            activeSchemaTab === 'profile'
              ? 'bg-[#00F0FF]/10 text-[#00F0FF] border-[#00F0FF] shadow-[0_0_10px_rgba(0,240,255,0.3)]'
              : 'bg-[#151921] text-gray-400 border-white/10 hover:text-white'
          }`}
        >
          <Code className="w-4 h-4" />
          <span>2. Схема профиля пользователя (UserProfile Schema)</span>
        </button>
      </div>

      {/* DESCRIPTION BANNER */}
      <div className="bg-[#151921] p-4 rounded-2xl border border-white/10 text-xs text-gray-300 leading-relaxed">
        {activeSchemaTab === 'trick' ? (
          <div>
            <strong className="text-[#00F0FF] font-bold uppercase tracking-wider">Схема Трюка (Trick Schema):</strong> Описывает структуру каждого из 336 вейкборд-трюков, включая мультиязычные названия (RU/EN), веса сложности (1-10), категорию, пошаговые фазы выполнения (подход, зарезка, толчок, полет, приводнение), ошибки и ссылки на обучающее видео.
          </div>
        ) : (
          <div>
            <strong className="text-[#00F0FF] font-bold uppercase tracking-wider">Схема Профиля Райдера (UserProfile Schema):</strong> Описывает структуру сохранения индивидуального прогресса, статусов выполнения каждого трюка ("not_started", "learning", "landed", "mastered"), историю каталкок в дневнике и персональные заметки.
          </div>
        )}
      </div>

      {/* CODE BLOCK CONTAINER */}
      <div className="relative rounded-3xl overflow-hidden bg-[#0B0E14] border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#151921] border-b border-white/10 text-xs font-mono text-gray-400">
          <span>{activeSchemaTab === 'trick' ? 'trick-schema.json' : 'user-profile-schema.json'}</span>
          <span className="text-[10px] text-[#00F0FF] font-mono font-bold uppercase">Draft-07</span>
        </div>

        <pre className="p-6 text-xs font-mono text-[#00F0FF]/90 overflow-x-auto max-h-[60vh] leading-relaxed">
          <code>{jsonText}</code>
        </pre>
      </div>

    </div>
  );
};
