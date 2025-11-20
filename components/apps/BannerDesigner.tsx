
import React, { useState } from 'react';
import { Layout, Type, Image, Download, CheckCircle } from 'lucide-react';

export const BannerDesigner: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
    const [title, setTitle] = useState('Título do Trabalho');
    const [layout, setLayout] = useState(0);
    const [isFinished, setIsFinished] = useState(false);

    const handleFinish = () => {
        setIsFinished(true);
        setTimeout(onFinish, 2000);
    };

    if (isFinished) {
        return (
            <div className="h-full flex flex-col items-center justify-center bg-green-50">
                <CheckCircle size={64} className="text-green-600 mb-4 animate-bounce" />
                <h2 className="text-2xl font-bold text-green-800">Banner Enviado!</h2>
                <p className="text-green-600">Aguardando aprovação do Congresso...</p>
            </div>
        );
    }

    return (
        <div className="h-full flex bg-slate-100">
            {/* Sidebar */}
            <div className="w-64 bg-white border-r border-slate-200 p-4 flex flex-col gap-4">
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Título</label>
                    <input value={title} onChange={e => setTitle(e.target.value)} className="w-full border p-2 rounded mt-1" />
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Layout</label>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                        <button onClick={() => setLayout(0)} className={`h-16 border-2 rounded ${layout === 0 ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}`}></button>
                        <button onClick={() => setLayout(1)} className={`h-16 border-2 rounded ${layout === 1 ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}`}></button>
                    </div>
                </div>
                <div className="flex-1"></div>
                <button onClick={handleFinish} className="w-full bg-purple-600 text-white py-3 rounded font-bold shadow hover:bg-purple-700">
                    Submeter ao Congresso
                </button>
            </div>

            {/* Canvas */}
            <div className="flex-1 p-8 overflow-auto flex justify-center items-center">
                <div className="bg-white shadow-2xl w-[800px] h-[1200px] p-8 flex flex-col transform scale-75 origin-top border border-slate-300">
                    {/* Banner Header */}
                    <div className="bg-blue-900 text-white p-6 text-center mb-8">
                        <h1 className="text-4xl font-bold uppercase mb-2">{title}</h1>
                        <p className="text-lg opacity-80">Autores: Estudante de Medicina, Prof. Eco</p>
                        <p className="text-sm opacity-60">Faculdade de Medicina - PIG IV</p>
                    </div>

                    {/* Content */}
                    <div className="flex-1 grid grid-cols-2 gap-8">
                        <div className="flex flex-col gap-8">
                            <div className="bg-slate-100 p-4 flex-1 rounded border border-slate-200">
                                <h3 className="font-bold text-blue-900 border-b border-blue-200 mb-2">INTRODUÇÃO</h3>
                                <div className="h-2 bg-slate-300 w-full mb-2 rounded"></div>
                                <div className="h-2 bg-slate-300 w-3/4 mb-2 rounded"></div>
                                <div className="h-2 bg-slate-300 w-full mb-2 rounded"></div>
                            </div>
                             <div className="bg-slate-100 p-4 flex-1 rounded border border-slate-200">
                                <h3 className="font-bold text-blue-900 border-b border-blue-200 mb-2">METODOLOGIA</h3>
                                <div className="h-2 bg-slate-300 w-full mb-2 rounded"></div>
                                <div className="h-2 bg-slate-300 w-full mb-2 rounded"></div>
                            </div>
                        </div>
                        <div className="flex flex-col gap-8">
                             <div className="bg-slate-100 p-4 flex-[2] rounded border border-slate-200 flex items-center justify-center">
                                <div className="text-slate-400 font-bold text-xl flex flex-col items-center">
                                    <Layout size={48} className="mb-2"/>
                                    GRÁFICOS
                                </div>
                            </div>
                             <div className="bg-slate-100 p-4 flex-1 rounded border border-slate-200">
                                <h3 className="font-bold text-blue-900 border-b border-blue-200 mb-2">CONCLUSÃO</h3>
                                <div className="h-2 bg-slate-300 w-full mb-2 rounded"></div>
                                <div className="h-2 bg-slate-300 w-5/6 mb-2 rounded"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
