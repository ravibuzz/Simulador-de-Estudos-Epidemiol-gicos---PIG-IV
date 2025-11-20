
import React, { useState, useEffect } from 'react';
import { Monitor, Globe, FileSpreadsheet, FileText, Settings, Power, User, Lock, Folder, ArrowRight, PlayCircle, Lightbulb, XCircle, Award, Trash2, CheckCircle, Briefcase, AlertTriangle, RotateCcw, HelpCircle, BookOpen, Code, Cpu, HeartPulse, BrainCircuit, Camera } from 'lucide-react';
import { WindowFrame } from './components/ui/WindowFrame';
import { Browser } from './components/apps/Browser';
import { DataStudio } from './components/apps/DataStudio';
import { PaperWriter } from './components/apps/PaperWriter';
import { Tutor } from './components/apps/Tutor';
import { Explorer } from './components/apps/Explorer';
import { BannerDesigner } from './components/apps/BannerDesigner';
import { AppID, WindowState, VirtualFile, Scenario, EcologicalStep, ClipboardItem, Email, ArticleHit, GameStats } from './types';
import { setApiKey, validatePICO } from './services/geminiService';

// Windows Config
const DEFAULT_WINDOWS: Record<AppID, WindowState> = {
  [AppID.GUIDE]: {
    id: AppID.GUIDE,
    title: 'ChatGPT - Assistente de Pesquisa',
    isOpen: true, 
    isMinimized: false,
    isMaximized: false,
    zIndex: 10,
    position: { x: 900, y: 80 },
    size: { width: 350, height: 500 }
  },
  [AppID.BROWSER]: {
    id: AppID.BROWSER,
    title: 'Piggle Chrome',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 1,
    position: { x: 50, y: 30 },
    size: { width: 1000, height: 650 }
  },
  [AppID.SHEET]: {
    id: AppID.SHEET,
    title: 'Pigxcel',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 2,
    position: { x: 100, y: 60 },
    size: { width: 900, height: 600 }
  },
  [AppID.WORD]: {
    id: AppID.WORD,
    title: 'Pigword',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 3,
    position: { x: 150, y: 90 },
    size: { width: 800, height: 700 }
  },
  [AppID.SETTINGS]: { 
    id: AppID.SETTINGS,
    title: 'System Info',
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 5,
    position: { x: 300, y: 200 },
    size: { width: 500, height: 350 }
  },
  [AppID.EXPLORER]: {
      id: AppID.EXPLORER,
      title: 'Explorador de Arquivos',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 1,
      position: { x: 200, y: 150},
      size: { width: 800, height: 500}
  },
  [AppID.BANNER]: {
      id: AppID.BANNER,
      title: 'Banner Designer Pro',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 6,
      position: { x: 50, y: 50},
      size: { width: 1100, height: 750}
  }
};

const SCENARIOS: Scenario[] = [
    {
        id: 'dengue_sp',
        title: 'Dengue & Urbanização',
        description: 'Investigue a relação entre crescimento urbano e casos de Dengue em São Paulo.',
        objective: 'Coletar dados de casos de Dengue e comparar entre municípios altamente urbanizados vs rurais.',
        correctSystem: 'SINAN',
        recommendedKeywords: ['Dengue', 'Município', 'São Paulo']
    },
    {
        id: 'infant_mortality',
        title: 'Desigualdade e Mortalidade Infantil',
        description: 'Analise se regiões com menor renda possuem maior mortalidade infantil.',
        objective: 'Identificar tendências de óbitos em menores de 1 ano.',
        correctSystem: 'SIM',
        recommendedKeywords: ['Mortalidade Infantil', 'Nordeste', 'Ano']
    },
    {
        id: 'tb_aids',
        title: 'Comorbidade TB-HIV',
        description: 'Estude a correlação geográfica entre casos de Tuberculose e AIDS.',
        objective: 'Verificar se municípios com alta incidência de AIDS também têm alta TB.',
        correctSystem: 'SINAN',
        recommendedKeywords: ['Tuberculose', 'AIDS', 'Município']
    },
    {
        id: 'asthma_poluicao',
        title: 'Asma e Qualidade do Ar',
        description: 'Verifique se as internações por asma aumentaram nos últimos anos.',
        objective: 'Analisar internações hospitalares por doenças respiratórias.',
        correctSystem: 'SIH',
        recommendedKeywords: ['Internações por Asma', 'Ano']
    }
];

const EducationalPopup = ({ title, content, onClose }: { title: string, content: string, onClose: () => void }) => (
    <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[100] bg-white/95 backdrop-blur border-l-4 border-blue-600 text-slate-800 p-6 rounded-r-lg shadow-2xl max-w-lg animate-in fade-in slide-in-from-top-4">
        <div className="flex items-start gap-4">
            <div className="bg-blue-100 p-2 rounded-full text-blue-600">
                <Lightbulb size={24} />
            </div>
            <div>
                <h3 className="font-bold text-lg mb-2 text-blue-900">{title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{content}</p>
                <button onClick={onClose} className="mt-4 text-xs font-bold text-blue-600 hover:underline uppercase tracking-wider">Entendi, continuar</button>
            </div>
        </div>
    </div>
);

const App: React.FC = () => {
  const [windows, setWindows] = useState<Record<AppID, WindowState>>(DEFAULT_WINDOWS);
  const [activeAppId, setActiveAppId] = useState<AppID | null>(AppID.GUIDE);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [inputUser, setInputUser] = useState('');
  const [inputKey, setInputKey] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  // Game State
  const [xp, setXp] = useState(0);
  const [gameStats, setGameStats] = useState<GameStats>({ badSearchQueries: 0, wrongDesignChoices: 0, picoRetries: 0, articlesRead: 0 });
  const [currentStep, setCurrentStep] = useState<EcologicalStep>(EcologicalStep.SCENARIO_SELECTION);
  const [clipboard, setClipboard] = useState<ClipboardItem | null>(null);
  const [fileSystem, setFileSystem] = useState<VirtualFile[]>([]);
  const [emails, setEmails] = useState<Email[]>([]);
  const [popup, setPopup] = useState<{title: string, content: string} | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [explorerStartPath, setExplorerStartPath] = useState<'root'|'trash'>('root');
  const [showMissionWidget, setShowMissionWidget] = useState(false);
  const [savedReferences, setSavedReferences] = useState<ArticleHit[]>([]);
  const [fileToOpen, setFileToOpen] = useState<VirtualFile | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Phase 1 State
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null);
  const [designFeedback, setDesignFeedback] = useState<{correct: boolean, msg: string} | null>(null);

  // PICO Form State
  const [picoP, setPicoP] = useState('');
  const [picoI, setPicoI] = useState('');
  const [picoC, setPicoC] = useState('');
  const [picoO, setPicoO] = useState('');
  const [picoLoading, setPicoLoading] = useState(false);
  const [picoFeedback, setPicoFeedback] = useState('');
  const [showPicoTutorial, setShowPicoTutorial] = useState(false);

  const handleLogin = () => {
    if (inputKey.trim().length > 0 && inputUser.trim().length > 0) {
      setApiKey(inputKey); // Still simulated, just needs any string
      setIsLoggedIn(true);
      setShowOnboarding(true);
    } else {
      alert("Por favor, preencha Nome e RA.");
    }
  };

  const updateStats = (key: keyof GameStats) => {
      setGameStats(prev => ({...prev, [key]: prev[key] + 1}));
  };

  const handleScenarioSelect = (scenario: Scenario) => {
      setCurrentScenario(scenario);
      setCurrentStep(EcologicalStep.STUDY_DESIGN_CHOICE);
  };

  const confirmDesignChoice = () => {
      if (!selectedDesign) return;
      
      if (selectedDesign === 'ecologico') {
          setDesignFeedback({
              correct: true,
              msg: "Correto! Estudos Ecológicos utilizam dados agregados (populacionais) e secundários, ideais para este cenário."
          });
          setTimeout(() => {
              setCurrentStep(EcologicalStep.PICO_FORMULATION);
              setXp(prev => prev + 50);
              setDesignFeedback(null);
              setSelectedDesign(null);
              setPopup({
                  title: "Excelente escolha!",
                  content: "Você identificou corretamente o desenho. Agora precisamos estruturar a pergunta de pesquisa."
              });
          }, 2500);
      } else {
          const msg = selectedDesign === 'coorte' 
            ? "Incorreto. Uma Coorte exige acompanhar indivíduos ao longo do tempo. Aqui temos apenas dados consolidados por região."
            : "Incorreto. Ensaio Clínico envolve testar uma intervenção (remédio/terapia) em pacientes. Nós apenas observaremos dados existentes.";
          setDesignFeedback({ correct: false, msg });
          updateStats('wrongDesignChoices');
      }
  };

  const handlePICOSubmit = async () => {
      if(!currentScenario) return;
      setPicoLoading(true);
      const result = await validatePICO(picoP, picoI, picoC, picoO, currentScenario);
      setPicoLoading(false);
      
      if (result.isCorrect) {
          setPicoFeedback('');
          setCurrentStep(EcologicalStep.DATA_COLLECTION);
          setXp(prev => prev + 100);
          setShowMissionWidget(true);
          setPopup({
              title: "Estratégia PICO Aprovada!",
              content: `Ótimo! ${result.feedback || "Sua pergunta condiz com o tema e o desenho ecológico."} Agora você deve coletar os dados. Abra o Piggle Chrome e acesse o DATASUS. Atenção ao sistema correto (SIM vs SINAN).`
          });
      } else {
          setPicoFeedback(result.feedback);
          updateStats('picoRetries');
      }
  };

  const handleSaveFile = (file: VirtualFile) => {
    setFileSystem(prev => [...prev, file]);
    if (currentStep === EcologicalStep.DATA_COLLECTION && file.type === 'csv') {
        setCurrentStep(EcologicalStep.ANALYSIS);
        setPopup({
            title: "Download Concluído",
            content: "O arquivo .CSV foi salvo na pasta 'Downloads'. Agora abra o aplicativo 'Pigxcel' e use o botão 'Abrir Arquivo' para processar esses dados."
        });
        setXp(prev => prev + 100);
    }
  };

  const handleDeleteFile = (id: string) => {
      setFileSystem(prev => prev.map(f => f.id === id ? {...f, folder: 'trash'} : f));
  };

  const handleRestoreFile = (id: string) => {
      setFileSystem(prev => prev.map(f => f.id === id ? {...f, folder: f.type === 'doc' ? 'documents' : 'downloads'} : f));
  };

  const handleOpenFileFromExplorer = (file: VirtualFile) => {
      if (file.type === 'csv') {
          setFileToOpen(file);
          toggleWindow(AppID.SHEET);
      } else if (file.type === 'doc') {
          toggleWindow(AppID.WORD);
      }
  };

  const handleSaveReference = (article: ArticleHit) => {
      if (!savedReferences.some(r => r.id === article.id)) {
          setSavedReferences(prev => [...prev, { ...article, cited: true }]);
          setXp(prev => prev + 20); // Bonus XP
          updateStats('articlesRead');
      }
  };

  const handleCopySuccess = (type: 'chart' | 'table') => {
      // Only show this guidance if we are in the Analysis phase
      if (currentStep === EcologicalStep.ANALYSIS) {
           setCurrentStep(EcologicalStep.WRITING);
           setPopup({
               title: "Dados Copiados!",
               content: `Você copiou ${type === 'chart' ? 'o Gráfico' : 'a Tabela'} com sucesso. O próximo passo lógico é abrir o **Pigword**, escrever seus resultados e usar o botão "Colar".`
           });
      }
  };

  const handleEmailSend = (attachmentId: string | null) => {
      if (attachmentId === 'BANNER_TRIGGER') {
          setIsGameOver(true);
          return;
      }

      setCurrentStep(EcologicalStep.AWAITING_REVIEW);
      setXp(prev => prev + 200);
      
      setTimeout(() => {
          const newEmail: Email = {
              id: Date.now().toString(),
              from: 'Orientador PIG IV',
              subject: 'Parecer Final: Artigo Aprovado',
              body: `Olá ${inputUser}, analisei seu manuscrito. A metodologia ecológica foi bem aplicada e os dados do DATASUS sustentam a discussão. Gostei do embasamento bibliográfico. Como próximo passo, clique no botão abaixo para gerar seu feedback final e encerrar o módulo.`,
              read: false,
              date: new Date(),
              hasAction: true
          };
          setEmails(prev => [newEmail, ...prev]);
          setPopup({
              title: "Você tem um novo e-mail!",
              content: "O orientador respondeu sua submissão. Abra o Webmail no Piggle Chrome para ver o parecer final."
          });
      }, 4000);
  };

  const toggleWindow = (id: AppID, startPath?: 'root' | 'trash') => {
      if (id === AppID.BANNER && currentStep < EcologicalStep.BANNER_CREATION && !emails.some(e => e.hasAction)) {
          alert("Aplicativo bloqueado. Aguarde aprovação do orientador.");
          return;
      }
      
      if (id === AppID.EXPLORER && startPath) {
          setExplorerStartPath(startPath);
      } else if (id === AppID.EXPLORER) {
          setExplorerStartPath('root');
      }

      setWindows(prev => {
          const win = prev[id];
          const allWindows = Object.values(prev) as WindowState[];
          const maxZ = Math.max(...allWindows.map(w => w.zIndex));

          if (win.isOpen && !win.isMinimized && activeAppId === id) {
              return { ...prev, [id]: { ...win, isMinimized: true } };
          }
          
          if (win.isOpen) {
              setActiveAppId(id);
              return { ...prev, [id]: { ...win, isMinimized: false, zIndex: maxZ + 1 } };
          }

          setActiveAppId(id);
          return { ...prev, [id]: { ...win, isOpen: true, isMinimized: false, zIndex: maxZ + 1 } };
      });
      setMenuOpen(false);
  };
  
  const closeWindow = (id: AppID) => setWindows(prev => ({ ...prev, [id]: { ...prev[id], isOpen: false } }));
  const focusWindow = (id: AppID) => {
      setActiveAppId(id);
      setWindows(prev => {
           const maxZ = Math.max(...(Object.values(prev) as WindowState[]).map(w => w.zIndex));
           return { ...prev, [id]: { ...prev[id], zIndex: maxZ + 1 } };
      });
  };

  const handleRestart = () => {
      // Force hard reload to clear all states
      window.location.href = window.location.href;
  };

  const getSuggestions = () => {
      const suggestions = [];
      if (gameStats.badSearchQueries > 0) suggestions.push("Revise a sintaxe de busca no PubMed. O uso de AND, OR e NOT é essencial para filtrar resultados.");
      if (gameStats.wrongDesignChoices > 0) suggestions.push("Lembre-se: Estudos Ecológicos usam dados AGREGADOS (populações), não indivíduos. Se você tem dados de 'Pacientes', é clínico ou coorte.");
      if (gameStats.picoRetries > 1) suggestions.push("Na estratégia PECO (para ecológicos), trocamos a 'Intervenção' por 'Exposição', pois geralmente observamos um fator de risco, não damos um remédio.");
      if (gameStats.articlesRead < 2) suggestions.push("Tente ler e salvar mais artigos para embasar melhor sua discussão científica.");
      
      if (suggestions.length === 0) suggestions.push("Sua performance foi excelente! Continue praticando a escrita científica.");
      return suggestions;
  }

  // --- Render ---

  if (!isLoggedIn) {
    return (
      <div className="h-screen w-screen bg-slate-900 flex items-center justify-center relative overflow-hidden">
         {/* Abstract Tech Wallpaper */}
         <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072')] bg-cover opacity-40"></div>
         <div className="z-10 bg-white/10 p-12 rounded-3xl backdrop-blur-xl border border-white/20 text-center shadow-2xl animate-in zoom-in duration-500 max-w-md w-full">
             <div className="w-24 h-24 bg-slate-200 rounded-full mx-auto mb-6 flex items-center justify-center shadow-inner border-4 border-white/10">
                 <User size={48} className="text-slate-500" />
             </div>
             <h1 className="text-2xl font-bold text-white mb-2">Simulador PIG IV</h1>
             <p className="text-blue-200 mb-8 font-light text-sm">Ambiente Virtual de Aprendizado</p>
             
             <div className="space-y-4 relative group">
                 <div className="relative">
                    <label className="absolute -top-3 left-3 bg-slate-900 text-blue-400 text-[10px] px-2 rounded">USUÁRIO (NOME)</label>
                    <input 
                        className="w-full px-4 py-3 rounded-lg bg-black/30 text-white placeholder-white/40 outline-none border border-white/10 focus:border-white/50 focus:bg-black/50 transition-all text-center"
                        placeholder="Ex: João Silva"
                        value={inputUser}
                        onChange={e => setInputUser(e.target.value)}
                    />
                 </div>
                 <div className="relative">
                    <label className="absolute -top-3 left-3 bg-slate-900 text-blue-400 text-[10px] px-2 rounded">SENHA (RA)</label>
                    <input 
                        type="password" 
                        className="w-full px-4 py-3 rounded-lg bg-black/30 text-white placeholder-white/40 outline-none border border-white/10 focus:border-white/50 focus:bg-black/50 transition-all text-center tracking-widest"
                        placeholder="Digite seu RA"
                        value={inputKey}
                        onChange={e => setInputKey(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleLogin()}
                    />
                    <button onClick={handleLogin} className="absolute right-2 top-2 p-1 bg-white/10 hover:bg-white/30 rounded text-white transition-colors">
                        <ArrowRight size={20}/>
                    </button>
                 </div>
             </div>
         </div>
      </div>
    );
  }

  if (isGameOver) {
      return (
          <div className="h-screen bg-slate-900 flex items-center justify-center p-8 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072')] bg-cover overflow-auto">
              <div className="bg-white/95 backdrop-blur-xl rounded-lg shadow-2xl w-full max-w-6xl h-[90vh] border border-white/20 p-8 flex gap-8 animate-in zoom-in duration-700">
                  
                  {/* Report Side */}
                  <div className="w-1/3 border-r border-slate-200 pr-8 flex flex-col">
                      <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2"><BrainCircuit className="text-blue-600"/> Relatório de Performance</h2>
                      <div className="space-y-6 flex-1 overflow-auto pr-2">
                          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2">Pontos de Atenção</h3>
                              <ul className="space-y-2 text-sm text-slate-700">
                                  {gameStats.badSearchQueries > 0 ? (
                                      <li className="flex items-start gap-2 text-red-600"><XCircle size={16} className="shrink-0 mt-0.5"/> Dificuldade com Operadores Booleanos (AND/OR) no PubMed.</li>
                                  ) : <li className="flex items-start gap-2 text-green-600"><CheckCircle size={16}/> Domínio total de busca avançada!</li>}
                                  
                                  {gameStats.wrongDesignChoices > 0 ? (
                                      <li className="flex items-start gap-2 text-red-600"><XCircle size={16} className="shrink-0 mt-0.5"/> Confusão entre Estudo Ecológico vs Clínico na Fase 1.</li>
                                  ) : <li className="flex items-start gap-2 text-green-600"><CheckCircle size={16}/> Escolha metodológica perfeita na primeira.</li>}
                                  
                                  {gameStats.picoRetries > 1 ? (
                                      <li className="flex items-start gap-2 text-orange-600"><AlertTriangle size={16} className="shrink-0 mt-0.5"/> Precisou de ajuda para formular PICO/PECO.</li>
                                  ) : <li className="flex items-start gap-2 text-green-600"><CheckCircle size={16}/> Estratégia PICO formulada com clareza.</li>}
                              </ul>
                          </div>

                          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100">
                              <h3 className="font-bold text-xs uppercase tracking-wider text-yellow-700 mb-2 flex items-center gap-2"><Lightbulb size={14}/> Sugestões do Tutor</h3>
                              <ul className="space-y-2 text-xs text-slate-700">
                                  {getSuggestions().map((sug, i) => (
                                      <li key={i} className="flex items-start gap-2">• {sug}</li>
                                  ))}
                              </ul>
                          </div>

                          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                              <h3 className="font-bold text-xs uppercase tracking-wider text-blue-500 mb-2">Estatísticas da Sessão</h3>
                              <div className="grid grid-cols-2 gap-4 text-center">
                                  <div className="bg-white p-2 rounded shadow-sm">
                                      <div className="text-2xl font-bold text-blue-700">{xp}</div>
                                      <div className="text-[10px] text-slate-500">XP Total</div>
                                  </div>
                                  <div className="bg-white p-2 rounded shadow-sm">
                                      <div className="text-2xl font-bold text-green-700">{gameStats.articlesRead}</div>
                                      <div className="text-[10px] text-slate-500">Artigos Lidos</div>
                                  </div>
                              </div>
                          </div>
                      </div>
                      <button onClick={() => setShowReviewModal(true)} className="mt-4 w-full bg-indigo-600 text-white py-2 rounded font-bold hover:bg-indigo-700 shadow flex items-center justify-center gap-2">
                          <BookOpen size={16}/> Revisar Conteúdo Teórico
                      </button>
                  </div>

                  {/* Certificate Side */}
                  <div className="flex-1 flex flex-col items-center justify-center border-[16px] border-double border-blue-900 p-10 relative bg-white shadow-inner">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-900 text-white px-6 py-2 rounded-full font-serif font-bold tracking-widest shadow-lg">
                          CERTIFICADO DE CONCLUSÃO
                      </div>
                      <Award size={100} className="text-yellow-500 mb-6 drop-shadow-md"/>
                      <h1 className="text-5xl font-serif text-slate-900 font-bold mb-4 text-center">Parabéns, {inputUser}!</h1>
                      <p className="text-slate-600 text-xl text-center mb-8 max-w-md">
                          Certificamos que o aluno portador do RA <strong className="text-blue-800">{inputKey}</strong> completou com êxito o módulo prático de:
                      </p>
                      <h2 className="text-4xl font-bold text-blue-900 mb-8 border-y-2 border-slate-200 py-6 text-center">Estudos Ecológicos & Dados Secundários</h2>
                      <div className="flex gap-8 mt-auto w-full justify-center">
                         <div className="text-center">
                             <div className="h-px w-40 bg-black mb-2"></div>
                             <div className="text-xs font-serif">Coordenação PIG IV</div>
                         </div>
                         <div className="text-center">
                             <div className="h-px w-40 bg-black mb-2"></div>
                             <div className="text-xs font-serif">Monitoria T7A</div>
                         </div>
                      </div>
                      
                      <div className="absolute top-12 right-12 flex flex-col items-center gap-1 animate-pulse">
                           <Camera className="text-slate-400" size={24}/>
                           <span className="text-[10px] font-bold text-slate-500 text-center w-32">📸 Tire um print desta tela para comprovar suas horas!</span>
                      </div>
                      <div className="absolute bottom-4 right-4 text-[10px] text-slate-400">EcoStudy OS v2.4</div>
                  </div>
              </div>

              {/* Restart Button */}
              <button onClick={handleRestart} className="fixed bottom-8 right-8 bg-blue-600 text-white px-6 py-3 rounded-full font-bold hover:bg-blue-700 shadow-xl flex items-center gap-2 z-50">
                 <RotateCcw size={18}/> Reiniciar Simulação
              </button>

              {/* Review Modal */}
              {showReviewModal && (
                  <div className="absolute inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
                      <div className="bg-white rounded-xl max-w-3xl w-full h-[80vh] overflow-y-auto p-8 animate-in zoom-in">
                           <div className="flex justify-between items-center mb-6 border-b pb-4">
                               <h2 className="text-2xl font-bold text-blue-900 flex items-center gap-2"><BookOpen/> Revisão Teórica: Estudos Ecológicos</h2>
                               <button onClick={() => setShowReviewModal(false)}><XCircle size={24} className="text-slate-400 hover:text-red-500"/></button>
                           </div>
                           
                           <div className="space-y-8">
                               <section>
                                   <h3 className="font-bold text-lg text-slate-800 mb-2 border-l-4 border-blue-500 pl-2">1. O que é um Estudo Ecológico?</h3>
                                   <p className="text-sm text-slate-600 leading-relaxed">
                                       É um estudo observacional onde a unidade de análise não é o indivíduo (paciente), mas sim um <strong>agregado populacional</strong> (país, estado, município). 
                                       Utilizamos dados secundários já coletados (ex: DATASUS) para gerar hipóteses.
                                   </p>
                               </section>

                               <section>
                                   <h3 className="font-bold text-lg text-slate-800 mb-2 border-l-4 border-green-500 pl-2">2. Estratégia PECO</h3>
                                   <p className="text-sm text-slate-600 leading-relaxed mb-2">
                                       Diferente do PICO clínico, em estudos ambientais/ecológicos usamos PECO:
                                   </p>
                                   <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                                       <li><strong>P (População):</strong> O local/região (Ex: Municípios de SP).</li>
                                       <li><strong>E (Exposição):</strong> O fator de risco ou ambiental (Ex: Poluição do Ar).</li>
                                       <li><strong>C (Comparação):</strong> Áreas menos expostas.</li>
                                       <li><strong>O (Outcome/Desfecho):</strong> O agravo à saúde (Ex: Internações respiratórias).</li>
                                   </ul>
                               </section>

                               <section>
                                   <h3 className="font-bold text-lg text-slate-800 mb-2 border-l-4 border-yellow-500 pl-2">3. Fontes de Dados (DATASUS)</h3>
                                   <div className="grid grid-cols-2 gap-4 text-sm">
                                       <div className="bg-slate-50 p-3 rounded">
                                           <strong className="block text-blue-800">SIM</strong>
                                           <span className="text-slate-600">Sistema de Informações sobre Mortalidade (Óbitos).</span>
                                       </div>
                                       <div className="bg-slate-50 p-3 rounded">
                                           <strong className="block text-blue-800">SINAN</strong>
                                           <span className="text-slate-600">Agravos de Notificação (Doenças como Dengue, TB).</span>
                                       </div>
                                       <div className="bg-slate-50 p-3 rounded">
                                           <strong className="block text-blue-800">SINASC</strong>
                                           <span className="text-slate-600">Nascidos Vivos (Partos, Peso ao nascer).</span>
                                       </div>
                                       <div className="bg-slate-50 p-3 rounded">
                                           <strong className="block text-blue-800">SIH</strong>
                                           <span className="text-slate-600">Internações Hospitalares.</span>
                                       </div>
                                   </div>
                               </section>

                               <section>
                                   <h3 className="font-bold text-lg text-slate-800 mb-2 border-l-4 border-red-500 pl-2">4. Falácia Ecológica</h3>
                                   <p className="text-sm text-slate-600 leading-relaxed">
                                       É o erro de inferir que uma correlação encontrada no nível do grupo (população) se aplica necessariamente a cada indivíduo desse grupo.
                                       <br/><em>Exemplo: "Cidades ricas têm mais suicídio" NÃO significa que "Pessoas ricas se suicidam mais".</em>
                                   </p>
                               </section>
                           </div>
                           
                           <button onClick={() => setShowReviewModal(false)} className="mt-8 w-full bg-slate-800 text-white py-3 rounded font-bold">Voltar ao Certificado</button>
                      </div>
                  </div>
              )}
          </div>
      );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col relative select-none font-sans">
      {/* Wallpaper */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2029')] bg-cover"></div>

      {popup && <EducationalPopup title={popup.title} content={popup.content} onClose={() => setPopup(null)} />}

      {/* Desktop Icons */}
      <div className="absolute top-4 left-4 flex flex-col gap-6 z-0">
         {[
             {id: AppID.GUIDE, icon: <BrainCircuit size={32} className="text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.8)]"/>, label: "ChatGPT"},
             {id: AppID.EXPLORER, icon: <Folder size={32} className="fill-yellow-400 text-yellow-500"/>, label: "Meus Arquivos"},
             {id: AppID.BROWSER, icon: <Globe size={32} className="text-blue-500"/>, label: "Piggle Chrome"},
             {id: AppID.SHEET, icon: <FileSpreadsheet size={32} className="text-green-600"/>, label: "Pigxcel"},
             {id: AppID.WORD, icon: <FileText size={32} className="text-blue-800"/>, label: "Pigword"},
         ].map(app => (
             <div key={app.id} onDoubleClick={() => toggleWindow(app.id)} className="flex flex-col items-center gap-1 group cursor-pointer w-24 p-2 hover:bg-white/20 rounded border border-transparent hover:border-white/30 transition-all relative">
                 <div className="w-14 h-14 bg-white/90 rounded-xl flex items-center justify-center shadow-lg group-active:scale-95 transition-transform backdrop-blur-sm">{app.icon}</div>
                 {app.id === AppID.GUIDE && !windows[AppID.GUIDE].isOpen && (
                     <div className="absolute top-0 right-4 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></div>
                 )}
                 <span className="text-white text-xs font-medium shadow-black drop-shadow-md text-center px-1 rounded line-clamp-2 leading-tight bg-black/20">{app.label}</span>
             </div>
         ))}
         <div onDoubleClick={() => toggleWindow(AppID.EXPLORER, 'trash')} className="mt-auto flex flex-col items-center gap-1 group cursor-pointer w-24 p-2 hover:bg-white/20 rounded border border-transparent hover:border-white/30 transition-all">
              <div className="w-14 h-14 bg-transparent flex items-center justify-center group-active:scale-95 transition-transform">
                  <Trash2 size={40} className="text-slate-200 drop-shadow-md"/>
              </div>
              <span className="text-white text-xs font-medium shadow-black drop-shadow-md text-center px-1 rounded bg-black/20">Lixeira</span>
         </div>
      </div>

      {/* Mission Widget */}
      {showMissionWidget && currentScenario ? (
          <div className="absolute top-4 right-4 z-0">
               <div className="w-64 bg-white/90 backdrop-blur border-l-4 border-yellow-500 rounded shadow-xl p-4 animate-in slide-in-from-right-10 group hover:w-80 transition-all">
                   <div className="flex items-center gap-2 mb-1">
                       <Briefcase size={16} className="text-yellow-600"/>
                       <span className="text-xs font-bold text-slate-500 uppercase">Protocolo Ativo</span>
                   </div>
                   <h3 className="font-bold text-blue-900 leading-tight">{currentScenario.title}</h3>
                   <p className="text-xs text-slate-600 mt-2 hidden group-hover:block animate-in fade-in">
                       <strong>Objetivo:</strong> {currentScenario.objective}
                   </p>
               </div>
          </div>
      ) : !showMissionWidget && isLoggedIn && (
          <div className="absolute top-4 right-4 z-0 animate-pulse cursor-pointer" onClick={() => setShowOnboarding(false)}>
              <div className="bg-red-600 text-white px-4 py-2 rounded-full shadow-lg font-bold text-xs border-2 border-white">
                  ⚠ Selecione um Protocolo
              </div>
          </div>
      )}

      {/* Windows Layer */}
      <div className="relative flex-1 pointer-events-none z-10">
          {(Object.values(windows) as WindowState[]).map(win => (
              <WindowFrame
                key={win.id}
                windowState={win}
                onClose={() => closeWindow(win.id)}
                onMinimize={() => toggleWindow(win.id)}
                onMaximize={() => setWindows(p => ({...p, [win.id]: {...p[win.id], isMaximized: !p[win.id].isMaximized}}))}
                onFocus={() => focusWindow(win.id)}
                onMove={(x, y) => setWindows(p => ({...p, [win.id]: {...p[win.id], position: {x, y}}}))}
                icon={<Monitor size={14}/>}
              >
                  {win.id === AppID.GUIDE && <Tutor currentScenario={currentScenario} currentStep={currentStep} xp={xp} />}
                  {win.id === AppID.BROWSER && <Browser onSaveFile={handleSaveFile} currentScenario={currentScenario} onEmailSend={handleEmailSend} fileSystem={fileSystem} emails={emails} onSaveReference={handleSaveReference} savedReferences={savedReferences} onLogAction={updateStats} />}
                  {win.id === AppID.SHEET && <DataStudio fileSystem={fileSystem} setClipboard={setClipboard} onCopySuccess={handleCopySuccess} initialFile={fileToOpen} />}
                  {win.id === AppID.WORD && <PaperWriter clipboard={clipboard} onSaveFile={handleSaveFile} savedReferences={savedReferences} />}
                  {win.id === AppID.EXPLORER && <Explorer fileSystem={fileSystem} startPath={explorerStartPath} onOpenFile={handleOpenFileFromExplorer} onDeleteFile={handleDeleteFile} onRestoreFile={handleRestoreFile} />}
                  {win.id === AppID.SETTINGS && (
                      <div className="h-full bg-slate-900 text-white p-0 flex flex-col overflow-hidden relative font-mono">
                          <div className="absolute inset-0 bg-[url('https://cdn.pixabay.com/photo/2018/05/08/08/44/artificial-intelligence-3382507_1280.jpg')] bg-cover opacity-10"></div>
                          <div className="p-8 z-10 flex-1 flex flex-col items-center justify-center text-center">
                             <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(59,130,246,0.5)] animate-pulse">
                                 <Cpu size={40} className="text-white"/>
                             </div>
                             <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2 tracking-widest">ECOSTUDY OS</h2>
                             <p className="text-slate-400 text-xs mb-8 tracking-[0.2em] uppercase">System Kernel v2.4.0</p>
                             
                             <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-xl w-full max-w-sm max-h-48 overflow-y-auto">
                                 <h3 className="text-xs font-bold text-slate-300 uppercase mb-4 border-b border-white/10 pb-2">Creators (T7A)</h3>
                                 <ul className="space-y-3 text-sm">
                                     <li className="flex items-center justify-between group">
                                         <span className="text-slate-400 group-hover:text-white transition-colors">Monitor</span>
                                         <span className="font-bold text-blue-400">Thales Báccaro</span>
                                     </li>
                                     <li className="flex items-center justify-between group">
                                         <span className="text-slate-400 group-hover:text-white transition-colors">Monitor</span>
                                         <span className="font-bold text-purple-400">Theo Báccaro</span>
                                     </li>
                                     <li className="flex items-center justify-between group">
                                         <span className="text-slate-400 group-hover:text-white transition-colors">Monitor</span>
                                         <span className="font-bold text-green-400">Leonardo Sartori</span>
                                     </li>
                                 </ul>
                             </div>
                             <div className="mt-6 flex gap-2 text-[10px] text-slate-500">
                                 <span className="flex items-center gap-1"><HeartPulse size={10}/> Made for PIG IV</span>
                             </div>
                          </div>
                      </div>
                  )}
                  {win.id === AppID.BANNER && <BannerDesigner onFinish={() => handleEmailSend('BANNER_TRIGGER')}/>}
              </WindowFrame>
          ))}
      </div>

      {/* Scenario Selection */}
      {!currentScenario && showOnboarding && (
          <div className="absolute inset-0 z-[60] bg-slate-900/95 backdrop-blur flex items-center justify-center p-8 animate-in fade-in">
              <div className="w-full max-w-6xl">
                  <div className="flex items-center gap-4 mb-8 border-b border-slate-700 pb-6">
                      <div className="bg-yellow-500 p-3 rounded-lg text-slate-900">
                        <Briefcase size={32} />
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold text-white tracking-tight">Protocolos de Pesquisa</h2>
                        <p className="text-slate-400">Selecione um dossiê para iniciar sua investigação científica simulada.</p>
                      </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {SCENARIOS.map(s => (
                          <div key={s.id} onClick={() => handleScenarioSelect(s)} className="bg-slate-800 border border-slate-700 hover:border-yellow-500 hover:bg-slate-700/80 p-6 rounded-xl cursor-pointer group transition-all duration-300 flex flex-col h-96 hover:-translate-y-2 shadow-xl relative overflow-hidden">
                              <h3 className="font-bold text-lg text-white mb-3 group-hover:text-yellow-400 transition-colors leading-tight">{s.title}</h3>
                              <p className="text-xs text-slate-400 mb-4 leading-relaxed flex-1 border-t border-slate-700/50 pt-3">{s.description}</p>
                              <button className="mt-4 w-full py-2 bg-blue-600/20 text-blue-400 border border-blue-600/30 rounded text-xs font-bold group-hover:bg-blue-600 group-hover:text-white transition-all flex items-center justify-center gap-2">
                                  INICIAR PROTOCOLO <ArrowRight size={12}/>
                              </button>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* Phase 1: Design Choice */}
      {currentScenario && currentStep === EcologicalStep.STUDY_DESIGN_CHOICE && (
           <div className="absolute inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center">
              <div className="bg-white rounded-2xl p-0 max-w-3xl w-full shadow-2xl animate-in zoom-in overflow-hidden flex">
                  <div className="w-1/3 bg-slate-100 p-8 border-r border-slate-200 flex flex-col justify-center">
                      <div className="mb-6">
                          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Protocolo Ativo</div>
                          <h3 className="font-bold text-xl text-blue-900">{currentScenario.title}</h3>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">Você precisa investigar a relação entre as variáveis deste tema usando dados secundários.</p>
                  </div>
                  <div className="flex-1 p-8 flex flex-col">
                    <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2"><Lightbulb className="text-yellow-500"/> Fase 1: Desenho Metodológico</h2>
                    {!designFeedback ? (
                        <>
                            <div className="space-y-3 flex-1">
                                {['coorte', 'ecologico', 'clinico'].map((type) => (
                                    <button 
                                        key={type}
                                        onClick={() => setSelectedDesign(type)} 
                                        className={`w-full p-4 border rounded-xl text-left transition-all ${
                                            selectedDesign === type 
                                            ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-300' 
                                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                                        }`}
                                    >
                                        <span className="font-bold block mb-1">
                                            {type === 'coorte' ? 'Estudo de Coorte' : type === 'ecologico' ? 'Estudo Ecológico' : 'Ensaio Clínico'}
                                        </span>
                                    </button>
                                ))}
                            </div>
                            <button 
                                onClick={confirmDesignChoice} 
                                disabled={!selectedDesign}
                                className="mt-6 w-full bg-slate-800 text-white py-3 rounded-lg font-bold disabled:opacity-50 hover:bg-slate-900"
                            >
                                Confirmar Escolha
                            </button>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center animate-in fade-in">
                            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${designFeedback.correct ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                {designFeedback.correct ? <CheckCircle size={32}/> : <XCircle size={32}/>}
                            </div>
                            <h3 className={`text-xl font-bold mb-2 ${designFeedback.correct ? 'text-green-800' : 'text-red-800'}`}>
                                {designFeedback.correct ? 'Correto!' : 'Incorreto'}
                            </h3>
                            <p className="text-slate-600 mb-6">{designFeedback.msg}</p>
                            {!designFeedback.correct && (
                                <button onClick={() => {setDesignFeedback(null); setSelectedDesign(null);}} className="text-sm font-bold text-blue-600 hover:underline">
                                    Tentar Novamente
                                </button>
                            )}
                        </div>
                    )}
                  </div>
              </div>
          </div>
      )}

      {/* Phase 2: PICO Form */}
      {currentScenario && currentStep === EcologicalStep.PICO_FORMULATION && !popup && (
          <div className="absolute inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center">
              <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl animate-in zoom-in border-t-8 border-yellow-400 relative">
                  <div className="absolute -top-6 left-8 bg-yellow-400 text-blue-900 px-4 py-1 rounded-full font-bold text-sm shadow-md flex items-center gap-2">
                      <Briefcase size={16}/> Fase 2: Estratégia PICO / PECO
                  </div>
                  <div className="flex justify-between items-start mb-6 mt-2">
                      <p className="text-sm text-slate-600">Defina os elementos da pesquisa para o tema <strong>"{currentScenario.title}"</strong>.</p>
                      <button onClick={() => setShowPicoTutorial(true)} className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline"><HelpCircle size={14}/> Como preencher?</button>
                  </div>
                  
                  <div className="space-y-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="flex items-center gap-2 text-xs font-bold text-blue-800 mb-1"><User size={12}/> P (População - Agregado)</label>
                            <input value={picoP} onChange={e=>setPicoP(e.target.value)} className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:ring-2 ring-blue-200 outline-none" placeholder="Ex: Municípios do Estado de SP..."/>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-blue-800 mb-1">I (Intervenção) ou E (Exposição)</label>
                                <input value={picoI} onChange={e=>setPicoI(e.target.value)} className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:ring-2 ring-blue-200 outline-none" placeholder="Ex: Alta urbanização..."/>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-blue-800 mb-1">C (Comparação)</label>
                                <input value={picoC} onChange={e=>setPicoC(e.target.value)} className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:ring-2 ring-blue-200 outline-none" placeholder="Ex: Baixa urbanização..."/>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-blue-800 mb-1">O (Desfecho/Outcome)</label>
                            <input value={picoO} onChange={e=>setPicoO(e.target.value)} className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:ring-2 ring-blue-200 outline-none" placeholder="Ex: Incidência de Dengue..."/>
                        </div>
                      </div>
                  </div>
                  {picoFeedback && (
                      <div className="mt-4 bg-red-50 border-l-4 border-red-500 text-red-800 p-4 rounded text-sm flex items-start gap-3">
                          <AlertTriangle className="shrink-0 mt-0.5" size={18}/>
                          <div>
                            <strong>Atenção:</strong> {picoFeedback}
                          </div>
                      </div>
                  )}
                  <button 
                    onClick={handlePICOSubmit} 
                    disabled={picoLoading || !picoP || !picoO}
                    className="mt-6 w-full bg-blue-600 disabled:bg-slate-300 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg flex justify-center items-center gap-2 text-lg"
                  >
                      {picoLoading ? "Analisando compatibilidade..." : "Validar Estratégia"} {picoLoading ? '' : <CheckCircle size={20}/>}
                  </button>
              </div>
          </div>
      )}

      {/* PICO Tutorial Modal */}
      {showPicoTutorial && (
          <div className="absolute inset-0 z-[70] bg-black/60 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl max-w-lg w-full p-6 animate-in zoom-in">
                  <div className="flex justify-between mb-4">
                      <h3 className="font-bold text-lg text-blue-900">Guia PICO vs PECO</h3>
                      <button onClick={() => setShowPicoTutorial(false)}><XCircle size={20} className="text-slate-400"/></button>
                  </div>
                  <div className="space-y-4 text-sm text-slate-700">
                      <p>Em estudos ecológicos (baseados em dados secundários), nós geralmente não fazemos uma intervenção clínica (dar remédio). Nós observamos uma <strong>EXPOSIÇÃO</strong>.</p>
                      <div className="bg-blue-50 p-3 rounded border border-blue-100">
                          <strong className="block mb-1 text-blue-800">Exemplo Correto (Ecológico):</strong>
                          <ul className="list-disc pl-4 space-y-1">
                              <li><strong>P:</strong> Municípios do Acre</li>
                              <li><strong>E (Exposição):</strong> Expostos à fumaça de queimadas</li>
                              <li><strong>C (Comparação):</strong> Não expostos (ou menos expostos)</li>
                              <li><strong>O (Desfecho):</strong> Internações por Asma</li>
                          </ul>
                      </div>
                      <div className="bg-red-50 p-3 rounded border border-red-100">
                          <strong className="block mb-1 text-red-800">Exemplo Errado (Clínico):</strong>
                          <p>Dar remédio X para Paciente Y. (Isso não se aplica aqui pois usamos dados agregados do DATASUS).</p>
                      </div>
                  </div>
                  <button onClick={() => setShowPicoTutorial(false)} className="w-full bg-slate-800 text-white py-2 rounded mt-6 font-bold">Entendi</button>
              </div>
          </div>
      )}

      {/* Taskbar */}
      <div className="h-12 bg-slate-900/95 backdrop-blur text-white flex items-center px-4 z-50 gap-2 shadow-[0_-2px_10px_rgba(0,0,0,0.5)]">
         <button onClick={() => setMenuOpen(!menuOpen)} className={`p-2 rounded transition-all ${menuOpen ? 'bg-white/20' : 'hover:bg-white/10'}`}><Monitor size={20}/></button>
         <div className="h-6 w-px bg-white/20 mx-2"></div>
         {(Object.values(windows) as WindowState[]).filter(w => w.isOpen).map(w => (
             <button key={w.id} onClick={() => toggleWindow(w.id)} className={`h-9 px-3 rounded text-xs font-medium flex items-center gap-2 transition-all border-b-2 ${activeAppId === w.id && !w.isMinimized ? 'bg-white/10 border-blue-400' : 'hover:bg-white/5 border-transparent text-slate-300'}`}>
                 <div className="w-4 h-4 bg-white rounded flex items-center justify-center text-slate-900 font-bold text-[8px]">
                    {w.id.charAt(0).toUpperCase()}
                 </div> 
                 <span className="max-w-[100px] truncate">{w.title}</span>
             </button>
         ))}
         <div className="flex-1"></div>
         <div className="flex items-center gap-3 text-xs font-medium text-slate-300 bg-white/5 px-3 py-1 rounded-full border border-white/10">
             <Award size={14} className="text-yellow-400"/>
             <span>XP: {xp}</span>
         </div>
         <div className="w-px h-6 bg-white/20 mx-2"></div>
         <div className="text-xs font-mono text-slate-300">{new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</div>
      </div>
      {/* Start Menu Logic ... (Unchanged) */}
      {menuOpen && (
          <div className="absolute bottom-14 left-2 w-72 bg-slate-800/95 backdrop-blur-md text-white rounded-lg shadow-2xl border border-white/20 z-[70] overflow-hidden animate-in slide-in-from-bottom-5">
              <div className="p-4 bg-slate-900 border-b border-white/10 flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center font-bold text-lg">{inputUser.charAt(0).toUpperCase()}</div>
                  <div>
                      <div className="font-bold text-sm">{inputUser || 'Aluno'}</div>
                      <div className="text-[10px] text-slate-400">Faculdade de Medicina</div>
                  </div>
              </div>
              <div className="p-2 space-y-1">
                  {[
                      {id: AppID.GUIDE, label: "ChatGPT"},
                      {id: AppID.EXPLORER, label: "Explorador de Arquivos"},
                      {id: AppID.BROWSER, label: "Piggle Chrome"},
                      {id: AppID.SHEET, label: "Pigxcel"},
                      {id: AppID.WORD, label: "Pigword"},
                      {id: AppID.SETTINGS, label: "Sobre o Sistema"},
                  ].map(item => (
                      <button key={item.id} onClick={() => toggleWindow(item.id as AppID)} className="w-full text-left p-2 hover:bg-white/10 rounded-md text-sm flex items-center gap-3 transition-colors">
                           <PlayCircle size={14} className="text-blue-400"/> {item.label}
                      </button>
                  ))}
              </div>
              <div className="border-t border-white/10 p-2 bg-slate-900/50">
                  <button onClick={handleRestart} className="w-full text-left p-2 hover:bg-red-500/20 hover:text-red-200 rounded-md text-sm flex items-center gap-3 text-slate-300 transition-colors">
                      <Power size={14}/> Desligar Sistema
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};

export default App;
