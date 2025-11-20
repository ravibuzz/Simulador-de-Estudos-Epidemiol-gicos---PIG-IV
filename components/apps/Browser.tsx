
import React, { useState, useEffect } from 'react';
import { Search, ArrowLeft, ArrowRight, RefreshCw, Download, Lock, Mail, Send, Paperclip, FileText, X, Globe, ShieldCheck, Inbox, BookOpen, Loader2, Info, Quote, ExternalLink, HelpCircle, CheckCircle, AlertCircle, Bookmark, BookmarkCheck, Gamepad2 } from 'lucide-react';
import { generateTabnetData, searchPubMed } from '../../services/geminiService';
import { TabnetData, ArticleHit, VirtualFile, Scenario, Email, GameStats } from '../../types';

interface BrowserProps {
  onSaveFile: (file: VirtualFile) => void;
  currentScenario: Scenario | null;
  onEmailSend: (attachmentId: string | null) => void;
  fileSystem: VirtualFile[];
  emails: Email[];
  onSaveReference: (article: ArticleHit) => void;
  savedReferences: ArticleHit[];
  onLogAction: (key: keyof GameStats) => void;
}

const EDUCATIONAL_EMAILS: Email[] = [
    {
        id: 'edu1',
        from: 'Comitê de Ética (CEP)',
        subject: 'Pendência: Termo de Consentimento Livre e Esclarecido?',
        body: 'Prezado pesquisador, notamos que seu estudo não possui TCLE. Sendo um estudo ecológico com dados secundários de domínio público, você acha que isso é necessário? (Responda para si mesmo: Não, pois não há identificação de participantes).',
        read: false,
        date: new Date(Date.now() - 3600000)
    },
    {
        id: 'edu2',
        from: 'Newsletter Biblioteca',
        subject: 'Dica: Como usar o Qualis Capes?',
        body: 'O Qualis é o sistema de classificação de periódicos. Para sua pesquisa ser relevante, busque artigos em revistas A1, A2 ou B1. Evite revistas predatórias.',
        read: false,
        date: new Date(Date.now() - 86400000)
    },
    {
        id: 'edu3',
        from: 'Monitoria PIG IV',
        subject: 'IMPORTANTE: Descritores DeCS',
        body: 'Ao buscar no PubMed ou BVS, use sempre os Descritores em Ciências da Saúde (DeCS/MeSH). Ex: Use "Dengue" E "Urbanization", não termos soltos.',
        read: false,
        date: new Date(Date.now() - 172800000)
    }
];

export const Browser: React.FC<BrowserProps> = ({ onSaveFile, currentScenario, onEmailSend, fileSystem, emails, onSaveReference, savedReferences, onLogAction }) => {
  const [history, setHistory] = useState<string[]>(['home']);
  const [historyIndex, setHistoryIndex] = useState(0);
  
  const [inputUrl, setInputUrl] = useState<string>('https://piggle.com');
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Tabnet
  const [tabnetStep, setTabnetStep] = useState<'system_select' | 'config' | 'result'>('system_select');
  const [selectedSystem, setSelectedSystem] = useState('');
  const [disease, setDisease] = useState(currentScenario ? currentScenario.recommendedKeywords[0] : 'Dengue');
  const [region, setRegion] = useState('Estado de São Paulo');
  const [rowVar, setRowVar] = useState('Município');
  const [colVar, setColVar] = useState('Ano');
  const [generatedData, setGeneratedData] = useState<TabnetData | null>(null);

  // PubMed
  const [searchQuery, setSearchQuery] = useState('');
  const [articles, setArticles] = useState<ArticleHit[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<ArticleHit | null>(null);
  const [showAbntModal, setShowAbntModal] = useState(false);
  const [showSearchTips, setShowSearchTips] = useState(false);
  const [showSearchError, setShowSearchError] = useState(false);
  const [verifiedArticles, setVerifiedArticles] = useState<string[]>([]);
  
  // ABNT Logic
  const [abntSelectedIdx, setAbntSelectedIdx] = useState<number | null>(null); 
  const [abntResult, setAbntResult] = useState<'correct' | 'incorrect' | null>(null);

  // Mail
  const [mailView, setMailView] = useState<'inbox' | 'compose'>('inbox');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [attachment, setAttachment] = useState<VirtualFile | null>(null);
  const [showAttachModal, setShowAttachModal] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [allEmails, setAllEmails] = useState<Email[]>([...EDUCATIONAL_EMAILS, ...emails]);

  useEffect(() => {
      setAllEmails([...EDUCATIONAL_EMAILS, ...emails]);
  }, [emails]);

  const getUrlForState = (state: string) => {
      if(state === 'home') return 'https://piggle.com';
      if(state === 'datasus') return 'https://datasus.saude.gov.br/tabnet';
      if(state === 'pubmed') return 'https://pubmed.ncbi.nlm.nih.gov';
      if(state === 'mail') return 'https://webmail.pig4.med.br';
      return state;
  }

  const navigate = (target: string, newHistory = true) => {
    setIsLoading(true);
    setGeneratedData(null);
    setSelectedArticle(null);
    
    if (newHistory) {
        const newStack = history.slice(0, historyIndex + 1);
        newStack.push(target);
        setHistory(newStack);
        setHistoryIndex(newStack.length - 1);
    }
    
    setTimeout(() => {
        if (target.includes('datasus')) {
            setTabnetStep('system_select');
        }
        else if (target.includes('mail')) {
            setMailView('inbox');
        }
        
        setInputUrl(getUrlForState(target));
        setIsLoading(false);
    }, 600);
  };

  const handleBack = () => {
      if (historyIndex > 0) {
          setHistoryIndex(prev => prev - 1);
          const prevPage = history[historyIndex - 1];
          setIsLoading(true);
          setTimeout(() => {
            if (prevPage.includes('datasus')) setTabnetStep('system_select');
            setInputUrl(getUrlForState(prevPage));
            setIsLoading(false);
          }, 300);
      }
  };

  const handleForward = () => {
      if (historyIndex < history.length - 1) {
          setHistoryIndex(prev => prev + 1);
           const nextPage = history[historyIndex + 1];
           setIsLoading(true);
           setTimeout(() => {
               setInputUrl(getUrlForState(nextPage));
               setIsLoading(false);
           }, 300);
      }
  };

  const handleTabnetGenerate = async () => {
    setIsLoading(true);
    try {
      const data = await generateTabnetData(disease, region, rowVar, colVar, selectedSystem);
      setGeneratedData(data);
      setTabnetStep('result');
    } catch (e) {
      alert("Erro ao conectar com o servidor DATASUS.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchPubMed = async () => {
      const upperQuery = searchQuery.toUpperCase();
      
      // Easter Eggs
      if (['THALES', 'THEO', 'LEONARDO', 'T7A', 'GOD MODE'].some(k => upperQuery.includes(k))) {
          alert("Easter Egg Found: Dev Tools Activated (Just Kidding, but thanks for the credits!)");
      }

      if (!searchQuery.match(/\b(AND|OR|NOT)\b/)) {
          setShowSearchError(true);
          onLogAction('badSearchQueries');
          return;
      }

      setIsLoading(true);
      const results = await searchPubMed(searchQuery);
      setArticles(results);
      setIsLoading(false);
  };

  const handleDownloadData = () => {
      if(!generatedData) return;
      setIsDownloading(true);
      setTimeout(() => {
        const newFile: VirtualFile = {
            id: Date.now().toString(),
            name: `${selectedSystem}_${disease.replace(/\s/g,'_')}.csv`,
            type: 'csv',
            folder: 'downloads',
            content: generatedData,
            createdAt: new Date()
        };
        onSaveFile(newFile);
        setIsDownloading(false);
      }, 2000);
  };

  const handleChecklistSubmit = () => {
      setShowChecklist(false);
      if (!attachment) {
          alert("Você precisa anexar o seu Artigo (.doc) antes de enviar.");
          return;
      }
      onEmailSend(attachment.id);
      setMailView('inbox');
      setEmailBody('');
      setEmailSubject('');
      setAttachment(null);
  };

  const handleAttach = (file: VirtualFile) => {
      if(file.type === 'doc') {
          setAttachment(file);
          setShowAttachModal(false);
      } else {
          alert("Por favor, anexe apenas o arquivo .doc do manuscrito.");
      }
  };

  const checkABNT = () => {
      if (abntSelectedIdx === 1) {
          setAbntResult('correct');
          if (selectedArticle) {
              setVerifiedArticles(prev => [...prev, selectedArticle.id]);
          }
      } else {
          setAbntResult('incorrect');
      }
  };

  const toggleSaveArticle = (article: ArticleHit) => {
      if (!verifiedArticles.includes(article.id) && !isSaved(article.id)) {
          alert("Você precisa validar a referência ABNT antes de salvar este artigo na biblioteca.");
          return;
      }
      onSaveReference(article);
  };

  const isSaved = (id: string) => savedReferences.some(r => r.id === id);

  // Render Logic (Same as before but with updated PubMed Save button)
  // ... (Tabnet Render - Unchanged)
  const renderTabnet = () => (
    <div className="h-full bg-[#e6e6e6] font-sans text-sm flex flex-col">
        {/* ... Existing TabNet Code ... */}
        <div className="bg-[#005a9c] text-white px-4 py-2 flex justify-between items-center shadow-md border-b-4 border-[#fcbf00]">
            <div className="flex items-center gap-2">
                <ShieldCheck size={20}/>
                <span className="font-bold text-lg tracking-wide font-serif">DATASUS</span>
            </div>
            <div className="text-xs font-mono text-white/80">TABNET v.3.02</div>
        </div>
        <div className="p-4 flex-1 overflow-auto bg-[#dcdcdc]">
            {tabnetStep === 'system_select' && (
                <div className="max-w-4xl mx-auto bg-white border-2 border-slate-500 shadow-md p-8">
                    <h2 className="text-blue-900 font-bold text-xl mb-6 border-b-2 border-blue-900 pb-2 font-serif">Informações de Saúde (TABNET)</h2>
                    <div className="grid gap-4 grid-cols-1">
                        <p className="text-slate-800 mb-2 font-bold bg-slate-100 p-2 border border-slate-300">Selecione o grupo de informações:</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <button onClick={() => {setSelectedSystem('SIM'); setTabnetStep('config')}} className="text-left p-4 border border-slate-400 hover:bg-blue-50 hover:border-blue-600 transition-colors flex items-start gap-4 group bg-white shadow-sm">
                                <div>
                                    <div className="font-bold text-blue-800 group-hover:underline text-md">Estatísticas Vitais - Mortalidade (SIM)</div>
                                </div>
                            </button>
                            <button onClick={() => {setSelectedSystem('SINASC'); setTabnetStep('config')}} className="text-left p-4 border border-slate-400 hover:bg-blue-50 hover:border-blue-600 transition-colors flex items-start gap-4 group bg-white shadow-sm">
                                <div>
                                    <div className="font-bold text-blue-800 group-hover:underline text-md">Nascidos Vivos (SINASC)</div>
                                </div>
                            </button>
                        </div>
                        <button onClick={() => {setSelectedSystem('SINAN'); setTabnetStep('config')}} className="text-left p-4 border border-slate-400 hover:bg-blue-50 hover:border-blue-600 transition-colors flex items-start gap-4 group bg-white shadow-sm">
                            <div>
                                <div className="font-bold text-blue-800 group-hover:underline text-md">Agravos de Notificação (SINAN)</div>
                            </div>
                        </button>
                         <button onClick={() => {setSelectedSystem('SIH'); setTabnetStep('config')}} className="text-left p-4 border border-slate-400 hover:bg-blue-50 hover:border-blue-600 transition-colors flex items-start gap-4 group bg-white shadow-sm">
                            <div>
                                <div className="font-bold text-blue-800 group-hover:underline text-md">Morbidade Hospitalar (SIH/SUS)</div>
                            </div>
                        </button>
                    </div>
                </div>
            )}
             {tabnetStep === 'config' && (
                 <div className="max-w-5xl mx-auto bg-white border border-slate-400 shadow-md flex flex-col h-full">
                    <div className="bg-slate-200 px-4 py-1 border-b border-slate-400 text-xs flex gap-2 items-center">
                         <button className="text-blue-800 font-bold hover:underline" onClick={() => setTabnetStep('system_select')}>Início</button> 
                         <span className="text-slate-500">&gt;</span>
                         <span className="text-slate-700 font-bold uppercase">{selectedSystem}</span>
                    </div>
                    <div className="flex flex-1 bg-slate-100">
                        <div className="w-72 border-r border-slate-300 p-4 space-y-6 text-xs">
                            <div className="bg-white border border-slate-300 p-2">
                                <div className="font-bold text-slate-800 mb-2 bg-slate-200 p-1">Linha (X)</div>
                                <div className="space-y-1">
                                    <label className="flex items-center gap-2"><input type="radio" checked={rowVar === 'Município'} onChange={() => setRowVar('Município')} /> Município</label>
                                    <label className="flex items-center gap-2"><input type="radio" checked={rowVar === 'Ano'} onChange={() => setRowVar('Ano')} /> Ano do Evento</label>
                                </div>
                            </div>
                            <div className="bg-white border border-slate-300 p-2">
                                <div className="font-bold text-slate-800 mb-2 bg-slate-200 p-1">Coluna (Y)</div>
                                <div className="space-y-1">
                                    <label className="flex items-center gap-2"><input type="radio" checked={colVar === 'Ano'} onChange={() => setColVar('Ano')} /> Ano do Evento</label>
                                    <label className="flex items-center gap-2"><input type="radio" checked={colVar === 'Sexo'} onChange={() => setColVar('Sexo')} /> Sexo</label>
                                </div>
                            </div>
                            <div className="bg-white border border-slate-300 p-2">
                                <div className="font-bold text-slate-800 mb-2 bg-slate-200 p-1">Conteúdo</div>
                                <select value={disease} onChange={(e) => setDisease(e.target.value)} className="w-full border border-slate-400 rounded-none px-1 py-1">
                                    <option value="Dengue">Dengue (Casos Confirmados)</option>
                                    <option value="Tuberculose">Tuberculose</option>
                                    <option value="AIDS">AIDS</option>
                                    <option value="Hanseníase">Hanseníase</option>
                                    <option value="Mortalidade Infantil">Óbitos Infantis</option>
                                    <option value="Mortalidade Geral">Óbitos Gerais</option>
                                    <option value="Internações por Asma">Internações (Asma)</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex-1 p-8 bg-white flex flex-col items-center justify-center border-l border-slate-300">
                             <h3 className="text-xl font-serif text-slate-600 mb-4 border-b-2 border-slate-200 pb-2 px-10">Filtros da Pesquisa</h3>
                            <div className="bg-yellow-50 border border-yellow-200 p-4 mb-8 text-xs text-yellow-800 max-w-md text-center shadow-sm">
                                <strong>Abrangência Geográfica:</strong> {region}
                            </div>
                            <button onClick={handleTabnetGenerate} className="bg-slate-100 border-2 border-slate-300 px-8 py-2 text-sm font-bold text-slate-700 hover:bg-slate-200 hover:border-slate-400 active:border-slate-500 shadow-sm active:shadow-inner transition-all">
                                MOSTRAR DADOS
                            </button>
                        </div>
                    </div>
                 </div>
            )}
            {tabnetStep === 'result' && generatedData && (
                 <div className="max-w-5xl mx-auto bg-white border border-slate-400 shadow-sm flex flex-col h-full">
                    <div className="bg-slate-200 px-4 py-1 border-b border-slate-300 text-xs flex justify-between items-center">
                         <span className="text-blue-800 font-bold cursor-pointer hover:underline" onClick={() => setTabnetStep('config')}>&lt; Voltar para Seleção</span>
                         <span className="font-bold text-slate-700">{generatedData.title}</span>
                    </div>
                    <div className="p-4 overflow-auto bg-white font-mono text-xs border-b border-slate-300">
                         <table className="w-full border-collapse border-2 border-slate-600">
                                <thead>
                                    <tr className="bg-slate-300 text-slate-800">
                                        <th className="border border-slate-500 p-2 text-left">{rowVar}</th>
                                        {generatedData.columns.map(c => <th key={c} className="border border-slate-500 p-2 text-right">{c}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {generatedData.rows.map((r, i) => (
                                        <tr key={i} className="even:bg-slate-100 hover:bg-yellow-50">
                                            <td className="border border-slate-400 p-1 px-2 font-bold">{r.label}</td>
                                            {r.values.map((v, j) => <td key={j} className="border border-slate-400 p-1 px-2 text-right">{v}</td>)}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                    </div>
                    <div className="p-4 bg-slate-100 flex justify-between items-center">
                         <div className="text-[10px] text-slate-500">
                            Fonte: {generatedData.source}<br/>
                            Data da consulta: {new Date().toLocaleDateString()}
                         </div>
                         <button onClick={handleDownloadData} disabled={isDownloading} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-400 hover:bg-slate-50 text-xs font-bold rounded shadow-sm disabled:opacity-50">
                             {isDownloading ? <Loader2 className="animate-spin" size={14}/> : <Download size={14} className="text-green-600" />} 
                             {isDownloading ? "Processando..." : "Copiar para .CSV"}
                         </button>
                    </div>
                 </div>
            )}
        </div>
         {isDownloading && (
            <div className="absolute bottom-4 right-4 bg-white border border-slate-300 shadow-xl p-4 rounded-lg flex items-center gap-3 w-80 animate-in slide-in-from-bottom-10 z-50">
                <div className="bg-green-100 p-2 rounded-full">
                    <Download className="text-green-600 animate-bounce" size={20}/>
                </div>
                <div className="flex-1">
                    <div className="text-sm font-bold text-slate-800">Baixando arquivo...</div>
                    <div className="text-xs text-slate-500">{selectedSystem}_{disease.substring(0,10)}.csv</div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                        <div className="bg-green-500 h-full animate-[shimmer_1.5s_infinite] w-1/2"></div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );

  const renderPubMed = () => (
    <div className="h-full bg-white flex flex-col font-sans relative">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-1">
                <span className="font-serif font-bold text-2xl text-[#003366]">PubMed</span>
                <span className="text-xs font-light text-slate-400">.gov</span>
            </div>
            <div className="text-xs text-slate-500">National Library of Medicine</div>
        </div>

        {/* Search Bar Area */}
        <div className="bg-[#f1f1f1] p-8 border-b border-slate-300">
            <div className="max-w-4xl mx-auto">
                <div className="flex shadow-sm">
                    <input 
                        className="flex-1 px-4 py-3 text-slate-900 outline-none border border-slate-300 border-r-0 rounded-l"
                        placeholder="Search PubMed (Use AND, OR, NOT)"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearchPubMed()}
                    />
                    <button className="bg-[#005a9c] text-white px-8 py-3 font-bold rounded-r hover:bg-[#004a80] flex items-center gap-2" onClick={handleSearchPubMed}>
                        <Search size={18}/> Search
                    </button>
                </div>
                <div className="mt-2 text-[10px] text-slate-500 text-center">
                    ⚠️ Operadores Booleanos devem estar em <strong>CAIXA ALTA</strong> (Ex: AND, OR, NOT).
                </div>
                <div className="flex justify-between mt-2">
                    <div className="text-xs text-[#005a9c] hover:underline cursor-pointer flex items-center gap-1">
                        <span className="font-bold">Advanced Search</span>
                    </div>
                    <button onClick={() => setShowSearchTips(true)} className="text-xs font-bold text-slate-600 flex items-center gap-1 hover:text-blue-600">
                        <HelpCircle size={14}/> Estratégias de Busca
                    </button>
                </div>
            </div>
        </div>

        <div className="flex-1 overflow-auto bg-white p-6">
             {selectedArticle ? (
                <div className="max-w-4xl mx-auto animate-in fade-in">
                    <button onClick={() => setSelectedArticle(null)} className="text-[#005a9c] text-sm hover:underline mb-6 flex items-center gap-1"><ArrowLeft size={14}/> Back to results</button>
                    
                    <div className="flex gap-4 items-start">
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold text-slate-900 mb-3 leading-tight">{selectedArticle.title}</h1>
                            <div className="text-sm text-slate-600 mb-4">{selectedArticle.authors}</div>
                            <div className="bg-slate-50 border border-slate-200 p-3 text-sm mb-6 rounded inline-block">
                                <span className="font-bold text-slate-700">{selectedArticle.journal}</span>. {selectedArticle.year}. <span className="text-slate-500">doi: 10.1016/j.sim.2023.01</span>
                            </div>
                            <h3 className="font-bold text-slate-800 uppercase text-sm mb-2 border-b pb-1">Abstract</h3>
                            <p className="text-slate-800 leading-relaxed text-justify mb-6 text-sm">{selectedArticle.abstract}</p>
                        </div>
                        <div className="w-64 space-y-3">
                             {/* SAVE REFERENCE BUTTON */}
                             <button 
                                onClick={() => toggleSaveArticle(selectedArticle)} 
                                disabled={isSaved(selectedArticle.id) && true}
                                className={`w-full flex items-center justify-center gap-2 px-3 py-3 border rounded shadow-sm text-sm font-bold transition-all 
                                    ${isSaved(selectedArticle.id) ? 'bg-green-50 border-green-500 text-green-700' : verifiedArticles.includes(selectedArticle.id) ? 'bg-blue-600 border-transparent text-white hover:bg-blue-700' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
                                `}
                            >
                                {isSaved(selectedArticle.id) ? <BookmarkCheck size={16}/> : verifiedArticles.includes(selectedArticle.id) ? <Bookmark size={16}/> : <Lock size={14}/>}
                                {isSaved(selectedArticle.id) ? "Salvo na Biblioteca" : "Salvar na Biblioteca"}
                            </button>
                            
                            <div className="border border-slate-200 rounded p-3 shadow-sm">
                                <div className="text-[10px] text-slate-400 uppercase font-bold mb-2">Actions</div>
                                <button onClick={() => {setShowAbntModal(true); setAbntResult(null); setAbntSelectedIdx(null);}} className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-white border border-blue-500 text-blue-600 rounded hover:bg-blue-50 text-sm font-bold transition-colors">
                                    <Quote size={14}/> Cite (ABNT)
                                </button>
                                {!verifiedArticles.includes(selectedArticle.id) && !isSaved(selectedArticle.id) && (
                                    <div className="text-[10px] text-orange-600 mt-2 text-center leading-tight">
                                        * Você deve citar (ABNT) antes de salvar.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="max-w-4xl mx-auto">
                    {articles.length > 0 && <div className="text-sm text-slate-500 mb-4">{articles.length} results</div>}
                     {articles.map((art, idx) => (
                        <div key={art.id} className="border-b border-slate-100 pb-6 mb-6 last:border-0">
                            <span className="text-xs text-slate-400 mb-1 block">{idx + 1}. {art.journal}</span>
                            <a onClick={() => setSelectedArticle(art)} className="text-[#005a9c] font-bold text-lg hover:underline cursor-pointer block mb-2 leading-snug">{art.title}</a>
                            <div className="text-sm text-slate-600 mb-2">{art.authors}</div>
                            <div className="flex items-center gap-2">
                                <div className="text-xs text-slate-500 line-clamp-2 flex-1">{art.abstract}</div>
                                {isSaved(art.id) && <BookmarkCheck size={16} className="text-green-600" />}
                            </div>
                        </div>
                    ))}
                    {articles.length === 0 && !isLoading && (
                        <div className="text-center text-slate-400 mt-10">
                            <BookOpen size={48} className="mx-auto mb-4 opacity-20"/>
                            <p>Enter keywords like "Dengue AND Brazil" to find papers.</p>
                        </div>
                    )}
                </div>
            )}
        </div>

        {showSearchError && (
            <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border-l-8 border-red-500 animate-in shake">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold text-lg text-red-800 flex items-center gap-2"><AlertCircle/> Busca Inadequada</h3>
                    </div>
                    <div className="space-y-3 text-sm text-slate-700">
                        <p>Para realizar uma busca científica de qualidade, você <strong>NÃO</strong> pode digitar uma frase solta ou apenas palavras.</p>
                        <p>Você deve usar <strong>Operadores Booleanos</strong> para conectar os conceitos:</p>
                        <ul className="bg-red-50 p-3 rounded space-y-1 text-red-900 font-mono text-xs">
                            <li>"Dengue Brazil" -> ❌ ERRADO</li>
                            <li>"Dengue <strong>AND</strong> Brazil" -> ✅ CORRETO</li>
                        </ul>
                        <p className="text-xs text-slate-500 italic">O sistema bloqueou sua busca para garantir o aprendizado.</p>
                    </div>
                    <button onClick={() => setShowSearchError(false)} className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded mt-6 font-bold shadow-lg">Entendi, vou corrigir</button>
                </div>
            </div>
        )}

        {showSearchTips && (
            <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 animate-in zoom-in">
                    <div className="flex justify-between items-center mb-4 border-b pb-2">
                        <h3 className="font-bold text-lg text-blue-900">Academia de Busca Científica</h3>
                        <button onClick={() => setShowSearchTips(false)}><X size={20}/></button>
                    </div>
                    <div className="space-y-4 text-sm text-slate-700">
                        <div className="p-3 bg-blue-50 rounded border border-blue-100">
                            <strong className="text-blue-800 block mb-1">Operadores Booleanos (AND, OR, NOT)</strong>
                            <ul className="list-disc pl-4 space-y-1">
                                <li><strong>AND:</strong> Interseção. Ex: "Dengue AND Brazil" (Retorna artigos com ambos).</li>
                                <li><strong>OR:</strong> União. Ex: "Dengue OR Zika" (Retorna qualquer um dos dois).</li>
                                <li><strong>NOT:</strong> Exclusão. Ex: "Dengue NOT Vaccine" (Remove artigos sobre vacina).</li>
                            </ul>
                        </div>
                        <div className="p-3 bg-yellow-50 rounded border border-yellow-100">
                            <strong className="text-yellow-800 block mb-1">Aspas e Truncagem</strong>
                            <ul className="list-disc pl-4 space-y-1">
                                <li><strong>" ":</strong> Busca termo exato. Ex: "Infant Mortality".</li>
                                <li><strong>*:</strong> Busca variações. Ex: Child* (Encontra Child, Children, Childhood).</li>
                            </ul>
                        </div>
                    </div>
                    <button onClick={() => setShowSearchTips(false)} className="w-full bg-slate-800 text-white py-2 rounded mt-6 font-bold">Entendi!</button>
                </div>
            </div>
        )}

        {showAbntModal && selectedArticle && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
                <div className="bg-white p-8 rounded-lg shadow-2xl max-w-lg w-full animate-in zoom-in duration-200">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2"><Quote className="text-blue-500"/> Desafio ABNT</h3>
                        <button onClick={() => setShowAbntModal(false)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                    </div>
                    
                    {!abntResult ? (
                        <>
                            <p className="text-sm mb-4 text-slate-600">Selecione a formatação correta para citar este artigo nas referências bibliográficas:</p>
                            <div className="space-y-3">
                                <button 
                                    onClick={() => setAbntSelectedIdx(0)} 
                                    className={`w-full text-left text-xs p-4 border rounded transition-all ${abntSelectedIdx === 0 ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-slate-200 hover:bg-slate-50'}`}
                                >
                                    <strong>{selectedArticle.title}</strong>. {selectedArticle.authors}. {selectedArticle.journal}, {selectedArticle.year}.
                                </button>
                                <button 
                                    onClick={() => setAbntSelectedIdx(1)} 
                                    className={`w-full text-left text-xs p-4 border rounded transition-all ${abntSelectedIdx === 1 ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-slate-200 hover:bg-slate-50'}`}
                                >
                                    {selectedArticle.authors.toUpperCase()}. {selectedArticle.title}. <strong>{selectedArticle.journal}</strong>, {selectedArticle.year}.
                                </button>
                                <button 
                                    onClick={() => setAbntSelectedIdx(2)} 
                                    className={`w-full text-left text-xs p-4 border rounded transition-all ${abntSelectedIdx === 2 ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-slate-200 hover:bg-slate-50'}`}
                                >
                                    {selectedArticle.authors}. "{selectedArticle.title}". {selectedArticle.journal}, {selectedArticle.year}.
                                </button>
                            </div>
                            <button onClick={checkABNT} disabled={abntSelectedIdx === null} className="w-full mt-6 bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 disabled:opacity-50">Confirmar Resposta</button>
                        </>
                    ) : (
                        <div className="text-center py-6">
                             <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${abntResult === 'correct' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                 {abntResult === 'correct' ? <CheckCircle size={32}/> : <AlertCircle size={32}/>}
                             </div>
                             <h4 className={`font-bold text-xl mb-2 ${abntResult === 'correct' ? 'text-green-800' : 'text-red-800'}`}>
                                 {abntResult === 'correct' ? 'Resposta Correta!' : 'Incorreto'}
                             </h4>
                             <p className="text-sm text-slate-600 mb-6">
                                 {abntResult === 'correct' 
                                    ? "Pela norma ABNT NBR 6023, o título do periódico (revista) deve ser destacado em negrito, e os autores em caixa alta." 
                                    : "Pela norma ABNT, o destaque (negrito) vai no título da REVISTA, não do artigo. E os autores devem estar em caixa alta."}
                             </p>
                             <button onClick={() => setShowAbntModal(false)} className="px-6 py-2 bg-slate-800 text-white rounded font-bold">Concluir</button>
                        </div>
                    )}
                </div>
            </div>
        )}
    </div>
  );
  
  // ... (Mail Render - Unchanged)
  const renderMail = () => (
      <div className="flex h-full bg-white font-sans">
          {/* ... same mail code ... */}
          <div className="w-64 bg-[#f3f4f6] border-r border-slate-200 flex flex-col">
              <div className="p-4">
                   <button onClick={() => setMailView('compose')} className="w-full bg-[#0078d4] text-white py-2 rounded-sm shadow hover:bg-[#106ebe] flex items-center justify-center gap-2 font-semibold text-sm">
                      <Send size={14} /> Nova Mensagem
                  </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                  <div className="px-4 py-2 text-xs font-bold text-slate-500 uppercase">Favoritos</div>
                  <div onClick={() => setMailView('inbox')} className={`px-4 py-2 cursor-pointer flex justify-between items-center text-sm ${mailView === 'inbox' ? 'bg-white text-[#0078d4] font-semibold border-l-4 border-[#0078d4]' : 'text-slate-700 hover:bg-slate-200'}`}>
                      <span className="flex items-center gap-2"><Inbox size={16}/> Caixa de Entrada</span>
                      <span className="text-[#0078d4] text-xs font-bold">{allEmails.filter(e => !e.read).length}</span>
                  </div>
              </div>
          </div>

          {mailView === 'inbox' ? (
              <div className="flex-1 bg-white p-0 overflow-y-auto">
                   <div className="p-4 border-b text-xl font-bold text-slate-800">Caixa de Entrada</div>
                   {allEmails.map(email => (
                      <div key={email.id} className={`border-b border-slate-100 p-4 hover:bg-slate-50 cursor-pointer group ${!email.read ? 'bg-blue-50/30' : ''}`}>
                          <div className="flex justify-between mb-1">
                              <span className={`text-sm text-slate-800 ${!email.read ? 'font-bold' : ''}`}>{email.from}</span>
                              <span className="text-xs text-slate-400">{email.date.toLocaleDateString()}</span>
                          </div>
                          <div className={`text-sm text-[#0078d4] mb-1 ${!email.read ? 'font-semibold' : ''}`}>{email.subject}</div>
                          <div className="text-sm text-slate-500 line-clamp-2">{email.body}</div>
                          {email.hasAction && (
                              <button onClick={() => onEmailSend('BANNER_TRIGGER')} className="mt-3 text-xs bg-green-600 text-white px-4 py-2 rounded font-bold hover:bg-green-700 shadow-sm animate-pulse">
                                  VER PARECER FINAL
                              </button>
                          )}
                      </div>
                   ))}
              </div>
          ) : (
              <div className="flex-1 flex flex-col bg-white">
                  {/* ... compose view ... */}
                  <div className="border-b p-3 flex gap-2 items-center">
                      <span className="text-slate-500 text-sm w-12 text-right">Para:</span>
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-sm border border-slate-200 text-slate-700">orientador@pig4.med.br</span>
                  </div>
                  <div className="border-b p-3 flex gap-2 items-center">
                      <span className="text-slate-500 text-sm w-12 text-right">Assunto:</span>
                      <input value={emailSubject} onChange={e => setEmailSubject(e.target.value)} className="flex-1 outline-none text-sm font-bold text-slate-800 placeholder-slate-400" placeholder="Adicione um assunto" />
                  </div>
                  <textarea value={emailBody} onChange={e => setEmailBody(e.target.value)} className="flex-1 resize-none p-4 outline-none text-sm font-sans text-slate-800" placeholder="Prezado orientador..."></textarea>
                  
                  {attachment && (
                      <div className="m-4 p-3 bg-blue-50 border border-blue-100 rounded flex items-center justify-between text-sm text-blue-800">
                          <div className="flex items-center gap-2">
                              <FileText size={16}/> {attachment.name}
                          </div>
                          <button onClick={() => setAttachment(null)}><X size={14}/></button>
                      </div>
                  )}

                  <div className="p-4 border-t bg-slate-50 flex justify-between items-center">
                      <button onClick={() => setShowAttachModal(true)} className="text-slate-600 hover:text-blue-600 flex items-center gap-1 text-sm font-semibold"><Paperclip size={16}/> Anexar Arquivo</button>
                      <button onClick={() => setShowChecklist(true)} className="bg-[#0078d4] text-white px-6 py-2 rounded shadow hover:bg-[#106ebe] font-bold text-sm flex items-center gap-2">Enviar <Send size={12}/></button>
                  </div>
              </div>
          )}
          {showAttachModal && (
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-20">
                  <div className="bg-white rounded shadow-xl w-96">
                      <div className="p-3 border-b font-bold text-slate-700 bg-slate-50">Selecionar Arquivo</div>
                      <div className="p-2 max-h-60 overflow-auto">
                          {fileSystem.filter(f => f.folder === 'documents').length === 0 && (
                              <div className="p-4 text-center text-slate-400 text-sm">Nenhum documento encontrado.</div>
                          )}
                          {fileSystem.filter(f => f.folder === 'documents').map(f => (
                              <div key={f.id} onClick={() => handleAttach(f)} className="p-2 hover:bg-blue-50 cursor-pointer flex items-center gap-2 text-sm rounded">
                                  <FileText size={16} className="text-blue-600"/> {f.name}
                              </div>
                          ))}
                      </div>
                      <div className="p-2 border-t flex justify-end"><button onClick={() => setShowAttachModal(false)} className="text-xs text-slate-500 hover:text-red-500 px-2 py-1">Cancelar</button></div>
                  </div>
              </div>
          )}

          {showChecklist && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-30 backdrop-blur-sm">
                  <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border-t-4 border-yellow-500">
                      <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2"><HelpCircle className="text-yellow-500"/> Checklist de Envio</h3>
                      <div className="space-y-3 mb-6">
                          <label className="flex items-center gap-3 p-3 border rounded hover:bg-slate-50 cursor-pointer">
                              <input type="checkbox" className="w-4 h-4 accent-blue-600"/>
                              <span className="text-sm text-slate-700">Anexei o manuscrito final em .doc?</span>
                          </label>
                          <label className="flex items-center gap-3 p-3 border rounded hover:bg-slate-50 cursor-pointer">
                              <input type="checkbox" className="w-4 h-4 accent-blue-600"/>
                              <span className="text-sm text-slate-700">Escrevi um assunto claro e profissional?</span>
                          </label>
                          <label className="flex items-center gap-3 p-3 border rounded hover:bg-slate-50 cursor-pointer">
                              <input type="checkbox" className="w-4 h-4 accent-blue-600"/>
                              <span className="text-sm text-slate-700">Revisei se o artigo contém PICO e Referências?</span>
                          </label>
                      </div>
                      <div className="flex gap-3">
                          <button onClick={() => setShowChecklist(false)} className="flex-1 py-2 text-slate-500 font-bold text-sm">Revisar</button>
                          <button onClick={handleChecklistSubmit} className="flex-1 bg-green-600 text-white py-2 rounded font-bold text-sm hover:bg-green-700 shadow">Confirmar Envio</button>
                      </div>
                  </div>
              </div>
          )}
      </div>
  );

  const renderHome = () => (
      <div className="bg-slate-100 h-full flex flex-col items-center justify-center">
          <div className="text-5xl font-bold text-slate-300 mb-10 flex items-center gap-4 select-none">
              <Globe size={64} /> Piggle Chrome
          </div>
          <div className="flex gap-8">
             <div onClick={() => navigate('datasus')} className="w-36 h-36 bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col items-center justify-center gap-3 group border border-slate-200">
                  <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-2xl group-hover:scale-110 transition-transform">D</div>
                  <span className="text-sm font-bold text-slate-600">DATASUS</span>
             </div>
             <div onClick={() => navigate('pubmed')} className="w-36 h-36 bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col items-center justify-center gap-3 group border border-slate-200">
                  <div className="w-16 h-16 rounded-full bg-slate-800 text-white flex items-center justify-center font-serif font-bold text-2xl group-hover:scale-110 transition-transform">P</div>
                  <span className="text-sm font-bold text-slate-600">PubMed</span>
             </div>
             <div onClick={() => navigate('mail')} className="w-36 h-36 bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col items-center justify-center gap-3 group border border-slate-200 relative">
                  {allEmails.some(e => !e.read) && <div className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full"></div>}
                  <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-2xl group-hover:scale-110 transition-transform"><Mail size={32}/></div>
                  <span className="text-sm font-bold text-slate-600">Webmail</span>
             </div>
          </div>
      </div>
  );

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="h-10 bg-slate-100 flex items-center px-3 gap-3 border-b border-slate-300 shadow-sm z-20">
        <div className="flex gap-2">
             <button onClick={handleBack} disabled={historyIndex <= 0} className="p-1.5 hover:bg-slate-200 rounded cursor-pointer text-slate-600 disabled:opacity-30"><ArrowLeft size={16}/></button>
             <button onClick={handleForward} disabled={historyIndex >= history.length - 1} className="p-1.5 hover:bg-slate-200 rounded cursor-pointer text-slate-600 disabled:opacity-30"><ArrowRight size={16}/></button>
             <button onClick={() => navigate(history[historyIndex], false)} className="p-1.5 hover:bg-slate-200 rounded cursor-pointer text-slate-600"><RefreshCw size={14}/></button>
        </div>
        <div className="flex-1 bg-white h-7 rounded-full flex items-center px-3 text-xs text-slate-600 border border-slate-300 shadow-inner focus-within:ring-2 ring-blue-200 transition-all">
            <Lock size={10} className="mr-2 text-green-600"/> 
            <input value={inputUrl} readOnly className="flex-1 outline-none text-slate-700 cursor-default"/>
        </div>
      </div>
      <div className="flex-1 overflow-hidden relative">
           {isLoading && (
               <div className="absolute top-0 left-0 w-full h-1 bg-slate-100 overflow-hidden z-30">
                   <div className="h-full bg-blue-500 animate-[shimmer_1s_infinite] w-1/2"></div>
               </div>
           )}
           {history[historyIndex] === 'datasus' || history[historyIndex].includes('datasus') ? renderTabnet() : 
            history[historyIndex] === 'pubmed' || history[historyIndex].includes('pubmed') ? renderPubMed() : 
            history[historyIndex] === 'mail' || history[historyIndex].includes('mail') ? renderMail() : renderHome()}
      </div>
    </div>
  );
};
