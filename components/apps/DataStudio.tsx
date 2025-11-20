
import React, { useState, useMemo, useEffect } from 'react';
import { BarChart as BarChartIcon, Table, LineChart as LineChartIcon, FolderOpen, Copy, Check, FileSpreadsheet, Grid3X3, HelpCircle, XCircle, CheckCircle } from 'lucide-react';
import { TabnetData, VirtualFile, ClipboardItem } from '../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

interface DataStudioProps {
  fileSystem: VirtualFile[];
  setClipboard: (item: ClipboardItem) => void;
  onCopySuccess?: (type: 'chart'|'table') => void;
  initialFile: VirtualFile | null;
}

export const DataStudio: React.FC<DataStudioProps> = ({ fileSystem, setClipboard, onCopySuccess, initialFile }) => {
  const [activeData, setActiveData] = useState<TabnetData | null>(null);
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');
  const [selectedCol, setSelectedCol] = useState<string>('');
  const [showOpenDialog, setShowOpenDialog] = useState(false);
  const [copiedState, setCopiedState] = useState<'none' | 'chart' | 'table'>('none');
  
  // Challenge Logic
  const [showChallenge, setShowChallenge] = useState(false);
  const [challengeSolved, setChallengeSolved] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [challengeFeedback, setChallengeFeedback] = useState<{correct: boolean, msg: string} | null>(null);

  useEffect(() => {
      if (initialFile) {
          handleOpenFile(initialFile);
      }
  }, [initialFile]);

  const handleOpenFile = (file: VirtualFile) => {
      if (file.type === 'csv' && file.content) {
          const data = file.content as TabnetData;
          setActiveData(data);
          if (data.columns.length > 0) setSelectedCol(data.columns[0]);
          setShowOpenDialog(false);
          setShowChallenge(true); 
          setChallengeSolved(false);
          setChallengeFeedback(null);
          setSelectedAnswer(null);
      } else {
          alert("Formato inválido ou erro de leitura.");
      }
  };

  const chartData = useMemo(() => {
    if (!activeData || !selectedCol) return [];
    const colIndex = activeData.columns.indexOf(selectedCol);
    if (colIndex === -1) return [];
    return activeData.rows.map(row => ({
        name: row.label,
        value: row.values[colIndex] || 0
    }));
  }, [activeData, selectedCol]);

  const handleCopyChart = () => {
      if (!activeData) return;
      
      // CRITICAL FIX: Create a clean JSON object. 
      // Do NOT pass React components or circular references.
      const cleanSeries = chartData.map(item => ({ name: item.name, value: item.value }));
      
      setClipboard({
          type: 'chart',
          data: {
              chartType: chartType,
              series: cleanSeries,
              title: `${activeData.title}`,
              variable: selectedCol
          },
          title: selectedCol,
          timestamp: Date.now()
      });
      setCopiedState('chart');
      if (onCopySuccess) onCopySuccess('chart');
      setTimeout(() => setCopiedState('none'), 2000);
  };

  const handleCopyTable = () => {
      if (!activeData) return;
      // Clean data copy
      const safeData = {
          title: activeData.title,
          columns: [...activeData.columns],
          rows: activeData.rows.map(r => ({ label: r.label, values: [...r.values] }))
      };
      
      setClipboard({
          type: 'table',
          data: safeData,
          title: activeData.title,
          timestamp: Date.now()
      });
      setCopiedState('table');
      if (onCopySuccess) onCopySuccess('table');
      setTimeout(() => setCopiedState('none'), 2000);
  };

  const confirmChallenge = () => {
      if (selectedAnswer === 0) {
          setChallengeFeedback({
              correct: true,
              msg: "Correto! No Eixo X colocamos a variável independente (Categorias), e no Y a dependente (Valores)."
          });
      } else {
           setChallengeFeedback({
              correct: false,
              msg: "Incorreto. O Eixo X geralmente é usado para as categorias (Nomes, Anos), não para os valores numéricos."
          });
      }
  };

  const closeChallenge = () => {
      if (challengeFeedback?.correct) {
          setChallengeSolved(true);
          setShowChallenge(false);
      } else {
          setChallengeFeedback(null);
          setSelectedAnswer(null);
      }
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Toolbar */}
      <div className="h-12 border-b border-slate-200 bg-[#107c41] text-white flex items-center px-4 gap-4">
         <div className="flex items-center gap-2 font-bold text-lg mr-4 select-none">
             <FileSpreadsheet /> Pigxcel
         </div>
         <button onClick={() => setShowOpenDialog(true)} className="flex items-center gap-2 hover:bg-white/20 px-3 py-1.5 rounded text-sm font-medium border border-transparent transition-all">
             <FolderOpen size={16} className="text-white" /> Abrir Arquivo
         </button>
         
         {activeData && (
             <>
                <div className="w-px h-6 bg-white/30"></div>
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-white/80">Variável:</span>
                    <select value={selectedCol} onChange={(e) => setSelectedCol(e.target.value)} className="border-none rounded p-1 bg-white text-slate-800 text-sm outline-none">
                        {activeData.columns.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div className="flex bg-white/10 rounded overflow-hidden border border-white/20">
                    <button onClick={() => setChartType('bar')} className={`p-1.5 ${chartType === 'bar' ? 'bg-white text-[#107c41]' : 'text-white'}`}><BarChartIcon size={18}/></button>
                    <button onClick={() => setChartType('line')} className={`p-1.5 ${chartType === 'line' ? 'bg-white text-[#107c41]' : 'text-white'}`}><LineChartIcon size={18}/></button>
                </div>
                <div className="flex-1"></div>
                
                <button onClick={handleCopyTable} className="flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold transition-all bg-white/10 hover:bg-white/20 border border-white/20">
                    {copiedState === 'table' ? <Check size={14}/> : <Grid3X3 size={14} />} Copiar Tabela
                </button>

                <button onClick={handleCopyChart} className="flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold transition-all bg-white text-[#107c41] hover:bg-gray-100">
                    {copiedState === 'chart' ? <Check size={14}/> : <Copy size={14} />} Copiar Gráfico
                </button>
             </>
         )}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden flex bg-slate-100 relative">
         {!activeData ? (
             <div className="w-full flex flex-col items-center justify-center text-slate-400">
                 <div className="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                    <Table size={48} className="opacity-50" />
                 </div>
                 <p className="font-medium">Nenhum arquivo carregado.</p>
             </div>
         ) : (
             <>
                {/* Spreadsheet View */}
                <div className="w-2/5 bg-white border-r overflow-auto relative shadow-[4px_0_24px_rgba(0,0,0,0.05)] z-10">
                    <table className="w-full text-xs border-collapse">
                        <thead className="bg-slate-100 sticky top-0 z-10 shadow-sm">
                            <tr>
                                <th className="p-2 text-left border-b border-r border-slate-300 bg-slate-50 w-10 text-slate-400">#</th>
                                <th className="p-2 text-left border-b border-slate-300 font-bold text-slate-700">Região</th>
                                {activeData.columns.map(c => <th key={c} className={`p-2 text-right border-b border-slate-300 font-bold text-slate-700 ${c === selectedCol ? 'bg-green-50 text-green-700' : ''}`}>{c}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {activeData.rows.map((r, i) => (
                                <tr key={i} className="border-b border-slate-200 hover:bg-green-50 transition-colors">
                                    <td className="p-2 border-r border-slate-100 text-slate-400 bg-slate-50 text-center">{i + 1}</td>
                                    <td className="p-2 font-medium text-slate-800">{r.label}</td>
                                    {r.values.map((v, j) => <td key={j} className={`p-2 text-right font-mono text-slate-600 ${activeData.columns[j] === selectedCol ? 'bg-green-50 font-bold text-green-700' : ''}`}>{v.toLocaleString()}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Chart View */}
                <div className="w-3/5 p-6 flex flex-col overflow-hidden bg-slate-50">
                    {showChallenge && !challengeSolved && (
                        <div className="absolute inset-0 z-20 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center">
                            <div className="bg-white p-6 rounded-xl shadow-xl max-w-md border-2 border-green-500 animate-in zoom-in">
                                <h3 className="font-bold text-green-800 mb-2 flex items-center gap-2"><HelpCircle/> Desafio Pigxcel</h3>
                                <p className="text-sm text-slate-600 mb-4">Antes de criar o gráfico, você precisa definir as variáveis. No gráfico de barras, o que deve ir no <strong>Eixo X (Horizontal)</strong>?</p>
                                
                                {!challengeFeedback ? (
                                    <>
                                        <div className="space-y-2">
                                            <button 
                                                onClick={() => setSelectedAnswer(0)} 
                                                className={`w-full text-left p-3 border rounded text-xs text-slate-700 ${selectedAnswer === 0 ? 'bg-green-100 border-green-500 ring-1 ring-green-500' : 'hover:bg-slate-50'}`}
                                            >
                                                As Categorias (Ex: Municípios/Anos) - Variável Independente
                                            </button>
                                            <button 
                                                onClick={() => setSelectedAnswer(1)} 
                                                className={`w-full text-left p-3 border rounded text-xs text-slate-700 ${selectedAnswer === 1 ? 'bg-green-100 border-green-500 ring-1 ring-green-500' : 'hover:bg-slate-50'}`}
                                            >
                                                Os Valores Numéricos (Ex: Nº de Casos) - Variável Dependente
                                            </button>
                                        </div>
                                        <button onClick={confirmChallenge} disabled={selectedAnswer === null} className="mt-4 w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700 disabled:opacity-50">Confirmar</button>
                                    </>
                                ) : (
                                    <div className="text-center pt-4">
                                        {challengeFeedback.correct ? <CheckCircle size={40} className="mx-auto text-green-600 mb-2"/> : <XCircle size={40} className="mx-auto text-red-600 mb-2"/>}
                                        <p className="text-sm text-slate-700 mb-4">{challengeFeedback.msg}</p>
                                        <button onClick={closeChallenge} className="bg-slate-800 text-white px-6 py-2 rounded font-bold hover:bg-slate-700">
                                            {challengeFeedback.correct ? "Continuar" : "Tentar Novamente"}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex-1 relative flex flex-col">
                        <h3 className="text-center font-bold text-slate-800 mb-2 text-lg">{activeData.title}</h3>
                        <p className="text-center text-xs text-slate-500 mb-6 uppercase tracking-wide">{selectedCol}</p>
                        <div className="flex-1 min-h-0">
                            <ResponsiveContainer width="100%" height="100%">
                                {chartType === 'bar' ? (
                                    <BarChart data={chartData} margin={{bottom: 60, right: 30, left: 20}}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
                                        <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} tick={{fontSize: 10}} stroke="#64748b" />
                                        <YAxis stroke="#64748b" />
                                        <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                                        <Bar dataKey="value" fill="#107c41" radius={[4, 4, 0, 0]} name={selectedCol} />
                                    </BarChart>
                                ) : (
                                    <LineChart data={chartData} margin={{bottom: 60, right: 30, left: 20}}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
                                        <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} tick={{fontSize: 10}} stroke="#64748b" />
                                        <YAxis stroke="#64748b" />
                                        <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                                        <Line type="monotone" dataKey="value" stroke="#107c41" strokeWidth={3} dot={{r: 4, fill: '#107c41', strokeWidth: 2, stroke: 'white'}} />
                                    </LineChart>
                                )}
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
             </>
         )}

         {showOpenDialog && (
            <div className="absolute inset-0 bg-black/40 z-50 flex items-center justify-center">
                <div className="bg-white rounded-lg shadow-lg w-96 p-0 overflow-hidden animate-in zoom-in">
                    <div className="bg-green-600 text-white p-3 font-bold flex justify-between items-center">
                        <span>Abrir Arquivo</span>
                        <button onClick={() => setShowOpenDialog(false)}><XCircle size={18}/></button>
                    </div>
                    <div className="p-4 max-h-60 overflow-auto">
                        {fileSystem.filter(f => f.type === 'csv' && f.folder === 'downloads').length === 0 && (
                            <div className="text-center text-slate-400 py-4 text-sm">
                                Pasta Downloads vazia. <br/> Baixe dados no Piggle Chrome primeiro.
                            </div>
                        )}
                        {fileSystem.filter(f => f.type === 'csv' && f.folder === 'downloads').map(f => (
                            <div key={f.id} onClick={() => handleOpenFile(f)} className="p-3 border-b hover:bg-green-50 cursor-pointer flex items-center gap-3">
                                <FileSpreadsheet size={20} className="text-green-600"/>
                                <div className="text-sm font-medium text-slate-700 truncate">{f.name}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
         )}
      </div>
    </div>
  );
};
