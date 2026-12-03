
import React, { useState } from 'react';
import { OSForm, DriveFile } from '../types';

interface DriveViewProps {
  serviceOrders: OSForm[];
}

const DriveView: React.FC<DriveViewProps> = ({ serviceOrders }) => {
  const [viewerImageUrl, setViewerImageUrl] = useState<string | null>(null);

  const driveFiles: DriveFile[] = [
    ...serviceOrders
      .filter(os => os.fichaTecnica)
      .map(os => ({
        id: `img-${os.id}`,
        name: `LAYOUT_${os.produtos.replace(/\s+/g, '_')}.png`,
        type: 'image' as const,
        url: os.fichaTecnica!,
        updatedAt: new Date(os.timestamp).toLocaleDateString('pt-BR')
      })),
    { id: 's1', name: 'GUIA_ESTILO_VISTALOUREIRO.pdf', type: 'pdf', updatedAt: '15/05/2024' }
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="bg-[#141414] rounded-[2.5rem] border border-[#262626] overflow-hidden shadow-2xl">
        <div className="grid grid-cols-12 gap-4 p-8 border-b border-[#262626] bg-[#0A0A0A] text-[9px] font-black text-zinc-600 uppercase tracking-widest">
          <div className="col-span-8">Nome do Ativo</div>
          <div className="col-span-4 text-right">Data</div>
        </div>

        <div className="divide-y divide-zinc-900/50">
          {driveFiles.map(file => (
            <div 
              key={file.id} 
              onClick={() => file.url && setViewerImageUrl(file.url)}
              className="grid grid-cols-12 gap-4 p-6 items-center hover:bg-white/5 transition-all cursor-pointer group"
            >
              <div className="col-span-8 flex items-center gap-6">
                <span className="text-2xl group-hover:scale-110 transition-transform">
                  {file.type === 'image' ? '🖼️' : file.type === 'pdf' ? '📄' : '📊'}
                </span>
                <div>
                  <h4 className="text-zinc-300 font-bold text-sm uppercase group-hover:text-white transition-colors">{file.name}</h4>
                  <span className="text-[9px] font-black text-[#FF4B4B]/50 uppercase tracking-widest">{file.type}</span>
                </div>
              </div>
              <div className="col-span-4 text-right text-[10px] font-black text-zinc-600 uppercase">
                {file.updatedAt}
              </div>
            </div>
          ))}

          {driveFiles.length === 0 && (
            <div className="p-20 text-center text-zinc-800 font-black uppercase text-[10px] tracking-[0.4em]">Nenhum arquivo sincronizado</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-[#141414] to-[#0A0A0A] p-8 rounded-[2rem] border border-[#262626]">
          <div className="text-2xl mb-4">☁️</div>
          <h3 className="font-black text-white text-[10px] uppercase tracking-widest mb-2">Sincronização Automática</h3>
          <p className="text-xs text-zinc-600 leading-relaxed">Qualquer alteração na OS reflete instantaneamente no seu repositório de ativos digitais.</p>
        </div>
        <div className="bg-gradient-to-br from-[#141414] to-[#0A0A0A] p-8 rounded-[2rem] border border-[#262626]">
          <div className="text-2xl mb-4">🔒</div>
          <h3 className="font-black text-white text-[10px] uppercase tracking-widest mb-2">Armazenamento Local</h3>
          <p className="text-xs text-zinc-600 leading-relaxed">Seus dados são armazenados de forma persistente no seu navegador para acesso offline rápido.</p>
        </div>
      </div>

      {viewerImageUrl && (
        <div className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-8 backdrop-blur-md animate-in fade-in" onClick={() => setViewerImageUrl(null)}>
          <img src={viewerImageUrl} className="max-w-full max-h-full rounded-2xl shadow-2xl animate-in zoom-in-95" />
        </div>
      )}
    </div>
  );
};

export default DriveView;
