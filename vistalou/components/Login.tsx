
import React from 'react';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#0D0D0D] relative overflow-hidden">
      {/* Elementos decorativos de fundo */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#FF4B4B]/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2"></div>

      <div className="w-full max-w-md space-y-8 z-10">
        <div className="card-premium rounded-[3rem] p-12 text-center shadow-2xl relative">
          {/* Foto de Perfil */}
          <div className="relative mx-auto w-32 h-32 mb-10 rounded-[2rem] overflow-hidden border-2 border-white/20 shadow-2xl shadow-black/50 bg-[#EAEAEA]">
            <img
              src="/assets/aistudio/background_83241875.png"
              alt="Foto de perfil Vista Loureiro"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center scale-125"
            />
          </div>

          <h1 className="text-2xl tracking-tight flex items-baseline justify-center gap-1 mb-10">
            <span className="text-zinc-200 font-light">vista</span>
            <span className="text-[#FF4B4B] font-black italic">loureiro</span>
          </h1>

          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="IDENTIFICADOR VL"
              className="w-full bg-[#080808] border border-[#262626] rounded-2xl px-6 py-4 text-zinc-200 focus:ring-2 focus:ring-[#FF4B4B] outline-none transition-all placeholder:text-zinc-800 font-bold text-xs tracking-widest uppercase"
            />
            <input 
              type="password" 
              placeholder="CHAVE DE ACESSO"
              className="w-full bg-[#080808] border border-[#262626] rounded-2xl px-6 py-4 text-zinc-200 focus:ring-2 focus:ring-[#FF4B4B] outline-none transition-all placeholder:text-zinc-800 font-bold text-xs tracking-widest uppercase"
            />
          </div>

          <button 
            onClick={onLogin}
            className="w-full mt-8 bg-[#FF4B4B] text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.3em] hover:bg-[#D43F3F] transition-all shadow-xl shadow-[#FF4B4B]/20 active:scale-95"
          >
            Acessar Terminal
          </button>

          <p className="mt-8 text-[10px] font-black text-zinc-600 uppercase tracking-widest">
            SISTEMA DE GESTÃO DE ALTA COSTURA v3.1
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
