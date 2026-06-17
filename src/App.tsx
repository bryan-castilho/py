import React, { useState, useEffect, useRef } from "react";
import {
  Brain,
  Terminal,
  Code2,
  Cpu,
  Layers,
  Sparkles,
  Gamepad2,
  Globe,
  Smartphone,
  Send,
  Copy,
  Check,
  Trash2,
  Settings2,
  BookOpen,
  ChevronRight,
  Info,
  Lightbulb,
  FileCode,
  AlertTriangle,
  Menu,
  X,
  HelpCircle,
  Play
} from "lucide-react";
import Markdown from "react-markdown";
import {
  ExampleTemplate,
  CheatSheet,
  TEMPLATE_PROMPTS,
  EXPERIENCE_LEVELS,
  FOCUS_AREAS,
  PRESET_LANGUAGES,
  PRESET_BLUEPRINTS,
  CHEAT_SHEETS
} from "./data";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

interface SavedReview {
  id: string;
  code: string;
  language: string;
  context: string;
  analysis: string;
  timestamp: string;
}

export default function App() {
  // Developer Profile settings (persisted in local storage)
  const [experienceLevel, setExperienceLevel] = useState<string>(() => {
    return localStorage.getItem("dev_exp_level") || "Intermediate";
  });
  const [focusArea, setFocusArea] = useState<string>(() => {
    return localStorage.getItem("dev_focus_area") || "General Dev";
  });
  const [activeCategory, setActiveCategory] = useState<string>("general");

  // App Tabs: "chat" | "review" | "blueprint"
  const [activeTab, setActiveTab] = useState<"chat" | "review" | "blueprint">("chat");

  // Chat states
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("devnexus_chat_history");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [
      {
        id: "welcome",
        role: "model",
        text: "Bem-vindo ao **DevNexus**! Sou seu mentor técnico sênior de engenharia de software, desenvolvimento web e de jogos.\n\nEscolha um dos prompts recomendados acima ou envie sua dúvida sobre implementação, padrões de projeto, frameworks ou física de movimentação. Como posso elevar a qualidade do seu código hoje?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });
  const [chatLoading, setChatLoading] = useState(false);

  // Code review states
  const [reviewCode, setReviewCode] = useState(`// Cole seu código aqui para revisão sênior do DevNexus
function calculateScore(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    if (item.active == true) {
      total = total + (item.price * item.qty);
    }
  }
  return total;
}`);
  const [reviewLang, setReviewLang] = useState("typescript");
  const [reviewContext, setReviewContext] = useState("Otimizar legibilidade, trocar declarações obsoletas e validar segurança básica.");
  const [analysisResult, setAnalysisResult] = useState<string>("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [savedReviews, setSavedReviews] = useState<SavedReview[]>(() => {
    const saved = localStorage.getItem("devnexus_saved_reviews");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [];
  });

  // Blueprint states
  const [blueprintType, setBlueprintType] = useState("nextjs_app_router");
  const [customRequirements, setCustomRequirements] = useState("");
  const [blueprintResult, setBlueprintResult] = useState<string>("");
  const [blueprintLoading, setBlueprintLoading] = useState(false);

  // General States
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeCheatSheet, setActiveCheatSheet] = useState<CheatSheet | null>(null);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync profile options to local storage
  useEffect(() => {
    localStorage.setItem("dev_exp_level", experienceLevel);
  }, [experienceLevel]);

  useEffect(() => {
    localStorage.setItem("dev_focus_area", focusArea);
  }, [focusArea]);

  // Sync chat history
  useEffect(() => {
    localStorage.setItem("devnexus_chat_history", JSON.stringify(chatMessages));
  }, [chatMessages]);

  // Sync saved reviews
  useEffect(() => {
    localStorage.setItem("devnexus_saved_reviews", JSON.stringify(savedReviews));
  }, [savedReviews]);

  // Auto scroll in chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  // Copy to clipboard helper
  const handleCopyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Triggers chat sending
  const handleSendChatMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || chatInput;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!customPrompt) setChatInput("");
    setChatLoading(true);
    setErrorBanner(null);

    try {
      const response = await fetch("/api/nexus/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          // Extract last 10 messages for context window stability
          history: chatMessages.slice(-10).map(m => ({ role: m.role, text: m.text })),
          developerProfile: {
            experienceLevel,
            focusArea,
            activeCategory
          }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Ocorreu um erro no servidor DevNexus.");
      }

      setChatMessages(prev => [...prev, {
        id: `ai-${Date.now()}`,
        role: "model",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || "Erro de conexão ao servidor DevNexus AI.");
    } finally {
      setChatLoading(false);
    }
  };

  // Triggers Code Analysis
  const handleAnalyzeCode = async () => {
    if (!reviewCode.trim()) return;

    setReviewLoading(true);
    setErrorBanner(null);
    setAnalysisResult("");

    try {
      const response = await fetch("/api/nexus/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: reviewCode,
          language: reviewLang,
          context: reviewContext
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao analisar seu código.");
      }

      setAnalysisResult(data.analysis);
      
      // Save to saved list
      const newSaved: SavedReview = {
        id: `review-${Date.now()}`,
        code: reviewCode,
        language: reviewLang,
        context: reviewContext,
        analysis: data.analysis,
        timestamp: new Date().toLocaleDateString()
      };
      setSavedReviews(prev => [newSaved, ...prev.slice(0, 9)]); // limit to 10 stored reviews
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || "Ocorreu uma falha na análise do código.");
    } finally {
      setReviewLoading(false);
    }
  };

  // Triggers Blueprint Scaffold Generation
  const handleGenerateBlueprint = async (presetId?: string) => {
    const selectedPresetId = presetId || blueprintType;
    const blueprintLabel = PRESET_BLUEPRINTS.find(p => p.id === selectedPresetId)?.title || selectedPresetId;

    setBlueprintLoading(true);
    setErrorBanner(null);
    setBlueprintResult("");

    try {
      const response = await fetch("/api/nexus/blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectType: blueprintLabel,
          requirements: customRequirements || "Estrutura recomendada sênior, focando em escalabilidade e organização moderna.",
          sizeSelection: experienceLevel === "Advanced" ? "Enterprise Production Scale" : "Standard Scaffold"
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao gerar planta estrutural.");
      }

      setBlueprintResult(data.blueprint);
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || "Falha ao gerar o blueprint estrutural de pastas.");
    } finally {
      setBlueprintLoading(false);
    }
  };

  // Clear chat logs
  const handleClearHistory = () => {
    if (window.confirm("Você gostaria de deletar seu histórico atual de conversação com o DevNexus?")) {
      setChatMessages([
        {
          id: "welcome",
          role: "model",
          text: "Histórico limpo! Pronto para uma nova sessão técnica. Qual dúvida ou código vamos analisar agora?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  // Load a template into prompt instantly
  const handlePickTemplate = (template: ExampleTemplate) => {
    // Also switch category to focus
    if (template.category === "gamedev") {
      setFocusArea("Game Dev");
      setActiveCategory("gamedev");
    } else if (template.category === "webdev") {
      setFocusArea("Web Dev");
      setActiveCategory("webdev");
    } else if (template.category === "mobile") {
      setFocusArea("Mobile Dev");
      setActiveCategory("mobile");
    }
    handleSendChatMessage(template.prompt);
  };

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-slate-300 flex flex-col font-sans selection:bg-blue-500/30 selection:text-white" id="app-root">
      
      {/* Dynamic Alert Banner */}
      {errorBanner && (
        <div className="bg-red-950/90 border-b border-red-500/30 text-red-200 px-4 py-3 flex items-center justify-between gap-2 text-sm z-50 sticky top-0 backdrop-blur-md" id="error-banner">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
            <p>
              <strong>Atenção:</strong> {errorBanner}
            </p>
          </div>
          <button onClick={() => setErrorBanner(null)} className="text-red-400 hover:text-red-100 font-medium">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Responsive Layout */}
      <div className="max-w-[1600px] w-full mx-auto flex flex-col min-h-screen">
        
        {/* Top Developer Control Header (Styled according to Sophisticated Dark) */}
        <header className="border-b border-white/10 bg-[#0E1015] px-6 py-4 flex flex-col xl:flex-row items-center justify-between gap-4 sticky top-0 z-30" id="app-header">
          <div className="flex items-center gap-4">
            {/* The Logo Box from Sophisticated Dark design */}
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-black text-white text-lg shrink-0 shadow-lg shadow-blue-950/50">
              N
            </div>
            <div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">System Status</span>
                <span className="text-sm text-blue-400 font-mono font-bold leading-none mt-0.5">DEVNEXUS_CORE // ONLINE</span>
              </div>
            </div>
          </div>

          {/* Quick workspace profiler controls */}
          <div className="flex items-center flex-wrap gap-2 bg-[#15181E] p-1.5 rounded-xl border border-white/5">
            {/* Focus area */}
            <div className="flex gap-1">
              {FOCUS_AREAS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFocusArea(f.value)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    focusArea === f.value
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  }`}
                  id={`focus-${f.value.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="h-5 w-[1px] bg-white/10 hidden lg:block" />

            {/* Experience level */}
            <div className="flex gap-1">
              {EXPERIENCE_LEVELS.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setExperienceLevel(level.value)}
                  title={level.description}
                  className={`px-3 py-1.5 text-xs font-mono font-bold rounded-lg transition-all ${
                    experienceLevel === level.value
                      ? "bg-slate-800 text-blue-400 border border-white/10"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                  id={`lvl-${level.value.toLowerCase()}`}
                >
                  {level.label.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="h-5 w-[1px] bg-white/10 hidden sm:block" />

            {/* Custom info triggers */}
            <button
              onClick={() => setShowProfileDrawer(!showProfileDrawer)}
              className="p-1 px-2.5 text-slate-400 hover:text-blue-400 transition-colors text-xs flex items-center gap-1.5 rounded-lg hover:bg-white/5"
              id="btn-info-profiler"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Instanciar Perfil</span>
            </button>
          </div>
        </header>

        {/* Dynamic Dev profile info panel */}
        {showProfileDrawer && (
          <div className="bg-[#0D0E12] border-b border-white/10 p-5 grid grid-cols-1 md:grid-cols-3 gap-6 transition-all" id="profile-drawer">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-1.5 mb-2">
                <Cpu className="h-4 w-4 text-blue-400" /> Didática Customizada do DevNexus
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                As respostas da inteligência artificial são reconstruídas com base nas suas necessidades de aprendizagem:
              </p>
              <div className="mt-2.5 space-y-1.5">
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <div key={lvl.value} className={`text-xs p-2 rounded border ${lvl.value === experienceLevel ? "border-blue-500/30 bg-blue-500/5 text-blue-300" : "border-white/5 text-slate-500"}`}>
                    <strong className="block">{lvl.label}</strong>
                    {lvl.description}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-1.5 mb-2">
                <Layers className="h-4 w-4 text-blue-400" /> Áreas de Engenharia
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Nossos modelos dominam as documentações oficiais do seu ecossistema. Selecione o nicho principal no menu superior para calibrar os contextos técnicos de resposta imediatos.
              </p>
              <ul className="mt-3 text-xs text-slate-300 space-y-1.5">
                <li className="flex items-center gap-2">🟢 <strong>Game Dev Indie:</strong> Unity, Unreal Engine 5, Godot 4.</li>
                <li className="flex items-center gap-2">🔵 <strong>Web & Backends:</strong> React, NextJS App Router, Express, DB design.</li>
                <li className="flex items-center gap-2">🟣 <strong>Sistemas de Arquitetura:</strong> SOLID, Clean Architecture, Design Patterns.</li>
              </ul>
            </div>

            <div className="bg-[#15181E] p-4 rounded-xl border border-white/10 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-semibold text-blue-400 tracking-wider uppercase">Status do Mentor Remoto</h4>
                <div className="flex items-center gap-2 mt-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <p className="text-xs text-emerald-400 font-mono">DevNexus core model: ONLINE</p>
                </div>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Trabalhando sob a arquitetura do Gemini 3.5 com tempo de latência reduzido. Chave API emulado perfeitamente.
                </p>
              </div>
              <button
                onClick={() => setShowProfileDrawer(false)}
                className="mt-3 w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-1.5 px-3 rounded-lg text-xs transition-all cursor-pointer"
              >
                Confirmar Configuração de Perfil
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Tabs & Sub Headers */}
        <div className="flex flex-col xl:flex-row flex-1">
          
          {/* Work Desk (Primary Sidebar Container) */}
          <main className="flex-1 flex flex-col min-h-0 bg-[#0A0B0E]" id="dashboard-desk">
            
            {/* Switch Tabs menu */}
            <div className="bg-[#0E1015] border-b border-white/5 px-6 py-2 flex items-center justify-between gap-4">
              <div className="flex gap-2 text-sm">
                
                <button
                  onClick={() => setActiveTab("chat")}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
                    activeTab === "chat"
                      ? "bg-blue-600/10 text-white border border-blue-500/20 shadow-md"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                  id="tab-selector-chat"
                >
                  <Brain className="h-4 w-4" />
                  <span>Mentoria Interactiva</span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab("review");
                    setErrorBanner(null);
                  }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
                    activeTab === "review"
                      ? "bg-blue-600/10 text-white border border-blue-500/20 shadow-md"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                  id="tab-selector-review"
                >
                  <Terminal className="h-4 w-4" />
                  <span>Analisador Sênior (Debug & Refatoração)</span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab("blueprint");
                    setErrorBanner(null);
                  }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
                    activeTab === "blueprint"
                      ? "bg-blue-600/10 text-white border border-blue-500/20 shadow-md"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                  id="tab-selector-blueprint"
                >
                  <Layers className="h-4 w-4" />
                  <span>Arquiteto de Blueprints</span>
                </button>

              </div>

              {activeTab === "chat" && (
                <button
                  onClick={handleClearHistory}
                  className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition-all text-xs flex items-center gap-1"
                  title="Apagar todo histórico da conversa com o mentor"
                  id="btn-clear-chat"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Limpar Conversa</span>
                </button>
              )}
            </div>

            {/* Content view routing */}
            <div className="flex-1 p-6 flex flex-col overflow-y-auto" id="main-view-box">
              
              {/* TAB 1: MENTOR REALTIME CHAT */}
              {activeTab === "chat" && (
                <div className="flex-1 flex flex-col gap-5 max-w-5xl mx-auto w-full">
                  
                  {/* Recommended Starter Quick Templates */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 font-mono">Dúvidas Frequentes Recomendadas ({focusArea})</h4>
                      <span className="text-[10px] text-slate-500">Clique para enviar instantaneamente</span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {TEMPLATE_PROMPTS.filter(p => {
                        if (focusArea === "Game Dev") return p.category === "gamedev";
                        if (focusArea === "Web Dev") return p.category === "webdev";
                        if (focusArea === "Mobile Dev") return p.category === "mobile";
                        return true;
                      }).slice(0, 4).map((template) => (
                        <button
                          key={template.id}
                          onClick={() => handlePickTemplate(template)}
                          className="bg-[#0E1015] hover:bg-[#15181E] border border-white/5 hover:border-blue-500/35 p-3 rounded-xl text-left transition-all flex flex-col justify-between group h-28"
                          id={`tpl-${template.id}`}
                        >
                          <div>
                            <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                              <span className="text-blue-400 font-bold uppercase tracking-wider">
                                {template.category === "gamedev" ? "🕹️ GAME" : template.category === "webdev" ? "🌐 WEB" : "📱 MOBILE"}
                              </span>
                            </div>
                            <h5 className="text-xs font-semibold text-slate-200 group-hover:text-white line-clamp-2 leading-relaxed">{template.title}</h5>
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{template.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Chat Bubbles Logging */}
                  <div className="flex-1 bg-[#0D0E12] border border-white/5 rounded-2xl min-h-[400px] p-4 flex flex-col gap-4 overflow-y-auto max-h-[550px]" id="chat-scroller">
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-3 max-w-[85%] ${
                          msg.role === "user" ? "self-end flex-row-reverse" : "self-start"
                        }`}
                      >
                        {/* Avatar */}
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border text-xs font-mono font-bold ${
                          msg.role === "user"
                            ? "bg-slate-800 border-white/10 text-white"
                            : "bg-blue-950 border-blue-500/30 text-blue-400"
                        }`}>
                          {msg.role === "user" ? "DEV" : "NX"}
                        </div>

                        {/* Content text */}
                        <div className={`rounded-xl p-4 text-sm leading-relaxed ${
                          msg.role === "user"
                            ? "bg-blue-600/10 text-slate-200 border border-blue-500/20"
                            : "bg-[#0E1015] text-slate-300 border border-white/5"
                        }`}>
                          <div className="prose prose-invert prose-xs max-w-none text-[13px] text-slate-300">
                            <Markdown
                              components={{
                                code({ node, className, children, ...props }) {
                                  const match = /language-(\w+)/.exec(className || '');
                                  const codeContent = String(children).replace(/\n$/, '');
                                  return match ? (
                                    <div className="my-3 rounded-lg overflow-hidden border border-slate-800 text-xs">
                                      <div className="bg-[#0b0f19] px-4 py-1.5 flex items-center justify-between border-b border-slate-800 text-[10px] uppercase tracking-wider font-mono text-slate-400">
                                        <span>{match[1]}</span>
                                        <button
                                          onClick={() => handleCopyToClipboard(codeContent, codeContent.slice(0, 5))}
                                          className="text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                                        >
                                          {copiedId === codeContent.slice(0, 5) ? (
                                            <>
                                              <Check className="h-3 w-3 text-emerald-400" />
                                              <span className="text-emerald-400">Copiado</span>
                                            </>
                                          ) : (
                                            <>
                                              <Copy className="h-3 w-3" />
                                              <span>Copiar</span>
                                            </>
                                          )}
                                        </button>
                                      </div>
                                      <pre className="p-4 bg-[#010101] overflow-x-auto text-emerald-300 font-mono text-[12px] leading-relaxed border border-white/5">
                                        <code>{children}</code>
                                      </pre>
                                    </div>
                                  ) : (
                                    <code className="bg-slate-800 px-1.5 py-0.5 rounded text-blue-400 font-mono text-xs" {...props}>
                                      {children}
                                    </code>
                                  );
                                }
                              }}
                            >
                              {msg.text}
                            </Markdown>
                          </div>
                          
                          <div className="flex items-center justify-end gap-2 mt-2 text-[10px] text-slate-500 font-mono">
                            <span>{msg.timestamp}</span>
                            {msg.role === "model" && (
                              <button
                                onClick={() => handleCopyToClipboard(msg.text, msg.id)}
                                className="hover:text-slate-300"
                                title="Copiar resposta inteira"
                                id={`btn-copy-msg-${msg.id}`}
                              >
                                {copiedId === msg.id ? "Copiado!" : "Copiar Texto"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Chat loading state */}
                    {chatLoading && (
                      <div className="flex gap-3 max-w-[85%] self-start" id="chat-loading-bubble">
                        <div className="h-8 w-8 rounded-lg bg-blue-950 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                          <Brain className="h-4 w-4 animate-bounce" />
                        </div>
                        <div className="bg-[#0E1015] text-slate-400 rounded-xl p-4 text-xs border border-white/5 flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-blue-500 animate-ping"></span>
                          <span>DevNexus está analisando... compilando resposta didática nível <strong className="text-slate-200">{experienceLevel}</strong>...</span>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input Area */}
                  <div className="flex flex-col gap-2">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendChatMessage();
                      }}
                      className="flex gap-3 bg-[#0E1015] border border-white/5 p-2 rounded-2xl"
                    >
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder={`Pergunte ao DevNexus sobre ${focusArea} (${experienceLevel === 'Beginner' ? 'didática com analogias' : experienceLevel === 'Advanced' ? 'foco em performance' : 'soluções sênior'})...`}
                        className="flex-1 bg-[#15181E] border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500 transition-all text-ellipsis"
                        disabled={chatLoading}
                        id="chat-text-input"
                      />
                      <button
                        type="submit"
                        disabled={chatLoading || !chatInput.trim()}
                        className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold px-5 py-3 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center gap-2 shrink-0 cursor-pointer"
                        id="btn-send-chat"
                      >
                        <Send className="h-4 w-4" />
                        <span className="hidden sm:inline">Perguntar</span>
                      </button>
                    </form>
                    <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
                      <span>Pressione Enter para enviar para o assistente.</span>
                      <span className="hidden sm:inline">Chave de API: <strong className="text-emerald-500">Ativa e Segura no Servidor (process.env)</strong></span>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: CODE REVIEWER AND OPTIMIZER */}
              {activeTab === "review" && (
                <div className="flex-1 max-w-6xl mx-auto w-full flex flex-col gap-6">
                  
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#0E1015] p-4 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-650/10 text-blue-400 rounded-lg">
                        <Terminal className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">Analisador de Código Sênior</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Diagnósticos profundos orientados a performance, segurança de pacotes e UX.</p>
                      </div>
                    </div>

                    {/* Language and prompt meta controllers */}
                    <div className="flex items-center gap-2 self-stretch md:self-auto flex-wrap">
                      <select
                        value={reviewLang}
                        onChange={(e) => setReviewLang(e.target.value)}
                        className="bg-[#15181E] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-blue-500 text-ellipsis"
                        id="select-review-lang"
                      >
                        {PRESET_LANGUAGES.map(lang => (
                          <option key={lang.value} value={lang.value}>{lang.label}</option>
                        ))}
                      </select>

                      <button
                        onClick={handleAnalyzeCode}
                        disabled={reviewLoading}
                        className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold px-4.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/15"
                        id="btn-execute-analysis"
                      >
                        {reviewLoading ? (
                          <>
                            <Brain className="h-3.5 w-3.5 animate-spin" />
                            <span>Analisando...</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            <span>Compilar Análise</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Main Work split desk */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-[450px]">
                    
                    {/* Input Panel (Editor Mock) */}
                    <div className="bg-[#0E1015] border border-white/5 rounded-2xl p-4 flex flex-col gap-4">
                      
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <span className="text-xs font-bold text-blue-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                          Source Code Input
                        </span>
                        
                        <button
                          onClick={() => setReviewCode("")}
                          className="text-slate-500 hover:text-slate-200 text-[10px]"
                        >
                          Limpar Tela
                        </button>
                      </div>

                      {/* Code container */}
                      <div className="flex-1 min-h-[250px] relative font-mono text-sm">
                        <textarea
                          value={reviewCode}
                          onChange={(e) => setReviewCode(e.target.value)}
                          placeholder="Cole seu trecho de código aqui..."
                          className="w-full h-full bg-[#15181E] border border-white/10 rounded-xl p-4 font-mono text-emerald-300/95 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 leading-relaxed text-xs resize-none"
                          style={{ minHeight: "250px", height: "100%" }}
                          id="text-review-code-input"
                        />
                      </div>

                      {/* Instruction focus context */}
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Contexto da Revisão (Modificador de Foco)</label>
                        <input
                          type="text"
                          value={reviewContext}
                          onChange={(e) => setReviewContext(e.target.value)}
                          placeholder="Ex: otimizar re-renders, limpar vazamento de memória Unity, tratar erro do DB..."
                          className="w-full bg-[#15181E] border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                          id="input-review-context"
                        />
                      </div>

                    </div>

                    {/* Output Panel (Review result rendering) */}
                    <div className="bg-[#0D0E12] border border-white/5 rounded-2xl p-4 flex flex-col gap-3 min-h-[400px]">
                      
                      <div className="border-b border-white/5 pb-2 flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                          Análise do DevNexus (Nível {experienceLevel})
                        </span>
                        
                        {analysisResult && (
                          <button
                            onClick={() => handleCopyToClipboard(analysisResult, "analysis-all")}
                            className="text-slate-400 hover:text-white text-xs flex items-center gap-1.5"
                            id="btn-copy-full-review"
                          >
                            {copiedId === "analysis-all" ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" />
                                <span className="text-emerald-400">Copiada</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copiar Análise</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Visual content analysis */}
                      <div className="flex-1 overflow-y-auto max-h-[500px]">
                        {reviewLoading ? (
                          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center gap-3">
                            <Brain className="h-10 w-10 text-blue-500 animate-spin" />
                            <div>
                              <p className="text-sm font-semibold text-white">Executando varredura estática de código</p>
                              <p className="text-xs text-slate-400 mt-1 max-w-xs">Aguarde enquanto o DevNexus analisa os tokens para desenhar a refatoração sênior...</p>
                            </div>
                          </div>
                        ) : analysisResult ? (
                          <div className="prose prose-invert prose-xs text-[13px] text-slate-300 leading-relaxed pr-2">
                            <Markdown
                              components={{
                                code({ node, className, children, ...props }) {
                                  const match = /language-(\w+)/.exec(className || '');
                                  const codeContent = String(children).replace(/\n$/, '');
                                  return match ? (
                                    <div className="my-3 rounded-lg overflow-hidden border border-white/5 text-xs">
                                      <div className="bg-[#0E1015] px-4 py-1.5 flex items-center justify-between border-b border-white/5 text-[10px] uppercase tracking-wider font-mono text-slate-400">
                                        <span>CÓDIGO REFATORADO</span>
                                        <button
                                          onClick={() => handleCopyToClipboard(codeContent, codeContent.slice(0, 5))}
                                          className="text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                                        >
                                          {copiedId === codeContent.slice(0, 5) ? (
                                            <>
                                              <Check className="h-3 w-3 text-emerald-400" />
                                              <span className="text-emerald-400">Copiado</span>
                                            </>
                                          ) : (
                                            <>
                                              <Copy className="h-3 w-3" />
                                              <span>Copiar</span>
                                            </>
                                          )}
                                        </button>
                                      </div>
                                      <pre className="p-4 bg-[#010101] overflow-x-auto text-emerald-300 font-mono text-[12px] leading-relaxed border border-white/5">
                                        <code>{children}</code>
                                      </pre>
                                    </div>
                                  ) : (
                                    <code className="bg-slate-800 px-1.5 py-0.5 rounded text-blue-400 font-mono text-xs" {...props}>
                                      {children}
                                    </code>
                                  );
                                },
                                // Emphasize specific custom sections if detected
                                h3({ children }) {
                                  const textStr = String(children).toLowerCase();
                                  let headerStyle = "text-sm font-bold uppercase tracking-wider border-l-2 pl-2 mt-4 ";
                                  if (textStr.includes("analise") || textStr.includes("problema")) {
                                    headerStyle += "border-red-500 text-red-300";
                                  } else if (textStr.includes("solucao") || textStr.includes("sugerida")) {
                                    headerStyle += "border-emerald-500 text-emerald-300";
                                  } else if (textStr.includes("ouro") || textStr.includes("dica")) {
                                    headerStyle += "border-amber-400 text-amber-300 bg-amber-500/5 py-1 pr-2 rounded";
                                  } else {
                                    headerStyle += "border-blue-500 text-blue-300";
                                  }
                                  return <h3 className={headerStyle}>{children}</h3>;
                                }
                              }}
                            >
                              {analysisResult}
                            </Markdown>
                          </div>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center p-8">
                            <Code2 className="h-10 w-10 text-slate-700 mb-2" />
                            <p className="text-sm">Código não analisado ainda.</p>
                            <p className="text-xs text-slate-500 mt-1 max-w-sm">Cole o código do lado esquerdo, escolha um contexto técnico e clique em "Compilar Análise".</p>
                          </div>
                        )}
                      </div>

                      {/* Saved History Quick load list */}
                      {savedReviews.length > 0 && (
                        <div className="border-t border-white/5 pt-3">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Últimas análises salvas</span>
                          <div className="flex gap-2 overflow-x-auto mt-2 pb-1 scrollbar-thin">
                            {savedReviews.map((rev) => (
                              <button
                                key={rev.id}
                                onClick={() => {
                                  setReviewCode(rev.code);
                                  setReviewLang(rev.language);
                                  setReviewContext(rev.context);
                                  setAnalysisResult(rev.analysis);
                                }}
                                className="bg-[#0E1015] hover:bg-[#15181E] border border-white/10 px-3 py-1 rounded-lg text-left text-xs shrink-0 max-w-[160px] text-ellipsis overflow-hidden cursor-pointer transition-all"
                                id={`rev-saved-${rev.id}`}
                              >
                                <div className="text-[10px] text-slate-400 truncate uppercase mt-0.5">{rev.context}</div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>

                  </div>

                </div>
              )}

              {/* TAB 3: PROJECT BLUEPRINT GENERATOR */}
              {activeTab === "blueprint" && (
                <div className="flex-1 max-w-5xl mx-auto w-full flex flex-col gap-6">
                  
                  <div className="bg-[#0E1015] p-5 rounded-2xl border border-white/5 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                      <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                        <Layers className="h-4 w-4 text-blue-400" /> Arquiteto de Plantas Estruturais (Blueprints)
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Crie diagramas estruturais de diretórios de arquivos e códigos-base (boilerplate) de arquivos vitais usando as melhores práticas de coesão, acoplamento modular e injeção de dependências.
                      </p>
                      
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Framework / Modelo</label>
                          <select
                            value={blueprintType}
                            onChange={(e) => setBlueprintType(e.target.value)}
                            className="w-full bg-[#15181E] border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-blue-500"
                            id="select-blueprint-type"
                          >
                            {PRESET_BLUEPRINTS.map(p => (
                              <option key={p.id} value={p.id}>{p.title}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Escala Recomendada</label>
                          <div className="px-3 py-2 bg-[#15181E] border border-white/10 rounded-lg text-xs leading-relaxed text-emerald-400 font-mono">
                            {experienceLevel === "Advanced" ? "🎯 Enterprise High-Performance Architecture" : "🧩 Standard Scaffold Framework"}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Instruções Especializadas de Escopo</label>
                        <input
                          type="text"
                          value={customRequirements}
                          onChange={(e) => setCustomRequirements(e.target.value)}
                          placeholder="Ex: incluir rotas JWT, usar injeção de dependências Zenject, adicionar suporte ao Canvas 2D..."
                          className="w-full bg-[#15181E] border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                          id="input-blueprint-req"
                        />
                      </div>
                    </div>

                    <div className="bg-[#0D0E12] p-4 rounded-xl border border-white/5 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest font-mono">Boas Práticas</span>
                        <p className="text-xs text-slate-300 mt-2">
                          Mudar seu nível de experiência nas opções superiores mudará a complexidade da estrutura sugerida automática!
                        </p>
                        <ul className="text-[11px] text-slate-400 space-y-1.5 mt-3">
                          <li className="flex items-start gap-1">✔️ Árvore de Diretórios completa</li>
                          <li className="flex items-start gap-1">✔️ Instanciação de Manager Principal</li>
                          <li className="flex items-start gap-1">✔️ Dica de Ouro de Segurança/UX</li>
                        </ul>
                      </div>

                      <button
                        onClick={() => handleGenerateBlueprint()}
                        disabled={blueprintLoading}
                        className="mt-4 w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold py-2.5 px-4 rounded-lg text-xs transition-all shadow-md shadow-blue-900/10 cursor-pointer"
                        id="btn-trigger-blueprint"
                      >
                        {blueprintLoading ? "Arquitetando..." : "Gerar Estrutura Completa"}
                      </button>
                    </div>
                  </div>

                  {/* Blueprint Output Area */}
                  {blueprintLoading ? (
                    <div className="min-h-[300px] border border-white/5 bg-[#0D0E12] rounded-2xl flex flex-col items-center justify-center p-8 text-center gap-3">
                      <Layers className="h-8 w-8 text-blue-500 animate-bounce" />
                      <div>
                        <p className="text-sm font-semibold text-white">Criando Planta de Diretórios</p>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm">Estruturando desacoplamentos, declarando namespaces e injetando arquivos estáticos...</p>
                      </div>
                    </div>
                  ) : blueprintResult ? (
                    <div className="border border-white/10 bg-[#0E1015] rounded-2xl p-5 flex flex-col gap-4">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest font-mono">Projeto Gerado pelo DevNexus</span>
                        <button
                          onClick={() => handleCopyToClipboard(blueprintResult, "blueprint-clip")}
                          className="text-slate-400 hover:text-white text-xs flex items-center gap-1.5"
                          id="btn-copy-blueprint"
                        >
                          {copiedId === "blueprint-clip" ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              <span className="text-emerald-400">Copiada</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copiar Tudo</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="prose prose-invert prose-xs text-[13px] text-slate-300 leading-relaxed max-h-[600px] overflow-y-auto pr-2">
                        <Markdown
                          components={{
                            code({ node, className, children, ...props }) {
                              const match = /language-(\w+)/.exec(className || '');
                              const codeContent = String(children).replace(/\n$/, '');
                              return match ? (
                                <div className="my-3 rounded-lg overflow-hidden border border-white/5 text-xs">
                                  <div className="bg-[#0E1015] px-4 py-1.5 flex items-center justify-between border-b border-white/5 text-[10px] uppercase tracking-wider font-mono text-slate-400">
                                    <span>{match[1].toUpperCase()} SOURCE CODE</span>
                                    <button
                                      onClick={() => handleCopyToClipboard(codeContent, codeContent.slice(0, 5))}
                                      className="text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                                    >
                                      {copiedId === codeContent.slice(0, 5) ? (
                                        <>
                                          <Check className="h-3 w-3 text-emerald-400" />
                                          <span className="text-emerald-400">Copiado</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="h-3 w-3" />
                                          <span>Copiar</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <pre className="p-4 bg-[#010101] overflow-x-auto text-emerald-300 font-mono text-[12px] leading-relaxed border border-white/5">
                                    <code>{children}</code>
                                  </pre>
                                </div>
                              ) : (
                                <code className="bg-slate-800 border border-white/10 px-1 py-0.5 rounded text-blue-400 font-mono text-xs" {...props}>
                                  {children}
                                </code>
                              );
                            }
                          }}
                        >
                          {blueprintResult}
                        </Markdown>
                      </div>
                    </div>
                  ) : (
                    <div className="min-h-[250px] border border-white/5 bg-[#0D0E12] rounded-2xl flex flex-col items-center justify-center p-8 text-center text-slate-500">
                      <FileCode className="h-10 w-10 text-slate-700 mb-2" />
                      <p className="text-sm font-medium text-slate-300">Planta de Projeto Vazia</p>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm">Escolha uma tecnologia, insira seus requisitos especiais e dispare a modelagem de diretórios no botão acima.</p>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 max-w-lg">
                        {PRESET_BLUEPRINTS.map(bp => (
                          <button
                            key={bp.id}
                            onClick={() => {
                              setBlueprintType(bp.id);
                              handleGenerateBlueprint(bp.id);
                            }}
                            className="bg-[#15181E] hover:bg-slate-800 border border-white/10 p-2 py-3 rounded-xl block text-center cursor-pointer transition-all"
                            id={`bp-preload-${bp.id}`}
                          >
                            <span className="text-[11px] font-semibold text-slate-300 block line-clamp-1">{bp.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>
          </main>

          {/* RIGHT SIDEBAR: CHEATSHEETS & GUIDELINE DRAWER */}
          <aside className="w-full xl:w-96 border-t xl:border-t-0 xl:border-l border-white/10 bg-[#0E1015] p-6 flex flex-col gap-6" id="guidelines-sidebar">
            
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-400" />
              <h2 className="text-sm font-bold text-white tracking-wider uppercase font-sans">Baralho de Cheat Sheets</h2>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed -mt-3">
              Estruturas conceituais rápidas de apoio técnico concebidas para consulta imediata durante seu fluxo de deploy.
            </p>

            <div className="flex flex-col gap-3">
              {CHEAT_SHEETS.map((sheet) => (
                <button
                  key={sheet.id}
                  onClick={() => setActiveCheatSheet(sheet)}
                  className="bg-[#15181E] hover:bg-slate-800 border border-white/5 hover:border-white/10 rounded-xl p-3 text-left transition-all group flex items-start justify-between gap-3 cursor-pointer"
                  id={`sheet-btn-${sheet.id}`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-[10px] font-mono mb-1">
                      <span className="bg-blue-950/40 px-2 py-0.5 rounded text-blue-400 font-semibold border border-blue-500/15">{sheet.category}</span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-200 group-hover:text-blue-400 transition-colors">{sheet.title}</h4>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-blue-400 shrink-0 transition-colors mt-0.5" />
                </button>
              ))}
            </div>

            {/* Micro sandbox detail widget */}
            <div className="mt-auto bg-[#0D0E12]/80 p-4 rounded-xl border border-white/5 text-xs">
              <h5 className="font-semibold text-white mb-2 flex items-center gap-1.5 text-xs text-blue-400">
                <Info className="h-3.5 w-3.5" /> Segurança Integrada
              </h5>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Nossos endpoints estão totalmente acoplados com proxies em ambiente isolado Cloud Run. Chaves e tokens permanecem restritos à infraestrutura interna de controle.
              </p>
            </div>

          </aside>

        </div>

      </div>

      {/* MODAL: CHEATSHEETS LIGHTBOX COMPONENT */}
      {activeCheatSheet && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" id="cheatsheet-modal-backdrop">
          <div className="bg-[#0E1015] border border-white/10 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col p-6 shadow-2xl animate-in fade-in" id="cheatsheet-modal-content">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-1 px-2.5 bg-blue-950 text-blue-400 border border-blue-500/15 text-[10px] font-mono font-bold rounded">
                  {activeCheatSheet.category.toUpperCase()}
                </div>
                <h3 className="text-md font-bold text-white">{activeCheatSheet.title}</h3>
              </div>
              <button
                onClick={() => setActiveCheatSheet(null)}
                className="text-slate-400 hover:text-white transition-colors"
                id="btn-close-modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto text-sm text-slate-300 leading-relaxed pr-2 prose prose-invert max-w-none">
              <Markdown
                components={{
                  code({ node, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    return match ? (
                      <pre className="p-3 bg-[#010101] rounded-lg overflow-x-auto text-emerald-400 font-mono text-xs border border-white/5">
                        <code>{children}</code>
                      </pre>
                    ) : (
                      <code className="bg-slate-800 px-1 py-0.5 rounded text-blue-400 font-mono text-xs" {...props}>
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {activeCheatSheet.content}
              </Markdown>
            </div>

            <div className="border-t border-white/5 pt-3 mt-4 flex justify-end gap-2 text-xs">
              <button
                onClick={() => handleCopyToClipboard(activeCheatSheet.content, "cheatsheet-all")}
                className="bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 px-4 py-2 rounded-lg font-medium transition-all"
                id="btn-copy-cheatsheet-full"
              >
                {copiedId === "cheatsheet-all" ? "Copiado!" : "Copiar Texto"}
              </button>
              <button
                onClick={() => setActiveCheatSheet(null)}
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-all cursor-pointer"
              >
                Fechar
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
