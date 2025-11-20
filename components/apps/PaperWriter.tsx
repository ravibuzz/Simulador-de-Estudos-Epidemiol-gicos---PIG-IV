
import React, { useState } from 'react';
import { Save, Clipboard, FileText, AlertCircle, Lightbulb, ScanSearch, Loader2, CheckCircle, Printer, DownloadCloud, XCircle } from 'lucide-react';
import { ClipboardItem, VirtualFile, TabnetData, ArticleHit } from '../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, ResponsiveContainer } from 'recharts';

interface PaperWriterProps {
    clipboard: ClipboardItem | null;
    onSaveFile: (file: VirtualFile) => void;
    savedReferences: ArticleHit[];
}

interface Attachments {
    chart: any | null;
    table: any | null;
}

type Section = 'intro' | 'methods' | 'results' | 'discussion';

export const PaperWriter: React.FC<PaperWriterProps> = ({ clipboard, onSaveFile, savedReferences }) => {
  const [activeSection, setActiveSection] = useState<Section>('intro');
  
  // Guided Inputs (Mad Libs Style)
  const [introExposure, setIntroExposure] = useState('');
  const [introOutcome, setIntroOutcome] = useState('');
  const [methodsSystem, setMethodsSystem] = useState('');
  const [methodsDesign, setMethodsDesign] = useState('');
  const [discussionConnector, setDiscussionConnector] = useState('');
  const [discussionRefId, setDiscussionRefId] = useState('');
  
  const [attachments, setAttachments] = useState<Attachments>({ chart: null, table: null });
  const [isSaving, setIsSaving] = useState(false);
  const [plagiarismCheck, setPlagiarismCheck] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [validationError, setValidationError] = useState<string[] | null>(null);

  const handlePaste = () => {
      if (clipboard) {
          if (clipboard.type === 'chart') {
              // Store the RAW CONFIG, don't try to store a component
              setAttachments(prev => ({ ...prev, chart: clipboard.data }));
              alert("Gráfico colado nos Resultados!");
          } else if (clipboard.type === 'table') {
              setAttachments(prev => ({ ...prev, table: clipboard.data }));
              alert("Tabela colada nos Resultados!");
          } else {
              alert("Tipo de dado não suportado.");
          }
      } else {
          alert("Área de transferência vazia. Copie algo no Pigxcel primeiro.");
      }
  };

  const validate = (): string[] => {
      const errors = [];
      if (!introExposure) errors.push("Introdução: Falta a variável de Exposição");
      if (!introOutcome) errors.push("Introdução: Falta a variável de Desfecho");
      if (!methodsDesign) errors.push("Metodologia: Falta o Desenho de Estudo");
      if (!methodsSystem) errors.push("Metodologia: Falta o Sistema de Dados");
      if (!attachments.chart) errors.push("Resultados: Falta colar o Gráfico");
      if (!attachments.table) errors.push("Resultados: Falta colar a Tabela");
      if (!discussionRefId) errors.push("Discussão: Falta selecionar referência bibliográfica");
      if (!discussionConnector) errors.push("Discussão: Falta o conector de argumentação");
      
      // Educational Validation
      if (methodsDesign && methodsDesign !== 'ecologico') {
          errors.push("Erro Metodológico: Desenho de estudo incorreto para dados agregados.");
      }

      return errors;
  }

  const handleSave = () => {
      setValidationError(null);
      const errors = validate();
      
      if (errors.length > 0) {
          setValidationError(errors);
          return;
      }

      setPlagiarismCheck(true);
      setTimeout(() => {
          setPlagiarismCheck(false);
          setIsSaving(true);
          
          // Create the file object but hold it
          setTimeout(() => {
             setIsSaving(false);
             setShowFullPreview(true);
          }, 1500);
      }, 2500);
  };

  const handleFinalize = () => {
      setShowFullPreview(false);
      setIsCompressing(true);

      const ref = savedReferences.find(r => r.id === discussionRefId);
      const finalContent = `
            ESTUDO ECOLÓGICO
            INTRO: O estudo analisou a relação entre ${introExposure} e ${introOutcome}.
            METODOLOGIA: Estudo ${methodsDesign} usando dados do ${methodsSystem}.
            RESULTADOS: (Anexos)
            DISCUSSÃO: Os dados ${discussionConnector} com os achados de ${ref?.authors.split(',')[0]} et al.
      `;
      
      setTimeout(() => {
          const newFile: VirtualFile = {
              id: Date.now().toString(),
              name: 'Artigo_Final_Versao1.doc',
              type: 'doc',
              folder: 'documents',
              content: { text: finalContent, attachment: attachments },
              createdAt: new Date()
          };
          onSaveFile(newFile);
          setIsCompressing(false);
      }, 2500); // 2.5s immersive save delay
  }

  const renderChart = (chartData: any) => {
      if (!chartData || !chartData.series) return null;
      return (
        <ResponsiveContainer width="100%" height="100%">
            {chartData.chartType === 'bar' ? (
                <BarChart data={chartData.series}>
                    <CartesianGrid strokeDasharray="3 3"/>
                    <XAxis dataKey="name" hide/>
                    <YAxis/>
                    <Bar dataKey="value" fill="#333" isAnimationActive={false} />
                </BarChart>
            ) : (
                <LineChart data={chartData.series}>
                    <CartesianGrid strokeDasharray="3 3"/>
                    <XAxis dataKey="name" hide/>
                    <YAxis/>
                    <Line type="monotone" dataKey="value" stroke="#333" strokeWidth={2} isAnimationActive={false} />
                </LineChart>
            )}
        </ResponsiveContainer>
      );
  };

  const renderSectionContent = () => {
      const hasError = (field: string) => false; // Simplified for now, relies on modal
      
      switch(activeSection) {
          case 'intro':
              return (
                  <div className="space-y-6 animate-in fade-in">
                      <h3 className="font-bold text-blue-900 border-b pb-2">1. Introdução (Complete as lacunas)</h3>
                      <div className="bg-slate-50 p-6 rounded border border-slate-200 leading-loose text-sm">
                          O presente estudo tem como objetivo analisar a correlação espacial entre a variável de exposição 
                          <input 
                            value={introExposure} 
                            onChange={e=>setIntroExposure(e.target.value)} 
                            className={`mx-2 border-b-2 bg-transparent outline-none text-center font-bold text-blue-900 w-40 placeholder-blue-200 ${validationError && !introExposure ? 'border-red-500 bg-red-50' : 'border-blue-300'}`} 
                            placeholder="(Ex: Urbanização)"
                          />
                          e o desfecho clínico definido como
                          <input 
                            value={introOutcome} 
                            onChange={e=>setIntroOutcome(e.target.value)} 
                            className={`mx-2 border-b-2 bg-transparent outline-none text-center font-bold text-blue-900 w-40 placeholder-blue-200 ${validationError && !introOutcome ? 'border-red-500 bg-red-50' : 'border-blue-300'}`} 
                            placeholder="(Ex: Casos de Dengue)"
                          />
                          no período selecionado.
                      </div>
                  </div>
              );
          case 'methods':
               return (
                  <div className="space-y-6 animate-in fade-in">
                      <h3 className="font-bold text-blue-900 border-b pb-2">2. Metodologia</h3>
                      <div className="bg-slate-50 p-6 rounded border border-slate-200 leading-loose text-sm">
                          Trata-se de um estudo do tipo
                          <select 
                            value={methodsDesign} 
                            onChange={e=>setMethodsDesign(e.target.value)} 
                            className={`mx-2 border rounded p-1 bg-white font-bold text-blue-900 ${validationError && !methodsDesign ? 'border-red-500' : 'border-slate-300'}`}
                          >
                                  <option value="">[Selecionar Desenho]</option>
                                  <option value="coorte">Coorte</option>
                                  <option value="ecologico">Ecológico</option>
                                  <option value="clinico">Ensaio Clínico</option>
                          </select>
                          , realizado com dados secundários de domínio público extraídos do sistema
                          <select 
                            value={methodsSystem} 
                            onChange={e=>setMethodsSystem(e.target.value)} 
                            className={`mx-2 border rounded p-1 bg-white font-bold text-blue-900 ${validationError && !methodsSystem ? 'border-red-500' : 'border-slate-300'}`}
                          >
                                  <option value="">[Selecionar Fonte]</option>
                                  <option value="SIM">SIM (Mortalidade)</option>
                                  <option value="SINAN">SINAN (Notificações)</option>
                                  <option value="SIH">SIH (Internações)</option>
                          </select>
                          do Ministério da Saúde.
                      </div>
                  </div>
              );
          case 'results':
               return (
                  <div className="space-y-4 animate-in fade-in">
                      <h3 className="font-bold text-blue-900 border-b pb-2">3. Resultados</h3>
                      <div className="flex gap-2 mb-4">
                          <button onClick={handlePaste} className="bg-blue-600 text-white px-4 py-2 rounded text-xs font-bold flex items-center gap-2 hover:bg-blue-700">
                              <Clipboard size={14}/> Colar da Área de Transferência
                          </button>
                      </div>

                      <div className={`bg-white border-2 border-dashed min-h-[300px] p-4 rounded flex flex-col gap-8 ${validationError && (!attachments.chart || !attachments.table) ? 'border-red-400 bg-red-50' : 'border-slate-300'}`}>
                           {/* Table Attachment */}
                           {attachments.table ? (
                                <div className="mb-4 font-sans">
                                    <p className="text-center font-bold mb-2 text-sm">Tabela 1: {attachments.table.title}</p>
                                    <table className="w-full text-xs border-collapse border border-black bg-white">
                                        <thead>
                                            <tr className="bg-gray-200">
                                                <th className="border border-black p-1 text-left">Variável</th>
                                                {attachments.table.columns.map((c: string) => <th key={c} className="border border-black p-1 text-right">{c}</th>)}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {attachments.table.rows.map((r: any, i: number) => (
                                                <tr key={i}>
                                                    <td className="border border-black p-1">{r.label}</td>
                                                    {r.values.map((v: number, j: number) => <td key={j} className="border border-black p-1 text-right">{v}</td>)}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                           ) : (
                               <div className="flex-1 flex items-center justify-center text-slate-300 text-xs">
                                   [Cole sua Tabela aqui]
                               </div>
                           )}

                           {/* Chart Attachment */}
                           {attachments.chart ? (
                                <div className="bg-white p-2 border border-slate-100 h-64 w-full">
                                    <p className="text-center font-bold mb-2 text-sm font-sans">{attachments.chart.title}</p>
                                    {renderChart(attachments.chart)}
                                </div>
                           ) : (
                               <div className="flex-1 flex items-center justify-center text-slate-300 text-xs">
                                   [Cole seu Gráfico aqui]
                               </div>
                           )}
                      </div>
                  </div>
              );
          case 'discussion':
               return (
                  <div className="space-y-6 animate-in fade-in">
                      <h3 className="font-bold text-blue-900 border-b pb-2">4. Discussão</h3>
                      {savedReferences.length === 0 ? (
                           <div className="bg-red-50 border border-red-200 p-4 rounded flex items-center gap-3">
                               <AlertCircle className="text-red-600" size={24}/>
                               <div>
                                   <h4 className="font-bold text-red-800 text-sm">Biblioteca Vazia</h4>
                                   <p className="text-xs text-red-600">Você precisa salvar artigos no PubMed (botão "Salvar na Biblioteca") para poder citá-los aqui.</p>
                               </div>
                           </div>
                      ) : (
                        <div className="bg-slate-50 p-6 rounded border border-slate-200 leading-loose text-sm">
                            Os resultados encontrados nesta simulação
                            <select 
                                value={discussionConnector} 
                                onChange={e=>setDiscussionConnector(e.target.value)} 
                                className={`mx-2 border rounded p-1 bg-white font-bold text-blue-900 ${validationError && !discussionConnector ? 'border-red-500' : 'border-slate-300'}`}
                            >
                                    <option value="">[Escolha o Conector]</option>
                                    <option value="corroboram">corroboram (concordam)</option>
                                    <option value="divergem">divergem (discordam)</option>
                                    <option value="refutam">refutam (negam)</option>
                            </select>
                            com os achados descritos por
                            <select 
                                value={discussionRefId} 
                                onChange={e=>setDiscussionRefId(e.target.value)} 
                                className={`mx-2 border rounded p-1 bg-white font-bold text-blue-900 max-w-[200px] ${validationError && !discussionRefId ? 'border-red-500' : 'border-slate-300'}`}
                            >
                                    <option value="">[Selecionar Artigo Salvo]</option>
                                    {savedReferences.map(ref => (
                                        <option key={ref.id} value={ref.id}>{ref.authors.split(',')[0]} et al. ({ref.year})</option>
                                    ))}
                            </select>
                            , sugerindo uma tendência epidemiológica similar.
                        </div>
                      )}
                  </div>
              );
      }
  }

  // FULL SIMULATED ARTICLE PREVIEW
  if (showFullPreview) {
      const citedArticle = savedReferences.find(r => r.id === discussionRefId);
      return (
          <div className="absolute inset-0 bg-slate-800 z-50 flex flex-col items-center pt-8 pb-4 overflow-hidden">
              <div className="flex items-center gap-4 text-white mb-4 w-full max-w-4xl px-4">
                  <CheckCircle className="text-green-400"/>
                  <h2 className="text-xl font-bold">Manuscrito Gerado com Sucesso</h2>
                  <div className="flex-1"></div>
                  <button onClick={handleFinalize} className="bg-white text-slate-900 px-4 py-2 rounded text-sm font-bold flex items-center gap-2 hover:bg-slate-200">
                      <Printer size={16}/> Fechar e Salvar
                  </button>
              </div>
              <div className="bg-white w-full max-w-4xl flex-1 overflow-y-auto p-12 shadow-2xl animate-in slide-in-from-bottom-10">
                   <div className="font-serif text-slate-900">
                       <h1 className="text-3xl font-bold text-center mb-2 uppercase">Análise Epidemiológica: {introExposure} e {introOutcome}</h1>
                       <p className="text-center text-sm italic mb-8 text-slate-600">Departamento de Medicina Preventiva - PIG IV</p>
                       
                       <div className="columns-2 gap-8 text-justify text-sm leading-relaxed">
                           <h3 className="font-bold uppercase text-xs tracking-wider mb-2 border-b border-black pb-1">Introdução</h3>
                           <p className="mb-4">
                               As doenças negligenciadas e crônicas representam um desafio significativo para a saúde pública no Brasil. 
                               O presente estudo tem como objetivo analisar a correlação espacial entre a variável de exposição <strong>{introExposure}</strong> e o desfecho clínico definido como <strong>{introOutcome}</strong> no período selecionado. 
                               A compreensão desta dinâmica é fundamental para o planejamento de políticas públicas.
                           </p>

                           <h3 className="font-bold uppercase text-xs tracking-wider mb-2 border-b border-black pb-1">Metodologia</h3>
                           <p className="mb-4">
                               Trata-se de um estudo do tipo <strong>{methodsDesign}</strong>, realizado com dados secundários de domínio público.
                               A coleta de dados foi realizada através do sistema <strong>{methodsSystem}</strong>, plataforma oficial do Ministério da Saúde (DATASUS),
                               garantindo a confiabilidade e representatividade das informações analisadas.
                           </p>

                           <h3 className="font-bold uppercase text-xs tracking-wider mb-2 border-b border-black pb-1">Resultados</h3>
                           <p className="mb-4">
                               A análise dos dados revelou padrões importantes na distribuição dos casos. Abaixo apresentamos a tabulação principal dos dados coletados.
                           </p>
                           
                           <div className="break-inside-avoid mb-6 border p-2">
                                <p className="text-center text-xs font-bold mb-2">Tabela 1. Dados consolidados.</p>
                                {attachments.table && (
                                    <table className="w-full text-[10px] border-collapse border border-black">
                                        <thead>
                                            <tr className="bg-gray-100"><th className="border p-1">Var</th><th className="border p-1">Valor</th></tr>
                                        </thead>
                                        <tbody>
                                            {attachments.table.rows.slice(0,3).map((r:any, i:number) => (
                                                <tr key={i}><td className="border p-1">{r.label}</td><td className="border p-1">{r.values[0]}</td></tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                           </div>

                           <h3 className="font-bold uppercase text-xs tracking-wider mb-2 border-b border-black pb-1">Discussão</h3>
                           <p className="mb-4">
                               Os resultados encontrados nesta simulação <strong>{discussionConnector}</strong> com os achados descritos na literatura recente,
                               especificamente no trabalho de {citedArticle ? `${citedArticle.authors.split(',')[0]} et al.` : 'Autores (2024)'}, sugerindo uma tendência epidemiológica similar
                               em relação aos determinantes sociais de saúde envolvidos. É importante ressaltar as limitações inerentes ao desenho ecológico,
                               como a falácia ecológica e o viés de informação dos sistemas de notificação.
                           </p>

                           <h3 className="font-bold uppercase text-xs tracking-wider mb-2 border-b border-black pb-1">Conclusão</h3>
                           <p className="mb-4">
                               Conclui-se que há uma relevância estatística e epidemiológica no tema abordado. Recomenda-se a realização de novos estudos
                               com delineamentos analíticos individuais para confirmar as hipóteses aqui levantadas.
                           </p>

                           <h3 className="font-bold uppercase text-xs tracking-wider mb-2 border-b border-black pb-1">Referências</h3>
                           <p className="text-xs mb-4 pl-4 -indent-4">
                               {citedArticle ? `${citedArticle.authors.toUpperCase()}. ${citedArticle.title}. ${citedArticle.journal}, ${citedArticle.year}.` : ''}
                           </p>
                       </div>
                   </div>
              </div>
          </div>
      );
  }

  return (
    <div className="flex flex-col h-full bg-[#f3f4f6]">
      <div className="h-14 bg-[#2b579a] border-b border-blue-900 flex items-center px-4 gap-2 shadow-sm z-10 text-white">
          <div className="flex items-center gap-2 font-bold mr-4"><FileText/> Pigword</div>
          <div className="h-8 w-px bg-white/20 mx-2"></div>
          <div className="flex-1 flex justify-center">
               <div className="flex bg-blue-800/50 p-1 rounded-lg">
                   {['intro', 'methods', 'results', 'discussion'].map(sec => (
                       <button 
                        key={sec}
                        onClick={() => setActiveSection(sec as Section)}
                        className={`px-4 py-1 rounded text-xs font-bold capitalize transition-colors ${activeSection === sec ? 'bg-white text-blue-900' : 'text-blue-200 hover:text-white'}`}
                       >
                           {sec === 'intro' ? 'Introdução' : sec === 'methods' ? 'Métodos' : sec === 'results' ? 'Resultados' : 'Discussão'}
                       </button>
                   ))}
               </div>
          </div>
          <button onClick={handleSave} className="flex items-center gap-2 text-xs font-bold text-blue-900 bg-white px-6 py-2 rounded hover:bg-blue-50 active:translate-y-0.5 transition-all shadow-sm">
              <Save size={16}/> Salvar
          </button>
      </div>
      <div className="flex-1 overflow-auto p-8 flex justify-center bg-[#e5e7eb] relative">
          <div className="bg-white shadow-xl w-[21cm] min-h-[29.7cm] p-[2.5cm] flex flex-col outline-none text-slate-900 relative">
              <h1 className="text-center font-bold text-xl mb-8 font-serif uppercase">Manuscrito Científico Guiado</h1>
              {renderSectionContent()}
          </div>
      </div>
      
      {/* Validation Error Modal */}
      {validationError && (
          <div className="absolute inset-0 bg-black/40 z-50 flex items-center justify-center backdrop-blur-sm">
              <div className="bg-white p-6 rounded-lg shadow-2xl max-w-sm w-full border-l-8 border-red-500 animate-in shake">
                  <h3 className="font-bold text-red-800 mb-3 flex items-center gap-2"><AlertCircle/> Pendências Encontradas</h3>
                  <ul className="space-y-1 text-sm text-red-700 list-disc pl-5 mb-4">
                      {validationError.map((err, idx) => (
                          <li key={idx}>{err}</li>
                      ))}
                  </ul>
                  <button onClick={() => setValidationError(null)} className="w-full bg-red-600 text-white py-2 rounded font-bold hover:bg-red-700">
                      Corrigir Agora
                  </button>
              </div>
          </div>
      )}

      {(isSaving || plagiarismCheck || isCompressing) && (
          <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center backdrop-blur-sm">
              <div className="bg-white p-8 rounded-xl shadow-2xl w-96 flex flex-col items-center animate-in zoom-in duration-200">
                  {plagiarismCheck ? (
                      <>
                        <ScanSearch size={48} className="animate-pulse text-purple-600 mb-4"/>
                        <h3 className="font-bold text-slate-700 mb-1">Verificando Originalidade...</h3>
                        <div className="w-full bg-slate-200 h-2 rounded-full mt-4 overflow-hidden">
                            <div className="h-full bg-purple-600 animate-[shimmer_1s_infinite] w-full"></div>
                        </div>
                      </>
                  ) : isCompressing ? (
                       <>
                        <DownloadCloud size={48} className="animate-bounce text-green-600 mb-4"/>
                        <h3 className="font-bold text-slate-700 mb-1">Salvando em Meus Documentos...</h3>
                        <p className="text-xs text-slate-500 mt-2 text-center">Comprimindo Artigo_Final.doc</p>
                        <div className="w-full bg-slate-200 h-2 rounded-full mt-4 overflow-hidden">
                            <div className="h-full bg-green-600 animate-[shimmer_0.5s_infinite] w-full"></div>
                        </div>
                      </>
                  ) : (
                      <>
                        <Loader2 size={48} className="animate-spin text-blue-600 mb-4"/>
                        <h3 className="font-bold text-slate-700 mb-1">Gerando Visualização...</h3>
                        <p className="text-xs text-slate-500 mt-2">Renderizando PDF...</p>
                      </>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};
