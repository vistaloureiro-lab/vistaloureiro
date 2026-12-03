
import React, { useState, useRef, useEffect } from 'react';
import { OSForm } from '../types';

type SubPage = 'all' | 'creation' | 'review' | 'alteration' | 'approved';

interface CreationSectorProps {
  serviceOrders: OSForm[];
  setServiceOrders: React.Dispatch<React.SetStateAction<OSForm[]>>;
}

const CreationSector: React.FC<CreationSectorProps> = ({ serviceOrders, setServiceOrders }) => {
  const [activeSubPage, setActiveSubPage] = useState<SubPage>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreatingOS, setIsCreatingOS] = useState(false);
  const [editingOSId, setEditingOSId] = useState<string | null>(null);
  const [viewerImageUrl, setViewerImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const initialFormState = {
    cliente: '', colegioEmpresa: '', contato: '', detalhesTecnicos: '',
    tiposProdutos: [], status: '', prazo: new Date().toISOString().split('T')[0],
    vendedor: '', fichaTecnica: null
  };

  const [formData, setFormData] = useState<Omit<OSForm, 'id' | 'timestamp' | 'produtos'>>(initialFormState);

  const tiposDisponiveis = ['ALGODÃO', 'DRY', 'PIQUET PA', 'PV', 'DIGITAL'];
  const vendedoresDisponiveis = ['RAPHAEL LOUREIRO', 'RL CAMISAS'];
  const statusDisponiveis = ['CRIAÇÃO', 'ALTERAÇÃO', 'ENVIAR PARA CLIENTE', 'APROVADO PELO CLIENTE'];

  const generatedOSName = () => {
    const num = editingOSId ? editingOSId.split('-').pop() : String(serviceOrders.length + 1).padStart(3, '0');
    const name = formData.cliente.trim().split(' ')[0].toUpperCase() || '...';
    return `OS ${num} - ${name}`;
  };

  const resetForm = () => { setFormData(initialFormState); setEditingOSId(null); setIsCreatingOS(false); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.cliente || !formData.status) return alert("Preencha cliente e status.");
    
    const finalName = generatedOSName();
    const now = Date.now();

    if (editingOSId) {
      setServiceOrders(prev => prev.map(os => os.id === editingOSId ? { ...os, ...formData, produtos: finalName, timestamp: now } : os));
    } else {
      const newOrder: OSForm = { ...formData, produtos: finalName, id: `OS-${new Date().getFullYear()}-${String(serviceOrders.length + 1).padStart(3, '0')}`, timestamp: now };
      setServiceOrders(prev => [newOrder, ...prev]);
    }
    resetForm();
  };

  const handleEditOS = (os: OSForm) => {
    setFormData({ ...os });
    setEditingOSId(os.id);
    setIsCreatingOS(true);
  };

  const getDisplayOrders = () => {
    const base = serviceOrders.filter(os => os.cliente.toLowerCase().includes(searchTerm.toLowerCase()) || os.id.toLowerCase().includes(searchTerm.toLowerCase()));
    if (activeSubPage === 'all') return base;
    const map: Record<string, string> = { creation: 'CRIAÇÃO', review: 'ENVIAR PARA CLIENTE', alteration: 'ALTERAÇÃO', approved: 'APROVADO PELO CLIENTE' };
    return base.filter(os => os.status === map[activeSubPage]);
  };

  if (isCreatingOS) {
    return (
      <div className="animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between mb-8">
          <button onClick={resetForm} className="px-6 py-3 bg-[#141414] border border-[#262626] rounded-xl text-[10px] font-black uppercase text-zinc-500 hover:text-white transition-all">← Cancelar</button>
          <h3 className="text-sm font-black text-[#F5F5DC] uppercase tracking-widest italic">{generatedOSName()}</h3>
        </div>

        <form onSubmit={handleSubmit} className="card-premium p-10 rounded-[2.5rem] space-y-8 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Cliente</label>
              <input required name="cliente" value={formData.cliente} onChange={e => setFormData(p => ({...p, cliente: e.target.value}))} className="w-full bg-[#0D0D0D] border border-[#262626] rounded-2xl p-4 text-white focus:ring-1 focus:ring-[#FF4B4B] outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Status</label>
              <select required value={formData.status} onChange={e => setFormData(p => ({...p, status: e.target.value}))} className="w-full bg-[#0D0D0D] border border-[#262626] rounded-2xl p-4 text-white focus:ring-1 focus:ring-[#FF4B4B] outline-none uppercase font-bold text-xs appearance-none cursor-pointer">
                <option value="">Selecione...</option>
                {statusDisponiveis.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Layout</label>
            <div onClick={() => fileInputRef.current?.click()} className="w-full aspect-video bg-[#0A0A0A] border-2 border-dashed border-[#262626] rounded-[2rem] flex items-center justify-center cursor-pointer group hover:border-[#FF4B4B]/30 overflow-hidden relative">
              <input type="file" ref={fileInputRef} onChange={e => {
                const f = e.target.files?.[0];
                if (f) { const r = new FileReader(); r.onloadend = () => setFormData(p => ({...p, fichaTecnica: r.result as string})); r.readAsDataURL(f); }
              }} className="hidden" accept="image/*" />
              {formData.fichaTecnica ? <img src={formData.fichaTecnica} className="w-full h-full object-contain p-4" /> : <div className="text-center opacity-30 group-hover:opacity-100 transition-opacity"><span className="text-3xl">🖼️</span><p className="text-[10px] font-black mt-2 uppercase">Anexar Arte</p></div>}
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-[#1A1A1A]">
            <button type="submit" className="px-12 py-4 bg-[#FF4B4B] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all">Salvar e Sincronizar</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
        <input type="text" placeholder="Filtrar por nome ou OS..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full lg:max-w-md bg-[#141414] border border-[#262626] rounded-full py-4 px-8 text-white focus:ring-1 focus:ring-[#FF4B4B] outline-none font-bold text-xs uppercase" />
        <button onClick={() => setIsCreatingOS(true)} className="w-full lg:w-auto px-10 py-4 bg-[#FF4B4B] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all">+ Nova Ordem</button>
      </div>

      <div className="flex gap-8 border-b border-[#1A1A1A] pb-2 overflow-x-auto whitespace-nowrap scrollbar-hide">
        {['all', 'creation', 'review', 'alteration', 'approved'].map(tab => (
          <button key={tab} onClick={() => setActiveSubPage(tab as SubPage)} className={`pb-4 text-[10px] font-black uppercase tracking-widest relative transition-colors ${activeSubPage === tab ? 'text-[#FF4B4B]' : 'text-zinc-600 hover:text-zinc-400'}`}>
            {tab === 'all' ? 'FLUXO TOTAL' : tab === 'creation' ? 'CRIAÇÃO' : tab === 'review' ? 'ENVIO' : tab === 'alteration' ? 'ALTERAÇÃO' : 'APROVADO'}
            {activeSubPage === tab && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#FF4B4B] shadow-[0_0_10px_#FF4B4B]"></div>}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3">
        {getDisplayOrders().map(os => (
          <div key={os.id} onClick={() => handleEditOS(os)} className="card-premium p-4 px-8 rounded-2xl border border-white/5 flex items-center justify-between gap-4 cursor-pointer group hover:border-[#FF4B4B]/30 transition-all">
            <div className="flex items-center gap-6">
              <div className="w-12 h-10 bg-[#0A0A0A] rounded-lg border border-[#262626] overflow-hidden flex items-center justify-center">
                {os.fichaTecnica ? <img src={os.fichaTecnica} className="w-full h-full object-cover" /> : <span className="text-[8px] font-bold text-zinc-800">SEM ARTE</span>}
              </div>
              <div>
                <h4 className="font-black text-white text-sm uppercase italic group-hover:text-[#FF4B4B] transition-colors">{os.produtos}</h4>
                <p className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">{os.cliente} • {os.id}</p>
              </div>
            </div>
            <span className={`px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all ${os.status === 'APROVADO PELO CLIENTE' ? 'bg-green-500/10 border-green-500 text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.1)]' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}>
              {os.status}
            </span>
          </div>
        ))}
      </div>

      {viewerImageUrl && (
        <div className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-8 backdrop-blur-md animate-in fade-in" onClick={() => setViewerImageUrl(null)}>
          <img src={viewerImageUrl} className="max-w-full max-h-full rounded-2xl shadow-2xl animate-in zoom-in-95" />
        </div>
      )}
    </div>
  );
};

export default CreationSector;
