
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DriveView from './components/DriveView';
import CollectionGenerator from './components/CollectionGenerator';
import CreationSector from './components/CreationSector';
import FabricCalculator from './components/FabricCalculator';
import { OSForm } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('projects');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [serviceOrders, setServiceOrders] = useState<OSForm[]>(() => {
    try {
      const saved = localStorage.getItem('vl_central_data');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Erro ao carregar banco de dados:", e);
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('vl_central_data', JSON.stringify(serviceOrders));
  }, [serviceOrders]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  // Componente de Cabeçalho Reutilizável Interno
  const PageHeader = ({ title, subtitle, accent }: { title: string, subtitle?: string, accent: string }) => (
    <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
      <div className="flex items-center gap-6">
        <button 
          onClick={toggleSidebar}
          className="p-3 bg-[#141414] rounded-xl border border-[#262626] text-white hover:text-[#FF4B4B] transition-all"
        >
          <div className="w-6 h-5 flex flex-col justify-between">
            <span className={`w-full h-[2px] bg-current transition-all ${!isSidebarOpen ? '' : 'rotate-45 translate-y-[9px]'}`}></span>
            <span className={`w-3/4 h-[2px] bg-current transition-all ${!isSidebarOpen ? '' : 'opacity-0'}`}></span>
            <span className={`w-full h-[2px] bg-current transition-all ${!isSidebarOpen ? '' : '-rotate-45 -translate-y-[9px]'}`}></span>
          </div>
        </button>
        <div>
          <h2 className="text-4xl font-black text-[#F5F5DC] tracking-tighter leading-tight uppercase">
            {title} <span className="text-[#FF4B4B]">{accent}</span>
          </h2>
          <p className="text-zinc-500 text-xs font-black uppercase tracking-[0.3em] mt-2">{subtitle || 'VISTALOUREIRO Intelligence'}</p>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-4 bg-[#141414] p-2 pr-6 rounded-full border border-[#262626]">
        <div className="w-10 h-10 rounded-full overflow-hidden border border-[#262626] bg-[#EAEAEA] shrink-0 shadow-lg">
          <img
            src="/assets/aistudio/background_83241875.png"
            alt="Foto de perfil Vista Loureiro"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center scale-125"
          />
        </div>
        <p className="text-[10px] font-black text-white uppercase tracking-widest">Acesso Premium</p>
      </div>
    </header>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <PageHeader title="Painel" accent="Executivo" subtitle="Métricas em Tempo Real" />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {[
                { label: 'Fluxo de OS', val: serviceOrders.length, icon: '📋' },
                { label: 'Em Criação', val: serviceOrders.filter(o => o.status === 'CRIAÇÃO').length, icon: '🎨' },
                { label: 'Aprovados', val: serviceOrders.filter(o => o.status === 'APROVADO PELO CLIENTE').length, icon: '✅' },
                { label: 'Ativos Cloud', val: serviceOrders.filter(o => o.fichaTecnica).length, icon: '☁️' },
              ].map((stat, i) => (
                <div key={i} className="card-premium p-8 rounded-[2rem] group hover:border-[#FF4B4B]/30 transition-all">
                  <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-3">{stat.label}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-black text-white">{stat.val}</span>
                    <span className="text-2xl opacity-10 group-hover:opacity-100 transition-opacity">{stat.icon}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <CollectionGenerator />
              </div>
              <div className="bg-[#141414] rounded-[2.5rem] p-10 border border-[#262626] flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-[#FF4B4B] rounded-2xl flex items-center justify-center text-xl mb-6 shadow-xl shadow-[#FF4B4B]/20 text-white">📂</div>
                  <h3 className="text-xl font-black text-white uppercase mb-4 tracking-tighter">Backup Centralizado</h3>
                  <p className="text-zinc-500 text-xs leading-relaxed mb-8">Todos os dados de confecção são espelhados automaticamente no seu repositório local.</p>
                </div>
                <button onClick={() => setActiveTab('drive')} className="w-full bg-white text-black py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-[#F5F5DC] transition-all">Explorar Pastas</button>
              </div>
            </div>
          </div>
        );
      case 'projects':
        return (
          <div className="animate-in fade-in duration-700">
            <PageHeader title="Setor de" accent="Criação" subtitle="Gestão de Ativos Digitais" />
            <CreationSector serviceOrders={serviceOrders} setServiceOrders={setServiceOrders} />
          </div>
        );
      case 'fabric-calculator':
        return (
          <div className="animate-in fade-in duration-700">
            <PageHeader title="Cálculo de" accent="Malha" subtitle="Estimativa de Rendimento de Tecido" />
            <FabricCalculator />
          </div>
        );
      case 'drive':
        return (
          <div className="animate-in fade-in duration-700">
            <PageHeader title="Repositório" accent="Drive" subtitle="Histórico de Layouts e Moldes" />
            <DriveView serviceOrders={serviceOrders} />
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <PageHeader title="Página em" accent="Construção" />
            <button onClick={() => setActiveTab('dashboard')} className="px-10 py-4 bg-[#141414] border border-[#262626] rounded-2xl text-[10px] font-black uppercase text-zinc-500 hover:text-white transition-all">Voltar ao Início</button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex overflow-x-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main className={`flex-1 p-6 md:p-12 min-h-screen transition-all duration-500 ${isSidebarOpen ? 'lg:ml-72' : 'ml-0'}`}>
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
