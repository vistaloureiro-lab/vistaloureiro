
import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';

const CollectionGenerator: React.FC = () => {
  const [name, setName] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!name) return;
    setLoading(true);
    try {
      const pitch = await geminiService.generateCollectionPitch(name);
      setResult(pitch || 'Erro ao processar visão criativa.');
    } catch (error) {
      console.error(error);
      setResult('Interrupção no link neural. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-premium rounded-[2.5rem] p-10 relative overflow-hidden group">
      <div className="absolute -top-10 -right-10 text-[10rem] opacity-[0.01] font-black italic pointer-events-none group-hover:opacity-[0.03] transition-opacity">AI</div>
      
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-[#FF4B4B] rounded-2xl flex items-center justify-center text-xl shadow-lg shadow-[#FF4B4B]/30 text-white">
          🧠
        </div>
        <div>
          <h3 className="text-xl font-black text-[#F5F5DC] tracking-tight uppercase">Diretoria Criativa AI</h3>
          <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mt-1">Refino de Conceito by Gemini</p>
        </div>
      </div>
      
      <div className="space-y-8 relative z-10">
        <div>
          <label className="block text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] mb-3 ml-1">Conceito da Coleção</label>
          <div className="flex flex-col md:flex-row gap-4">
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Futurismo Minimalista 2026"
              className="flex-1 bg-[#0D0D0D] border border-[#262626] rounded-2xl px-6 py-4 text-zinc-200 focus:ring-2 focus:ring-[#FF4B4B] outline-none transition-all placeholder:text-zinc-800 font-medium"
            />
            <button 
              onClick={handleGenerate}
              disabled={loading}
              className="bg-[#FF4B4B] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-[#D43F3F] transition-all disabled:opacity-50 shadow-xl shadow-[#FF4B4B]/20 active:scale-95 whitespace-nowrap"
            >
              {loading ? 'PROCESSANDO...' : 'REFINAR IDEIA'}
            </button>
          </div>
        </div>

        {result && (
          <div className="mt-8 p-8 bg-[#0D0D0D] rounded-3xl border border-[#FF4B4B]/10 text-zinc-400 animate-in slide-in-from-top-4 duration-500">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#262626]">
              <div className="w-2 h-2 rounded-full bg-[#FF4B4B] shadow-[0_0_8px_#FF4B4B]"></div>
              <span className="text-[10px] font-black text-[#FF4B4B] uppercase tracking-widest">Estratégia Conceitual Gerada</span>
            </div>
            <div className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
              {result}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CollectionGenerator;
