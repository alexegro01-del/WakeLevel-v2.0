import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  Globe,
  History,
  Maximize2,
  MessageSquare,
  MessageSquarePlus,
  Minimize2,
  Plus,
  RefreshCw,
  Search,
  Send,
  Server,
  Settings,
  Sparkles,
  Trash2,
  User,
  Wifi,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { Trick } from '../types';
import {
  checkServerHealth,
  getApiBaseUrl,
  getClientGeminiApiKey,
  getCustomApiUrl,
  requestAiCoachChat,
  saveClientGeminiApiKey,
  saveCustomApiUrl,
} from '../utils/aiService';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  imageUrl?: string;
  imageCaption?: string;
}

export interface AiDialog {
  id: string;
  title: string;
  trickId?: string | null;
  trickTitle?: string | null;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
}

interface AiCoachChatModalProps {
  initialTrick?: Trick | null;
  allTricks: Trick[];
  onClose: () => void;
  onSelectTrickModal?: (trick: Trick) => void;
}

const STORAGE_KEY = 'wakelevel_ai_dialogs_v2';

const createDefaultWelcomeMessage = (trick?: Trick | null): Message => ({
  id: `welcome-${Date.now()}`,
  role: 'assistant',
  content: trick
    ? `Привет! Я твой **AI Тренер WakeLevel**. 👋\n\nРазбираем трюк **${trick.titleRu} (${trick.titleEn})**?\nЗадай мне любой вопрос по зарезке, толчку, перехвату фала, вращению или приводнению этого трюка!`
    : `Привет! Я твой персональный **AI Тренер WakeLevel** по вейкбордингу. 🏄‍♂️⚡\n\nЗадай мне вопрос по технике любого трюка (катер, лебёдка, фигуры), разбору ошибок или подводящим упражнениям!`,
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
});

export const AiCoachChatModal: React.FC<AiCoachChatModalProps> = ({
  initialTrick,
  allTricks,
  onClose,
}) => {
  const [dialogs, setDialogs] = useState<AiDialog[]>([]);
  const [activeDialogId, setActiveDialogId] = useState<string>('');
  const [showHistorySidebar, setShowHistorySidebar] = useState<boolean>(false);
  const [dialogSearchQuery, setDialogSearchQuery] = useState<string>('');

  const [selectedTrick, setSelectedTrick] = useState<Trick | null>(initialTrick || null);
  const [showTrickSelector, setShowTrickSelector] = useState(false);
  const [trickSearchQuery, setTrickSearchQuery] = useState('');

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Server connection status & configuration state
  const [showServerSettings, setShowServerSettings] = useState(false);
  const [customApiUrlInput, setCustomApiUrlInput] = useState(getCustomApiUrl);
  const [clientApiKeyInput, setClientApiKeyInput] = useState(getClientGeminiApiKey);
  const [healthStatus, setHealthStatus] = useState<{
    checking: boolean;
    status: 'connected' | 'error' | 'unknown';
    message: string;
    hasApiKey?: boolean;
  }>({
    checking: false,
    status: 'unknown',
    message: 'Проверка соединения...',
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial health check on mount
  useEffect(() => {
    runHealthCheck();
  }, []);

  const runHealthCheck = async () => {
    setHealthStatus((prev) => ({ ...prev, checking: true }));
    const result = await checkServerHealth();
    setHealthStatus({
      checking: false,
      status: result.ok ? 'connected' : 'error',
      message: result.message,
      hasApiKey: result.hasApiKey,
    });
  };

  const handleSaveServerSettings = () => {
    saveCustomApiUrl(customApiUrlInput);
    saveClientGeminiApiKey(clientApiKeyInput);
    runHealthCheck();
    setShowServerSettings(false);
  };

  // Load dialogs from localStorage on mount & initialize session
  useEffect(() => {
    let savedDialogs: AiDialog[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        savedDialogs = JSON.parse(raw);
      }
    } catch (e) {
      console.error('Error loading AI dialogs:', e);
    }

    if (initialTrick) {
      // Create a specific dialog focused on this trick
      const newDialogId = `dialog_${Date.now()}`;
      const newDialog: AiDialog = {
        id: newDialogId,
        title: `Разбор: ${initialTrick.titleRu}`,
        trickId: initialTrick.id,
        trickTitle: initialTrick.titleRu,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [createDefaultWelcomeMessage(initialTrick)],
      };
      const updated = [newDialog, ...savedDialogs];
      setDialogs(updated);
      setActiveDialogId(newDialogId);
      setSelectedTrick(initialTrick);
      saveDialogsToStorage(updated);
    } else if (savedDialogs.length > 0) {
      // Use existing dialogs
      setDialogs(savedDialogs);
      const firstDialog = savedDialogs[0];
      setActiveDialogId(firstDialog.id);
      if (firstDialog.trickId) {
        const found = allTricks.find((t) => t.id === firstDialog.trickId);
        setSelectedTrick(found || null);
      }
    } else {
      // Create a fresh default dialog
      const newDialogId = `dialog_${Date.now()}`;
      const defaultDialog: AiDialog = {
        id: newDialogId,
        title: 'Консультация по вейкбордингу',
        trickId: null,
        trickTitle: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [createDefaultWelcomeMessage(null)],
      };
      setDialogs([defaultDialog]);
      setActiveDialogId(newDialogId);
      saveDialogsToStorage([defaultDialog]);
    }
  }, []);

  const saveDialogsToStorage = (list: AiDialog[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.error('Error saving AI dialogs:', e);
    }
  };

  // Get active dialog object
  const activeDialog = dialogs.find((d) => d.id === activeDialogId) || dialogs[0];
  const messages = activeDialog ? activeDialog.messages : [];

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, activeDialogId]);

  // Create new dialog
  const handleCreateNewDialog = (trick?: Trick | null) => {
    const targetTrick = trick !== undefined ? trick : selectedTrick;
    const newDialogId = `dialog_${Date.now()}`;
    const newDialog: AiDialog = {
      id: newDialogId,
      title: targetTrick ? `Разбор: ${targetTrick.titleRu}` : 'Новый диалог',
      trickId: targetTrick ? targetTrick.id : null,
      trickTitle: targetTrick ? targetTrick.titleRu : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [createDefaultWelcomeMessage(targetTrick)],
    };

    const updated = [newDialog, ...dialogs];
    setDialogs(updated);
    setActiveDialogId(newDialogId);
    setSelectedTrick(targetTrick || null);
    setShowHistorySidebar(false);
    saveDialogsToStorage(updated);
  };

  // Switch to a dialog
  const handleSwitchDialog = (dialogId: string) => {
    setActiveDialogId(dialogId);
    const target = dialogs.find((d) => d.id === dialogId);
    if (target && target.trickId) {
      const found = allTricks.find((t) => t.id === target.trickId);
      setSelectedTrick(found || null);
    } else {
      setSelectedTrick(null);
    }
    setShowHistorySidebar(false);
  };

  // Delete a single dialog
  const handleDeleteDialog = (dialogId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = dialogs.filter((d) => d.id !== dialogId);
    
    if (updated.length === 0) {
      // If all deleted, create new empty dialog
      const newDialogId = `dialog_${Date.now()}`;
      const defaultDialog: AiDialog = {
        id: newDialogId,
        title: 'Консультация по вейкбордингу',
        trickId: null,
        trickTitle: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [createDefaultWelcomeMessage(null)],
      };
      setDialogs([defaultDialog]);
      setActiveDialogId(newDialogId);
      setSelectedTrick(null);
      saveDialogsToStorage([defaultDialog]);
    } else {
      setDialogs(updated);
      saveDialogsToStorage(updated);
      if (activeDialogId === dialogId) {
        setActiveDialogId(updated[0].id);
        if (updated[0].trickId) {
          const found = allTricks.find((t) => t.id === updated[0].trickId);
          setSelectedTrick(found || null);
        } else {
          setSelectedTrick(null);
        }
      }
    }
  };

  // Clear current active chat messages
  const handleResetCurrentChat = () => {
    if (!activeDialog) return;
    const resetMessage = createDefaultWelcomeMessage(selectedTrick);
    const updatedDialogs = dialogs.map((d) => {
      if (d.id === activeDialogId) {
        return {
          ...d,
          updatedAt: new Date().toISOString(),
          messages: [resetMessage],
        };
      }
      return d;
    });
    setDialogs(updatedDialogs);
    saveDialogsToStorage(updatedDialogs);
  };

  // Handle trick selection change
  const handleSelectTrick = (trick: Trick | null) => {
    setSelectedTrick(trick);
    setShowTrickSelector(false);

    if (!activeDialog) return;

    const switchMsg: Message = {
      id: Date.now().toString(),
      role: 'assistant',
      content: trick
        ? `Переключили фокус на трюк **${trick.titleRu} (${trick.titleEn})** (Сложность: ${trick.difficulty}/10).\nЗадай вопрос по зарезке, вылету или приземлению этого трюка!`
        : `Переключили фокус на **общие вопросы вейкбординга**.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedDialogs = dialogs.map((d) => {
      if (d.id === activeDialogId) {
        return {
          ...d,
          trickId: trick ? trick.id : null,
          trickTitle: trick ? trick.titleRu : null,
          title: d.title === 'Новый диалог' || d.title === 'Консультация по вейкбордингу'
            ? (trick ? `Разбор: ${trick.titleRu}` : d.title)
            : d.title,
          updatedAt: new Date().toISOString(),
          messages: [...d.messages, switchMsg],
        };
      }
      return d;
    });

    setDialogs(updatedDialogs);
    saveDialogsToStorage(updatedDialogs);
  };

  // Filter tricks for selector
  const filteredTricks = allTricks.filter((t) => {
    if (!trickSearchQuery) return true;
    const q = trickSearchQuery.toLowerCase();
    return t.titleRu.toLowerCase().includes(q) || t.titleEn.toLowerCase().includes(q);
  }).slice(0, 15);

  // Filter dialogs for history sidebar
  const filteredDialogs = dialogs.filter((d) => {
    if (!dialogSearchQuery.trim()) return true;
    const q = dialogSearchQuery.toLowerCase();
    return (
      d.title.toLowerCase().includes(q) ||
      (d.trickTitle && d.trickTitle.toLowerCase().includes(q)) ||
      d.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);
  const [zoomImageCaption, setZoomImageCaption] = useState<string>('');

  // Send message to backend Gemini route
  const handleSendMessage = async (textToSend?: string, forceGenerateVisual?: boolean) => {
    const text = textToSend || inputMessage.trim();
    if (!text || isLoading || !activeDialog) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const currentMessages = activeDialog.messages;
    const updatedMessages = [...currentMessages, userMsg];

    // Determine updated dialog title if needed
    let newTitle = activeDialog.title;
    if (activeDialog.title === 'Новый диалог' || activeDialog.title === 'Консультация по вейкбордингу') {
      if (selectedTrick) {
        newTitle = `Разбор: ${selectedTrick.titleRu}`;
      } else {
        newTitle = text.length > 28 ? text.slice(0, 28) + '...' : text;
      }
    }

    const nextDialogs = dialogs.map((d) => {
      if (d.id === activeDialogId) {
        return {
          ...d,
          title: newTitle,
          updatedAt: new Date().toISOString(),
          messages: updatedMessages,
        };
      }
      return d;
    });

    // Sort dialogs so most recently active is on top
    const sortedDialogs = [...nextDialogs].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    setDialogs(sortedDialogs);
    saveDialogsToStorage(sortedDialogs);
    setInputMessage('');
    setIsLoading(true);

    try {
      const payloadMessages = updatedMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await requestAiCoachChat({
        messages: payloadMessages,
        generateVisual: forceGenerateVisual,
        trickContext: selectedTrick
          ? {
              titleRu: selectedTrick.titleRu,
              titleEn: selectedTrick.titleEn,
              category: selectedTrick.category,
              subcategory: selectedTrick.subcategory,
              difficulty: selectedTrick.difficulty,
              grab: selectedTrick.grab,
              description: selectedTrick.description,
            }
          : null,
      });

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: res.reply,
        imageUrl: res.imageUrl,
        imageCaption: res.imageCaption,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setDialogs((prev) => {
        const finalUpdated = prev.map((d) => {
          if (d.id === activeDialogId) {
            return {
              ...d,
              updatedAt: new Date().toISOString(),
              messages: [...d.messages, aiMsg],
            };
          }
          return d;
        });
        saveDialogsToStorage(finalUpdated);
        return finalUpdated;
      });
    } catch (err: any) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `⚠️ **Ошибка подключения к ИИ Тренеру:**\n${err.message || 'Проверьте сетевое соединение'}.\n\n*Совет для мобильного приложения или стороннего хостинга: Откройте ⚙️ «Связь с сервером» в шапке чата и проверьте URL запущенного бэкенда или ключ API.*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setDialogs((prev) => {
        const finalUpdated = prev.map((d) => {
          if (d.id === activeDialogId) {
            return {
              ...d,
              updatedAt: new Date().toISOString(),
              messages: [...d.messages, errorMsg],
            };
          }
          return d;
        });
        saveDialogsToStorage(finalUpdated);
        return finalUpdated;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const QUICK_PROMPTS = [
    {
      label: '📸 Фото-реализация трюка (Nano Banana)',
      prompt: selectedTrick
        ? `Покажи и опиши детальную технику выполнения трюка ${selectedTrick.titleRu} с фото-реализацией ключевой фазы!`
        : 'Покажи фото-реализацию правильной стойки и зарезки на вейкборде!',
      forceVisual: true,
      highlight: true,
    },
    {
      label: '📋 Пошаговая зарезка и толчок',
      prompt: selectedTrick
        ? `Расскажи пошаговую технику зарезки, вылета и закрутки для трюка ${selectedTrick.titleRu}`
        : 'Как правильно делать зарезку на заднем и переднем канте?',
    },
    {
      label: '⚠️ Частые ошибки',
      prompt: selectedTrick
        ? `Какие главные ошибки совершают райдеры при попытке трюка ${selectedTrick.titleRu}?`
        : 'Какие самые опасные ошибки делают новички в вейкбординге?',
    },
    {
      label: '🎯 Подводящие трюки',
      prompt: selectedTrick
        ? `С каких базовых подводящих трюков нужно начать перед тем как пробовать ${selectedTrick.titleRu}?`
        : 'Какой порядок изучения первых 10 трюков ты рекомендуешь?',
    },
    {
      label: '🦺 Безопасные падения',
      prompt: 'Как правильно группироваться при падении на высокой скорости?',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 font-sans"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
        className="bg-[#151921] border border-[#00F0FF]/30 w-full max-w-4xl rounded-3xl shadow-[0_0_40px_rgba(0,240,255,0.15)] flex flex-col md:flex-row h-[90vh] max-h-[780px] overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* SAVED DIALOGS SIDEBAR (Desktop permanent or Mobile slide-over) */}
        <div
          className={`absolute md:relative inset-y-0 left-0 z-20 w-72 sm:w-80 bg-[#0B0E14] border-r border-white/10 flex flex-col transition-transform duration-300 ${
            showHistorySidebar ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          {/* Sidebar Header */}
          <div className="p-3.5 sm:p-4 border-b border-white/10 flex items-center justify-between gap-2 bg-[#0E1118]">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#00F0FF]" />
              <span className="font-extrabold text-sm text-white tracking-wide">
                Мои диалоги
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#00F0FF]/10 text-[#00F0FF] text-[10px] font-bold border border-[#00F0FF]/20">
                {dialogs.length}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => handleCreateNewDialog(null)}
                className="p-2 rounded-xl bg-[#00F0FF]/10 hover:bg-[#00F0FF]/20 text-[#00F0FF] border border-[#00F0FF]/30 transition-all flex items-center gap-1 text-xs font-bold"
                title="Новый диалог"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Новый</span>
              </button>

              <button
                onClick={() => setShowHistorySidebar(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white md:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search dialogs */}
          <div className="p-3 border-b border-white/5 bg-[#0E1118]/50">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={dialogSearchQuery}
                onChange={(e) => setDialogSearchQuery(e.target.value)}
                placeholder="Поиск по диалогам..."
                className="w-full bg-[#151921] border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[#00F0FF]"
              />
            </div>
          </div>

          {/* Dialogs List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
            {filteredDialogs.length === 0 ? (
              <div className="p-4 text-center text-xs text-gray-500 italic">
                {dialogSearchQuery ? 'Диалоги не найдены' : 'Сохраненных диалогов нет'}
              </div>
            ) : (
              filteredDialogs.map((d) => {
                const isActive = d.id === activeDialogId;
                const lastMsg = d.messages[d.messages.length - 1];
                const msgCount = d.messages.length;

                return (
                  <div
                    key={d.id}
                    onClick={() => handleSwitchDialog(d.id)}
                    className={`group relative p-3 rounded-2xl cursor-pointer transition-all border ${
                      isActive
                        ? 'bg-gradient-to-r from-[#00F0FF]/15 to-purple-600/10 border-[#00F0FF]/40 text-white shadow-[0_0_12px_rgba(0,240,255,0.15)]'
                        : 'bg-[#151921]/60 hover:bg-[#151921] border-white/5 hover:border-white/20 text-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 font-bold text-xs truncate">
                        <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#00F0FF]' : 'text-gray-500'}`} />
                        <span className="truncate">{d.title}</span>
                      </div>

                      <button
                        onClick={(e) => handleDeleteDialog(d.id, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-400 text-gray-500 transition-opacity shrink-0 rounded-lg hover:bg-white/5"
                        title="Удалить диалог"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {d.trickTitle && (
                      <div className="mb-1">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-[#00F0FF]/10 text-[#00F0FF] text-[10px] font-bold border border-[#00F0FF]/20">
                          {d.trickTitle}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[10px] text-gray-500 mt-1">
                      <span className="truncate max-w-[170px] opacity-80">
                        {lastMsg ? lastMsg.content.slice(0, 30).replace(/\*\*/g, '') + '...' : ''}
                      </span>
                      <span className="shrink-0 font-semibold">{msgCount} сообщ.</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* New dialog footer trigger */}
          <div className="p-3 border-t border-white/10 bg-[#0E1118]">
            <button
              onClick={() => handleCreateNewDialog(null)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#00F0FF]/20 via-purple-600/20 to-blue-600/20 hover:from-[#00F0FF]/30 hover:to-blue-600/30 border border-[#00F0FF]/40 text-[#00F0FF] font-extrabold text-xs flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,240,255,0.2)] transition-all cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Создать новый диалог</span>
            </button>
          </div>
        </div>

        {/* MAIN CHAT AREA */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#151921] h-full">
          
          {/* HEADER */}
          <div className="p-3.5 sm:p-4 bg-[#0B0E14] border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 overflow-hidden">
              {/* Toggle Sidebar Button for Mobile */}
              <button
                onClick={() => setShowHistorySidebar(!showHistorySidebar)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#00F0FF] border border-[#00F0FF]/30 flex items-center gap-1.5 text-xs font-bold shrink-0 md:hidden"
                title="Мои диалоги"
              >
                <History className="w-4 h-4" />
                <span className="text-[11px] font-black">{dialogs.length}</span>
              </button>

              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-[#00F0FF] to-blue-600 flex items-center justify-center text-[#0B0E14] shadow-[0_0_15px_rgba(0,240,255,0.4)] shrink-0">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>

              <div className="overflow-hidden">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-bold text-white tracking-wide truncate">
                    {activeDialog ? activeDialog.title : 'AI Тренер WakeLevel'}
                  </h2>
                  <span className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#00F0FF]/20 via-purple-500/20 to-blue-600/20 text-[#00F0FF] text-[10px] font-black border border-[#00F0FF]/40 shadow-[0_0_8px_rgba(0,240,255,0.3)] shrink-0">
                    <Sparkles className="w-2.5 h-2.5 text-[#00F0FF]" />
                    <span>AI</span>
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 truncate">
                  Персональный разбор техники, фаз и сохраненные диалоги
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Server Connection Status & Settings Button */}
              <button
                onClick={() => setShowServerSettings(true)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                  healthStatus.status === 'connected'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                    : healthStatus.status === 'error'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                }`}
                title="Настройки подключения к серверу нейросети"
              >
                {healthStatus.checking ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : healthStatus.status === 'connected' ? (
                  <Wifi className="w-3.5 h-3.5" />
                ) : (
                  <WifiOff className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">
                  {healthStatus.status === 'connected' ? 'Сервер OK' : 'Сеть'}
                </span>
                <Settings className="w-3 h-3 opacity-60" />
              </button>

              <button
                onClick={() => handleCreateNewDialog(null)}
                className="hidden sm:flex px-2.5 py-1.5 rounded-xl bg-[#00F0FF]/10 hover:bg-[#00F0FF]/20 border border-[#00F0FF]/30 text-[#00F0FF] text-xs font-extrabold items-center gap-1.5 transition-all shadow-[0_0_10px_rgba(0,240,255,0.15)]"
                title="Новый диалог"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Новый диалог</span>
              </button>

              <button
                onClick={handleResetCurrentChat}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
                title="Очистить сообщения в этом диалоге"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* TRICK CONTEXT BAR & SELECTOR */}
          <div className="bg-[#0E1118] px-3.5 py-2 border-b border-white/5 flex items-center justify-between gap-2 shrink-0 relative">
            <div className="flex items-center gap-2 text-xs overflow-hidden">
              <Sparkles className="w-4 h-4 text-[#00F0FF] shrink-0" />
              <span className="text-gray-400 shrink-0 font-medium">Фокус трюка:</span>
              {selectedTrick ? (
                <span className="font-bold text-[#00F0FF] truncate bg-[#00F0FF]/10 px-2.5 py-0.5 rounded-lg border border-[#00F0FF]/20 text-[11px]">
                  {selectedTrick.titleRu} ({selectedTrick.titleEn})
                </span>
              ) : (
                <span className="text-gray-400 italic text-[11px]">Общие вопросы вейкбординга</span>
              )}
            </div>

            <button
              onClick={() => setShowTrickSelector(!showTrickSelector)}
              className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-gray-300 font-bold flex items-center gap-1.5 transition-all shrink-0"
            >
              <span>{selectedTrick ? 'Изменить' : 'Выбрать трюк'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#00F0FF]" />
            </button>

            {/* DROPDOWN SELECTOR */}
            {showTrickSelector && (
              <div className="absolute top-full left-0 right-0 z-30 bg-[#151921] border border-white/10 p-3 shadow-2xl rounded-b-2xl space-y-2 animate-fadeIn max-h-60 overflow-y-auto">
                <input
                  type="text"
                  value={trickSearchQuery}
                  onChange={(e) => setTrickSearchQuery(e.target.value)}
                  placeholder="Поиск трюка для разбора..."
                  className="w-full bg-[#0B0E14] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
                />

                <div className="space-y-1 pt-1">
                  <button
                    onClick={() => handleSelectTrick(null)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-all ${
                      !selectedTrick ? 'bg-[#00F0FF] text-[#0B0E14] font-bold' : 'text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    🌐 Без привязки к конкретному трюку (Общие вопросы)
                  </button>

                  {filteredTricks.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => handleSelectTrick(t)}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs flex items-center justify-between transition-all ${
                        selectedTrick?.id === t.id
                          ? 'bg-[#00F0FF] text-[#0B0E14] font-bold'
                          : 'text-gray-300 hover:bg-white/5'
                      }`}
                    >
                      <span>{t.titleRu} ({t.titleEn})</span>
                      <span className="text-[10px] opacity-75">Сл.: {t.difficulty}/10</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* CHAT MESSAGES BODY */}
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4 scrollbar-thin">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                {/* AVATAR */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    msg.role === 'user'
                      ? 'bg-[#00F0FF] text-[#0B0E14] shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                      : 'bg-[#1E2532] text-[#00F0FF] border border-white/10'
                  }`}
                >
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                </div>

                {/* BUBBLE */}
                <div
                  className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#00F0FF] text-[#0B0E14] font-medium rounded-tr-none shadow-md'
                      : msg.content.includes('⚠️ **Ошибка')
                      ? 'bg-red-950/30 text-gray-200 border border-red-500/30 rounded-tl-none space-y-2'
                      : 'bg-[#0B0E14] text-gray-200 border border-white/10 rounded-tl-none space-y-2'
                  }`}
                >
                  <div className="whitespace-pre-line font-sans">
                    {msg.content.split('**').map((part, i) => (
                      i % 2 === 1 ? (
                        <strong key={i} className={msg.role === 'user' ? 'font-black' : msg.content.includes('⚠️ **Ошибка') ? 'text-red-400 font-bold' : 'text-[#00F0FF] font-bold'}>
                          {part}
                        </strong>
                      ) : (
                        part
                      )
                    ))}
                  </div>

                  {/* AI Generated Photo-Realization (Nano Banana) */}
                  {msg.imageUrl && (
                    <div className="mt-3 rounded-2xl overflow-hidden border border-[#00F0FF]/30 bg-[#121620] relative group/img shadow-xl">
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/40">
                        <img
                          src={msg.imageUrl}
                          alt={msg.imageCaption || 'Фото-реализация трюка (Nano Banana)'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover select-none transition-transform duration-300 group-hover/img:scale-105 cursor-pointer"
                          onClick={() => {
                            setZoomImageUrl(msg.imageUrl || null);
                            setZoomImageCaption(msg.imageCaption || 'Фото-реализация трюка');
                          }}
                        />
                        {/* Nano Banana badge */}
                        <div className="absolute top-2 left-2 flex items-center gap-1">
                          <span className="px-2 py-0.5 rounded-lg bg-black/80 text-amber-300 font-mono text-[9px] font-bold border border-amber-400/40 backdrop-blur-md">
                            ★ Nano Banana AI
                          </span>
                        </div>

                        {/* Top action buttons */}
                        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-90 group-hover/img:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setZoomImageUrl(msg.imageUrl || null);
                              setZoomImageCaption(msg.imageCaption || 'Фото-реализация трюка');
                            }}
                            className="p-1.5 rounded-lg bg-black/70 hover:bg-black text-white backdrop-blur-sm border border-white/10"
                            title="Увеличить фото"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {msg.imageCaption && (
                        <div className="p-2 bg-[#0B0E14] border-t border-white/5 flex items-center justify-between gap-2 text-[10px] text-gray-300">
                          <span className="font-semibold text-cyan-300 truncate">
                            {msg.imageCaption}
                          </span>
                          <button
                            onClick={() => {
                              const link = document.createElement('a');
                              link.href = msg.imageUrl!;
                              link.download = 'wakelevel_coach_photo.png';
                              link.click();
                            }}
                            className="text-[10px] text-[#00F0FF] hover:underline flex items-center gap-0.5 shrink-0"
                          >
                            <Download className="w-3 h-3" />
                            <span>Скачать</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Inline quick trigger for generating photo if message is from assistant and has no image yet */}
                  {msg.role === 'assistant' && !msg.imageUrl && !msg.content.includes('⚠️ **Ошибка') && selectedTrick && (
                    <div className="pt-2">
                      <button
                        onClick={() =>
                          handleSendMessage(
                            `Сгенерируй детальное реалистичное фото исполнения трюка ${selectedTrick.titleRu} (${selectedTrick.titleEn}) в нейросети Nano Banana!`,
                            true
                          )
                        }
                        disabled={isLoading}
                        className="px-2.5 py-1 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold flex items-center gap-1 transition-all"
                      >
                        <Camera className="w-3 h-3 text-amber-400" />
                        <span>📸 Сгенерировать фото в Nano Banana</span>
                      </button>
                    </div>
                  )}

                  {/* Retry button if this is an error bubble */}
                  {msg.content.includes('⚠️ **Ошибка') && (
                    <div className="pt-2 flex items-center gap-2">
                      <button
                        onClick={() => {
                          const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
                          if (lastUserMsg) {
                            handleSendMessage(lastUserMsg.content);
                          } else {
                            handleSendMessage('Привет! Помоги с техникой трюков');
                          }
                        }}
                        disabled={isLoading}
                        className="px-3 py-1.5 rounded-xl bg-[#00F0FF] hover:bg-cyan-400 text-[#0B0E14] font-bold text-xs flex items-center gap-1.5 transition-all shadow"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                        <span>Повторить запрос</span>
                      </button>
                    </div>
                  )}

                  <div
                    className={`text-[10px] text-right mt-1 ${
                      msg.role === 'user' ? 'text-[#0B0E14]/60 font-semibold' : 'text-gray-500'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {/* LOADING STATE */}
            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#1E2532] text-[#00F0FF] border border-white/10 flex items-center justify-center shrink-0 animate-pulse">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="bg-[#0B0E14] border border-white/10 rounded-2xl rounded-tl-none p-3.5 text-xs text-gray-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-ping" />
                  <span>AI Тренер анализирует технику трюка и форматирует ответ...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* QUICK PROMPTS ROW */}
          <div className="px-3 py-2 bg-[#0E1118] border-t border-white/5 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
            {QUICK_PROMPTS.map((qp, idx) => (
              <button
                key={idx}
                disabled={isLoading}
                onClick={() => handleSendMessage(qp.prompt, (qp as any).forceVisual)}
                className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold whitespace-nowrap transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  (qp as any).highlight
                    ? 'bg-gradient-to-r from-amber-400/20 via-orange-500/20 to-amber-400/20 border-amber-400/40 text-amber-300 hover:from-amber-400/30 hover:to-orange-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                    : 'bg-white/5 hover:bg-[#00F0FF]/10 hover:border-[#00F0FF]/30 border-white/10 text-gray-300 hover:text-[#00F0FF]'
                }`}
              >
                {qp.label}
              </button>
            ))}
          </div>

          {/* CHAT INPUT AREA */}
          <div className="p-3 sm:p-4 bg-[#0B0E14] border-t border-white/10 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={
                  selectedTrick
                    ? `Спросить AI про трюк "${selectedTrick.titleRu}"...`
                    : 'Задать вопрос AI Тренеру по вейкбордингу...'
                }
                disabled={isLoading}
                className="flex-1 bg-[#151921] border border-white/10 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none focus:border-[#00F0FF] placeholder:text-gray-500 transition-all"
              />

              <button
                type="submit"
                disabled={!inputMessage.trim() || isLoading}
                className="px-4 py-3 rounded-2xl bg-[#00F0FF] text-[#0B0E14] font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,240,255,0.4)] disabled:opacity-50 disabled:shadow-none hover:scale-105 transition-all shrink-0"
              >
                <span>Отправить</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

        {/* IMAGE FULLSCREEN ZOOM LIGHTBOX */}
        {zoomImageUrl && (
          <div
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-4 sm:p-8 animate-fadeIn"
            onClick={() => setZoomImageUrl(null)}
          >
            <div
              className="max-w-5xl w-full max-h-[85vh] flex flex-col items-center justify-center relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-between gap-4 text-white mb-3">
                <span className="text-sm font-bold text-[#00F0FF] truncate">
                  {zoomImageCaption || 'Фото-реализация техники трюка'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = zoomImageUrl;
                      link.download = 'wakelevel_ai_coach_trick.png';
                      link.click();
                    }}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center gap-1.5 text-xs font-bold transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Скачать</span>
                  </button>
                  <button
                    onClick={() => setZoomImageUrl(null)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="relative rounded-3xl overflow-hidden border border-white/20 bg-[#0B0E14] shadow-2xl">
                <img
                  src={zoomImageUrl}
                  alt={zoomImageCaption}
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] w-auto max-w-full object-contain select-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* CONNECTION & SERVER SETTINGS MODAL */}
        {showServerSettings && (
          <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-[#0E1118] border border-[#00F0FF]/40 rounded-3xl w-full max-w-lg p-5 sm:p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-[#00F0FF]/10 text-[#00F0FF]">
                    <Server className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-white">
                      Связь с сервером ИИ Тренера
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      Настройка сетевых запросов для сайта, мобильного APK и хостингов
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowServerSettings(false)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Status banner */}
              <div
                className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                  healthStatus.status === 'connected'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : healthStatus.status === 'error'
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                    : 'bg-white/5 border-white/10 text-gray-300'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  {healthStatus.status === 'connected' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : healthStatus.status === 'error' ? (
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  ) : (
                    <Globe className="w-4 h-4 text-gray-400 shrink-0" />
                  )}
                  <span>{healthStatus.message}</span>
                </div>
                <button
                  onClick={runHealthCheck}
                  disabled={healthStatus.checking}
                  className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white flex items-center gap-1 shrink-0"
                >
                  <RefreshCw className={`w-3 h-3 ${healthStatus.checking ? 'animate-spin' : ''}`} />
                  <span>Проверить</span>
                </button>
              </div>

              {/* Current Active Target info */}
              <div className="bg-[#151921] p-3 rounded-2xl border border-white/5 space-y-1 text-xs">
                <span className="text-gray-400 font-medium">Текущий маршрут API:</span>
                <div className="font-mono text-[#00F0FF] text-[11px] break-all">
                  {getApiBaseUrl() ? `${getApiBaseUrl()}/api/chat` : `${window?.location?.origin || ''}/api/chat (Авто)`}
                </div>
              </div>

              {/* Input for Custom Backend API Base URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#00F0FF]" />
                  <span>URL Бэкенд-сервера (для мобильного приложения / внешнего деплоя)</span>
                </label>
                <input
                  type="text"
                  value={customApiUrlInput}
                  onChange={(e) => setCustomApiUrlInput(e.target.value)}
                  placeholder="Например: https://wakelevel-api.onrender.com"
                  className="w-full bg-[#151921] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-gray-600 focus:outline-none focus:border-[#00F0FF]"
                />
                <p className="text-[10px] text-gray-400 leading-tight">
                  💡 При экспорте в Capacitor / Android Studio укажите полный URL вашего сервера бэкенда с HTTPS. Оставьте пустым для автоопределения.
                </p>
              </div>

              {/* Input for Direct Gemini API Key Fallback */}
              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  <span>Прямой Gemini API Key (Резервный вариант для чисто статического запуска)</span>
                </label>
                <input
                  type="password"
                  value={clientApiKeyInput}
                  onChange={(e) => setClientApiKeyInput(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full bg-[#151921] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-400"
                />
                <p className="text-[10px] text-gray-400 leading-tight">
                  Позволяет ИИ тренеру отвечать напрямую из браузера/смартфона даже без бэкенда.
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setCustomApiUrlInput('');
                    setClientApiKeyInput('');
                    saveCustomApiUrl('');
                    saveClientGeminiApiKey('');
                    runHealthCheck();
                  }}
                  className="text-xs text-gray-400 hover:text-rose-400 underline"
                >
                  Сбросить
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowServerSettings(false)}
                    className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-gray-300"
                  >
                    Отмена
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveServerSettings}
                    className="px-4 py-2 rounded-xl bg-[#00F0FF] hover:bg-[#00F0FF]/90 text-[#0B0E14] text-xs font-black shadow-[0_0_12px_rgba(0,240,255,0.3)] cursor-pointer"
                  >
                    Сохранить
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
