
import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, Star, Sparkles, MessageSquare, Bell } from 'lucide-react';
import { askTutor } from '../../services/geminiService';
import { EcologicalStep, Scenario } from '../../types';

interface TutorProps {
    currentScenario: Scenario | null;
    currentStep: EcologicalStep;
    xp: number;
}

export const Tutor: React.FC<TutorProps> = ({ currentScenario, currentStep, xp }) => {
  const [messages, setMessages] = useState<{role: 'user'|'bot', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Persistent Reminder Logic
  useEffect(() => {
      const interval = setInterval(() => {
          setShowReminder(true);
          setTimeout(() => setShowReminder(false), 5000);
      }, 60000); // Remind every 60s
      return () => clearInterval(interval);
  }, []);

  useEffect(() => {
      let initialMsg = '';
      switch(currentStep) {
          case EcologicalStep.SCENARIO_SELECTION:
              initialMsg = "Olá! Eu sou o **ChatGPT**, seu assistente de pesquisa. Selecione uma missão confidencial na Área de Trabalho para começarmos.";
              break;
          case EcologicalStep.STUDY_DESIGN_CHOICE:
              initialMsg = "Ótimo! Para começar, precisamos decidir que **TIPO** de estudo vamos fazer com dados do DATASUS. Lembre-se: analisamos populações (cidades/estados), não indivíduos.";
              break;
          case EcologicalStep.PICO_FORMULATION:
              initialMsg = "Agora formule sua pergunta **PICO** ou **PECO**. Como estamos falando de agregados, o 'P' deve ser uma região e o 'E' uma exposição ambiental ou social.";
              break;
          case EcologicalStep.DATA_COLLECTION:
              initialMsg = `Estratégia definida. Agora abra o **Piggle Chrome** e vá ao **DATASUS**. Use o sistema correto (SIM para óbitos, SINAN para doenças).`;
              break;
          case EcologicalStep.ANALYSIS:
              initialMsg = "Dados coletados! Abra o **Pigxcel** para visualizar. Cuidado para não cometer a **Falácia Ecológica** na interpretação.";
              break;
          case EcologicalStep.WRITING:
              initialMsg = "Agora abra o **Pigword**. Ele possui um modo guiado para te ensinar a estrutura do artigo. Não esqueça de salvar referências no **PubMed**.";
              break;
          case EcologicalStep.AWAITING_REVIEW:
              initialMsg = "Aguardando o parecer do Orientador. Verifique seu email regularmente.";
              break;
          default:
              initialMsg = "Estou aqui para ajudar em sua pesquisa. Pode perguntar qualquer coisa sobre epidemiologia.";
      }
      // Only add if it's different from the last message to prevent dups on re-render
      setMessages(prev => {
          if (prev.length > 0 && prev[prev.length - 1].text === initialMsg) return prev;
          return [...prev, { role: 'bot', text: initialMsg }];
      });
  }, [currentStep, currentScenario]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, {role: 'user', text: userMsg}]);
    setIsTyping(true);

    try {
        const context = `Scenario: ${currentScenario?.title || 'None'}. Step: ${currentStep}.`;
        const reply = await askTutor(currentStep, userMsg, context);
        setMessages(prev => [...prev, {role: 'bot', text: reply}]);
    } catch (e) {
        setMessages(prev => [...prev, {role: 'bot', text: 'Estou com dificuldades de conexão no momento. Tente novamente.'}]);
    } finally {
        setIsTyping(false);
    }
  };

  // Robust Markdown Parser (Cleaned)
  const formatMessage = (text: string) => {
      if (!text) return "";
      
      // Clean up artifacts first (e.g. double asterisks with spaces)
      let cleanText = text.replace(/\*\*\s/g, '**').replace(/\s\*\*/g, '**');
      
      // Simple split based on double asterisks for bold
      const parts = cleanText.split(/(\*\*.*?\*\*)/g);
      
      return parts.map((part, i) => {
          if (part.startsWith('**') && part.endsWith('**')) {
              // Remove asterisks and render bold
              return <strong key={i} className="text-slate-900 font-bold">{part.slice(2, -2)}</strong>;
          }
          return <span key={i}>{part}</span>;
      });
  };

  return (
    <div className="flex flex-col h-full bg-white font-sans relative">
      {/* Floating Reminder */}
      {showReminder && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-[#10a37f] text-white px-4 py-2 rounded-full shadow-lg z-50 text-xs font-bold animate-in fade-in slide-in-from-top-2 flex items-center gap-2 whitespace-nowrap">
              <Bot size={14} className="animate-bounce"/> Estou aqui! Clique se tiver dúvidas.
          </div>
      )}

      {/* Header */}
      <div className="bg-[#10a37f] text-white p-4 shadow-sm z-10 flex justify-between items-center border-b border-[#0d8a6a]">
          <div className="flex items-center gap-2 font-bold text-lg">
              <Sparkles size={20} className="text-white" /> ChatGPT
          </div>
          <div className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-xs font-bold text-white border border-white/30">
              <Star size={12} fill="currentColor" /> {xp} XP
          </div>
      </div>

      {/* Proactive Banner */}
      <div className="bg-slate-100 p-3 text-xs text-slate-600 text-center border-b border-slate-200 flex items-center justify-center gap-2 animate-in fade-in">
          <Bell size={12} className="text-[#10a37f] animate-pulse"/> 
          <span>Dúvidas sobre <strong>PECO</strong> ou <strong>Viés</strong>? Estou à disposição.</span>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-white">
        {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                    ? 'bg-slate-100 text-slate-800 rounded-br-none' 
                    : 'bg-white border border-slate-100 text-slate-700 shadow-md rounded-bl-none'
                }`}>
                    {msg.role === 'bot' && <div className="flex items-center gap-2 mb-2 text-[#10a37f] font-bold text-xs uppercase tracking-wider"><Bot size={14}/> Tutor</div>}
                    {formatMessage(msg.text)}
                </div>
            </div>
        ))}
        {isTyping && <div className="text-xs text-slate-400 ml-4 flex gap-1 items-center"><span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"></span><span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-75"></span></div>}
        <div ref={scrollRef}></div>
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
        <div className="flex-1 relative">
            <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Envie uma mensagem..."
                className="w-full bg-white border border-slate-200 rounded-xl pl-4 pr-12 py-3 text-sm outline-none focus:border-[#10a37f] focus:ring-1 focus:ring-[#10a37f] shadow-sm transition-all"
            />
            <button onClick={handleSend} className="absolute right-2 top-2 p-1.5 text-slate-400 hover:bg-[#10a37f] hover:text-white rounded-lg transition-colors">
                <Send size={18} />
            </button>
        </div>
      </div>
    </div>
  );
};
