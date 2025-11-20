
import React, { useState, useMemo, useEffect } from 'react';
import { Folder, FileSpreadsheet, FileText, HardDrive, ArrowLeft, ArrowRight, RotateCcw, Trash2, Home, Download, File } from 'lucide-react';
import { VirtualFile, FolderType } from '../../types';

interface ExplorerProps {
  fileSystem: VirtualFile[];
  onOpenFile: (file: VirtualFile) => void;
  onDeleteFile: (fileId: string) => void;
  onRestoreFile: (fileId: string) => void;
  startPath?: 'root' | 'trash';
}

export const Explorer: React.FC<ExplorerProps> = ({ fileSystem, onOpenFile, onDeleteFile, onRestoreFile, startPath = 'root' }) => {
  const [currentPath, setCurrentPath] = useState<FolderType>(startPath);
  const [history, setHistory] = useState<FolderType[]>([startPath]);

  useEffect(() => {
      setCurrentPath(startPath);
      setHistory([startPath]);
  }, [startPath]);

  const navigate = (path: FolderType) => {
      setHistory(prev => [...prev, path]);
      setCurrentPath(path);
  };

  const handleBack = () => {
      if (history.length > 1) {
          const newHistory = [...history];
          newHistory.pop();
          setCurrentPath(newHistory[newHistory.length - 1]);
          setHistory(newHistory);
      }
  };

  const currentFiles = useMemo(() => {
      if (currentPath === 'root') return [];
      return fileSystem.filter(f => f.folder === currentPath);
  }, [fileSystem, currentPath]);

  const renderSidebarItem = (path: FolderType, label: string, icon: React.ReactNode) => (
      <div 
        onClick={() => navigate(path)}
        className={`flex items-center gap-2 p-2 rounded text-sm cursor-pointer ${currentPath === path ? 'bg-blue-100 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-200'}`}
      >
          {icon} {label}
      </div>
  );

  return (
    <div className="flex flex-col h-full bg-white text-slate-800 select-none">
      {/* Top Navigation Bar */}
      <div className="h-12 border-b border-slate-200 bg-slate-50 flex items-center px-4 gap-4">
         <div className="flex gap-2 text-slate-400">
             <button onClick={handleBack} className="hover:text-slate-700 disabled:opacity-30" disabled={history.length <= 1}><ArrowLeft size={18}/></button>
             <button className="hover:text-slate-700 disabled:opacity-30" disabled><ArrowRight size={18}/></button>
             <button onClick={() => navigate(currentPath)} className="hover:text-slate-700"><RotateCcw size={16}/></button>
         </div>
         <div className="flex-1 bg-white border border-slate-300 h-8 rounded flex items-center px-3 text-xs text-slate-600">
             <Home size={12} className="mr-2 mb-0.5"/> Este Computador <span className="mx-1 text-slate-300">/</span> {currentPath === 'root' ? '' : currentPath.charAt(0).toUpperCase() + currentPath.slice(1)}
         </div>
         <input className="w-48 h-8 border border-slate-300 rounded px-2 text-xs bg-white" placeholder={`Pesquisar em ${currentPath}...`} />
      </div>
      
      <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <div className="w-48 bg-slate-50 border-r border-slate-200 p-2 flex flex-col gap-1">
              <div className="px-2 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Acesso Rápido</div>
              {renderSidebarItem('downloads', 'Downloads', <Download size={16} className={currentPath === 'downloads' ? 'text-blue-700' : 'text-green-600'} />)}
              {renderSidebarItem('documents', 'Documentos', <Folder size={16} className={currentPath === 'documents' ? 'fill-blue-700 text-blue-700' : 'fill-slate-400 text-slate-400'} />)}
              {renderSidebarItem('desktop', 'Área de Trabalho', <Home size={16} className="text-slate-500" />)}
              
              <div className="px-2 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-4">Este Computador</div>
              {renderSidebarItem('root', 'Disco Local (C:)', <HardDrive size={16} className="text-slate-500" />)}
              
              <div className="mt-auto">
                  {renderSidebarItem('trash', 'Lixeira', <Trash2 size={16} className={currentPath === 'trash' ? 'text-red-600' : 'text-slate-500'} />)}
              </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-4 overflow-y-auto bg-white">
              {currentPath === 'root' ? (
                   <div className="grid grid-cols-1 gap-2">
                        <div className="flex items-center gap-4 p-4 border rounded hover:bg-blue-50 cursor-pointer" onClick={() => navigate('downloads')}>
                            <Download size={32} className="text-green-600" />
                            <div>
                                <div className="font-bold text-sm">Downloads</div>
                                <div className="text-xs text-slate-500">Arquivos baixados do DATASUS</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 border rounded hover:bg-blue-50 cursor-pointer" onClick={() => navigate('documents')}>
                            <Folder size={32} className="fill-yellow-400 text-yellow-500" />
                            <div>
                                <div className="font-bold text-sm">Documentos</div>
                                <div className="text-xs text-slate-500">Meus artigos e textos</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 border rounded hover:bg-blue-50 cursor-pointer">
                            <HardDrive size={32} className="text-slate-500" />
                            <div>
                                <div className="font-bold text-sm">Windows (C:)</div>
                                <div className="text-xs text-slate-500">Sistema Operacional</div>
                            </div>
                        </div>
                   </div>
              ) : (
                  <div className="grid grid-cols-5 gap-4 align-start">
                      {currentFiles.length === 0 ? (
                          <div className="col-span-5 flex flex-col items-center justify-center text-slate-300 mt-20">
                              <Folder size={64} className="mb-2 opacity-20" />
                              <p className="text-sm">Esta pasta está vazia.</p>
                          </div>
                      ) : (
                        currentFiles.map(file => (
                            <div 
                                key={file.id} 
                                className="group flex flex-col items-center gap-2 p-4 rounded hover:bg-blue-50 border border-transparent hover:border-blue-100 cursor-pointer relative"
                                onDoubleClick={() => currentPath !== 'trash' && onOpenFile(file)}
                            >
                                <div className="w-12 h-12 flex items-center justify-center transition-transform group-hover:scale-105">
                                    {file.type === 'csv' ? <FileSpreadsheet size={40} className="text-green-600" /> : 
                                     file.type === 'doc' ? <FileText size={40} className="text-blue-700" /> :
                                     <File size={40} className="text-slate-400"/>}
                                </div>
                                <span className="text-xs text-center text-slate-700 font-medium line-clamp-2 w-full break-words leading-tight">{file.name}</span>
                                
                                {/* Context Actions */}
                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {currentPath === 'trash' ? (
                                        <button onClick={(e) => {e.stopPropagation(); onRestoreFile(file.id)}} className="p-1 bg-green-100 text-green-700 rounded hover:bg-green-200" title="Restaurar"><RotateCcw size={12}/></button>
                                    ) : (
                                        <button onClick={(e) => {e.stopPropagation(); onDeleteFile(file.id)}} className="p-1 bg-red-100 text-red-700 rounded hover:bg-red-200" title="Excluir"><Trash2 size={12}/></button>
                                    )}
                                </div>
                            </div>
                        ))
                      )}
                  </div>
              )}
          </div>
      </div>
      
      <div className="h-6 border-t border-slate-200 bg-slate-50 text-[10px] text-slate-400 flex items-center px-2 gap-4">
          <span>{currentFiles.length} itens</span>
          {currentFiles.length > 0 && <span>Tamanho: {currentFiles.length * 15} KB</span>}
      </div>
    </div>
  );
};
