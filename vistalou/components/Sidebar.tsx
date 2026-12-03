
import React from 'react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, onClose }) => {
  const menuItems = [
    { id: 'projects', label: 'Setor de Criação', icon: '🎨' },
    { id: 'fabric-calculator', label: 'Cálculo de Malha', icon: '📏' },
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'drive', label: 'Arquivos Drive', icon: '📂' },
    { id: 'inventory', label: 'Almoxarifado', icon: '🧵' },
    { id: 'settings', label: 'Configurações', icon: '⚙️' },
  ];

  return (
    <>
      {/* Overlay para fechar ao clicar fora (mobile) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`w-72 bg-[#080808] border-r border-[#1A1A1A] h-screen text-zinc-500 flex flex-col fixed left-0 top-0 z-[70] transition-transform duration-500 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-0 lg:opacity-0 lg:pointer-events-none'
      }`}>
        <div className="p-10 flex flex-col items-center relative">
          {/* Botão de fechar para mobile */}
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 text-zinc-600 hover:text-[#FF4B4B] lg:hidden"
          >
            ✕
          </button>

          {/* Logo Icon L (Versão anterior) */}
          <div className="w-16 h-16 bg-[#141414] rounded-xl border border-[#262626] flex items-center justify-center mb-6 relative shadow-2xl">
             <div className="text-white text-4xl font-serif italic relative select-none">
               L
               <div className="absolute -bottom-1 -right-1 w-4 h-1 bg-[#FF4B4B] rounded-full"></div>
             </div>
          </div>
          <h1 className="text-lg tracking-tight flex items-baseline gap-0.5">
            <span className="text-zinc-200 font-light">vista</span>
            <span className="text-[#FF4B4B] font-black italic">loureiro</span>
          </h1>
        </div>
        
        <nav className="flex-1 px-6 space-y-3">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (window.innerWidth < 1024) onClose();
              }}
              className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 group ${
                activeTab === item.id 
                  ? 'bg-[#FF4B4B] text-white shadow-lg shadow-[#FF4B4B]/20' 
                  : 'hover:bg-[#141414] hover:text-[#F5F5DC]'
              }`}
            >
              <span className={`text-xl transition-transform duration-300 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'}`}>
                {item.icon}
              </span>
              <span className="font-bold text-xs uppercase tracking-[0.15em]">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6">
          <div className="bg-[#050505] p-5 rounded-3xl border border-[#1A1A1A] shadow-inner">
            <div className="flex justify-between items-center mb-3">
              <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Produção Semanal</p>
              <span className="text-[10px] text-[#FF4B4B] font-black">88%</span>
            </div>
            <div className="w-full bg-[#1A1A1A] h-1.5 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-[#FF4B4B] to-[#FF8080] h-full w-[88%] rounded-full shadow-[0_0_10px_rgba(255,75,75,0.4)]"></div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
