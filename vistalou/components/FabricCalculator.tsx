import React, { useState, useEffect } from 'react';
import { FabricOptionId, FabricCalculationRecord } from '../types';

type CalculatorTab = 'fabric' | 'quantities' | 'result';

interface FabricOptionSpec {
  id: FabricOptionId;
  optionLabel: string;
  name: string;
  description: string;
  camisetaRuleLabel: string;
  babylookRuleLabel: string;
  metersPerCamiseta: number;
  metersPerBabylook: number;
}

const FABRIC_OPTIONS: Record<FabricOptionId, FabricOptionSpec> = {
  piquet_algodao: {
    id: 'piquet_algodao',
    optionLabel: 'Opção 1',
    name: 'Piquet/Algodão',
    description: 'Rendimento diferenciado para modelagem tradicional e babylook.',
    camisetaRuleLabel: '2 camisas a cada 1,20 m',
    babylookRuleLabel: '2 babylooks a cada 1,00 m',
    metersPerCamiseta: 1.2 / 2,
    metersPerBabylook: 1.0 / 2,
  },
  dry_180: {
    id: 'dry_180',
    optionLabel: 'Opção 2',
    name: 'DRY - 1,80m',
    description: 'Malha esportiva com largura de 1,80 m e rendimento uniforme.',
    camisetaRuleLabel: '1,5 camiseta a cada 1,00 m',
    babylookRuleLabel: '1,5 babylook a cada 1,00 m',
    metersPerCamiseta: 1 / 1.5,
    metersPerBabylook: 1 / 1.5,
  },
};

const STORAGE_KEY = 'vl_fabric_calculations';

const formatMeters = (value: number): string =>
  value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const FabricCalculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CalculatorTab>('fabric');
  const [selectedFabric, setSelectedFabric] = useState<FabricOptionId | null>(null);
  const [camisetas, setCamisetas] = useState<number>(0);
  const [babylooks, setBabylooks] = useState<number>(0);
  const [referenceNote, setReferenceNote] = useState<string>('');
  const [savedFeedback, setSavedFeedback] = useState<boolean>(false);

  const [history, setHistory] = useState<FabricCalculationRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (error) {
      console.error('Erro ao carregar histórico de cálculos:', error);
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
      console.error('Erro ao salvar histórico de cálculos:', error);
    }
  }, [history]);

  const activeSpec = selectedFabric ? FABRIC_OPTIONS[selectedFabric] : null;
  const totalPieces = camisetas + babylooks;
  const camisetaMeters = activeSpec ? camisetas * activeSpec.metersPerCamiseta : 0;
  const babylookMeters = activeSpec ? babylooks * activeSpec.metersPerBabylook : 0;
  const totalMeters = camisetaMeters + babylookMeters;

  const canGoToQuantities = selectedFabric !== null;
  const canCalculateResult = selectedFabric !== null && totalPieces > 0;

  const handleSelectFabric = (id: FabricOptionId) => {
    setSelectedFabric(id);
    setSavedFeedback(false);
  };

  const handleQuantityChange = (type: 'camiseta' | 'babylook', rawValue: string) => {
    const parsed = parseInt(rawValue, 10);
    const safeValue = Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
    if (type === 'camiseta') {
      setCamisetas(safeValue);
    } else {
      setBabylooks(safeValue);
    }
    setSavedFeedback(false);
  };

  const adjustQuantity = (type: 'camiseta' | 'babylook', delta: number) => {
    if (type === 'camiseta') {
      setCamisetas((prev) => Math.max(0, prev + delta));
    } else {
      setBabylooks((prev) => Math.max(0, prev + delta));
    }
    setSavedFeedback(false);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCalculateResult) return;
    setActiveTab('result');
  };

  const handleSaveRecord = () => {
    if (!activeSpec || totalPieces === 0) return;

    const record: FabricCalculationRecord = {
      id: `CALC-${Date.now()}`,
      fabricId: activeSpec.id,
      fabricLabel: activeSpec.name,
      camisetas,
      babylooks,
      camisetaMeters,
      babylookMeters,
      totalMeters,
      referenceNote: referenceNote.trim() || undefined,
      timestamp: Date.now(),
    };

    setHistory((prev) => [record, ...prev]);
    setSavedFeedback(true);
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleReset = () => {
    setSelectedFabric(null);
    setCamisetas(0);
    setBabylooks(0);
    setReferenceNote('');
    setSavedFeedback(false);
    setActiveTab('fabric');
  };

  const tabs: { id: CalculatorTab; label: string; enabled: boolean }[] = [
    { id: 'fabric', label: '1. Tipo de Malha', enabled: true },
    { id: 'quantities', label: '2. Camiseta e Babylook', enabled: canGoToQuantities },
    { id: 'result', label: '3. Quantidade Necessária', enabled: canCalculateResult },
  ];

  return (
    <div className="space-y-10">
      {/* Navegação em Abas do Fluxo */}
      <div
        role="tablist"
        aria-label="Etapas do cálculo de malha"
        className="flex flex-wrap items-center gap-2 p-1.5 bg-[#141414] border border-[#262626] rounded-2xl w-full md:w-fit print:hidden"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={!tab.enabled}
              onClick={() => tab.enabled && setActiveTab(tab.id)}
              className={`px-5 py-3 rounded-xl text-xs font-bold tracking-wide transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4B4B] ${
                isActive
                  ? 'bg-[#FF4B4B] text-white'
                  : tab.enabled
                  ? 'text-zinc-300 hover:bg-[#1E1E1E] hover:text-white'
                  : 'text-zinc-600 cursor-not-allowed'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Etapa 1: Seleção da Malha */}
      {activeTab === 'fabric' && (
        <section className="card-premium rounded-[2rem] p-8 md:p-10 space-y-8 border border-[#262626]">
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-[#F5F5DC] tracking-tight">
              Selecione o tipo de malha
            </h3>
            <p className="text-sm text-zinc-400">
              Escolha a malha utilizada na produção para aplicar o rendimento correto por peça.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {(Object.values(FABRIC_OPTIONS) as FabricOptionSpec[]).map((option) => {
              const isSelected = selectedFabric === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelectFabric(option.id)}
                  aria-pressed={isSelected}
                  className={`text-left p-7 rounded-2xl border transition-colors flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4B4B] ${
                    isSelected
                      ? 'bg-[#1B1212] border-[#FF4B4B]'
                      : 'bg-[#0D0D0D] border-[#262626] hover:border-zinc-600'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-semibold text-zinc-400">
                        {option.optionLabel}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          isSelected ? 'text-[#FF4B4B]' : 'text-zinc-500'
                        }`}
                      >
                        {isSelected ? 'Selecionada' : 'Selecionar'}
                      </span>
                    </div>

                    <h4 className="text-xl font-bold text-white tracking-tight">
                      {option.name}
                    </h4>

                    <p className="text-sm text-zinc-400 leading-relaxed">
                      {option.description}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-[#262626] space-y-2 text-sm tabular-nums">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-zinc-400">Camiseta</span>
                      <span className="font-semibold text-[#F5F5DC]">
                        {option.camisetaRuleLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-zinc-400">Babylook</span>
                      <span className="font-semibold text-[#F5F5DC]">
                        {option.babylookRuleLabel}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#262626]">
            <p className="text-sm text-zinc-400">
              {activeSpec
                ? `Malha escolhida: ${activeSpec.name}`
                : 'Selecione Opção 1 ou Opção 2 para continuar.'}
            </p>
            <button
              type="button"
              disabled={!canGoToQuantities}
              onClick={() => setActiveTab('quantities')}
              className="px-7 py-3.5 bg-[#FF4B4B] text-white rounded-xl font-bold text-sm tracking-wide hover:bg-[#e03e3e] transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Definir Quantidades →
            </button>
          </div>
        </section>
      )}

      {/* Etapa 2: Aba para definir quantidade de Camiseta e Babylook */}
      {activeTab === 'quantities' && activeSpec && (
        <form
          onSubmit={handleCalculate}
          className="card-premium rounded-[2rem] p-8 md:p-10 space-y-8 border border-[#262626]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#262626]">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span>{activeSpec.optionLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{activeSpec.name}</span>
              </div>
              <h3 className="text-2xl font-bold text-[#F5F5DC] tracking-tight">
                Quantidade de Camiseta e Babylook
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('fabric')}
              className="px-4 py-2.5 bg-[#0D0D0D] border border-[#262626] rounded-xl text-xs font-semibold text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors whitespace-nowrap shrink-0"
            >
              Trocar Malha
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Camiseta */}
            <div className="bg-[#0D0D0D] border border-[#262626] rounded-2xl p-6 space-y-5">
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="qty-camiseta"
                  className="text-lg font-bold text-white"
                >
                  Camiseta
                </label>
                <span className="text-xs text-zinc-400 tabular-nums">
                  {activeSpec.camisetaRuleLabel}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => adjustQuantity('camiseta', -1)}
                  aria-label="Diminuir quantidade de camisetas"
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[#141414] border border-[#262626] text-white text-lg font-bold hover:border-[#FF4B4B] transition-colors"
                >
                  −
                </button>
                <input
                  id="qty-camiseta"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={camisetas}
                  onChange={(e) => handleQuantityChange('camiseta', e.target.value)}
                  className="w-full min-h-[44px] bg-[#141414] border border-[#262626] rounded-xl px-4 py-2.5 text-center text-xl font-bold text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#FF4B4B]"
                />
                <button
                  type="button"
                  onClick={() => adjustQuantity('camiseta', 1)}
                  aria-label="Aumentar quantidade de camisetas"
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[#141414] border border-[#262626] text-white text-lg font-bold hover:border-[#FF4B4B] transition-colors"
                >
                  +
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  {[5, 10, 20, 50].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => adjustQuantity('camiseta', inc)}
                      className="px-3 py-1.5 rounded-lg bg-[#141414] border border-[#262626] text-xs font-semibold text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors tabular-nums"
                    >
                      +{inc}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-zinc-400 tabular-nums">
                  {formatMeters(camisetaMeters)} m
                </span>
              </div>
            </div>

            {/* Babylook */}
            <div className="bg-[#0D0D0D] border border-[#262626] rounded-2xl p-6 space-y-5">
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="qty-babylook"
                  className="text-lg font-bold text-white"
                >
                  Babylook
                </label>
                <span className="text-xs text-zinc-400 tabular-nums">
                  {activeSpec.babylookRuleLabel}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => adjustQuantity('babylook', -1)}
                  aria-label="Diminuir quantidade de babylooks"
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[#141414] border border-[#262626] text-white text-lg font-bold hover:border-[#FF4B4B] transition-colors"
                >
                  −
                </button>
                <input
                  id="qty-babylook"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={babylooks}
                  onChange={(e) => handleQuantityChange('babylook', e.target.value)}
                  className="w-full min-h-[44px] bg-[#141414] border border-[#262626] rounded-xl px-4 py-2.5 text-center text-xl font-bold text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#FF4B4B]"
                />
                <button
                  type="button"
                  onClick={() => adjustQuantity('babylook', 1)}
                  aria-label="Aumentar quantidade de babylooks"
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[#141414] border border-[#262626] text-white text-lg font-bold hover:border-[#FF4B4B] transition-colors"
                >
                  +
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  {[5, 10, 20, 50].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => adjustQuantity('babylook', inc)}
                      className="px-3 py-1.5 rounded-lg bg-[#141414] border border-[#262626] text-xs font-semibold text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors tabular-nums"
                    >
                      +{inc}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-zinc-400 tabular-nums">
                  {formatMeters(babylookMeters)} m
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="calc-note"
              className="block text-xs font-semibold text-zinc-400"
            >
              Referência do pedido ou cliente (opcional)
            </label>
            <input
              id="calc-note"
              type="text"
              value={referenceNote}
              onChange={(e) => setReferenceNote(e.target.value)}
              placeholder="Ex: Uniforme Colégio Central - Lote 1"
              className="w-full bg-[#0D0D0D] border border-[#262626] rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#FF4B4B]"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#262626]">
            <p className="text-sm text-zinc-400 tabular-nums">
              {totalPieces > 0
                ? `${totalPieces} ${totalPieces === 1 ? 'peça informada' : 'peças informadas'} · Prévia: ${formatMeters(totalMeters)} m`
                : 'Informe ao menos 1 camiseta ou babylook para calcular.'}
            </p>
            <button
              type="submit"
              disabled={!canCalculateResult}
              className="px-7 py-3.5 bg-[#FF4B4B] text-white rounded-xl font-bold text-sm tracking-wide hover:bg-[#e03e3e] transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Calcular Quantidade de Malha
            </button>
          </div>
        </form>
      )}

      {/* Etapa 3: Resultado Final */}
      {activeTab === 'result' && activeSpec && (
        <section
          id="printable-fabric-sheet"
          className="card-premium rounded-[2rem] p-8 md:p-10 space-y-8 border border-[#262626] print:bg-white print:text-zinc-900 print:border-zinc-300 print:rounded-xl print:shadow-none print:p-6"
        >
          {/* Cabeçalho exclusivo de impressão */}
          <div className="hidden print:flex items-center justify-between pb-4 border-b border-zinc-300">
            <div>
              <h2 className="text-lg font-bold text-zinc-900">VISTALOUREIRO — Ficha de Cálculo de Malha</h2>
              <p className="text-xs text-zinc-600">Estimativa de rendimento para corte e produção</p>
            </div>
            <span className="text-xs text-zinc-600 tabular-nums">
              {new Date().toLocaleDateString('pt-BR')} · {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#262626] print:border-zinc-300">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-zinc-400 print:text-zinc-600">
                <span>{activeSpec.optionLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{activeSpec.name}</span>
                {referenceNote.trim() && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{referenceNote.trim()}</span>
                  </>
                )}
              </div>
              <h3 className="text-2xl font-bold text-[#F5F5DC] print:text-zinc-900 tracking-tight">
                Quantidade necessária de malha
              </h3>
              <p className="text-sm text-zinc-400 print:text-zinc-700">
                Para produzir{' '}
                <span className="text-white print:text-zinc-900 font-semibold tabular-nums">
                  {camisetas} {camisetas === 1 ? 'camiseta' : 'camisetas'}
                </span>{' '}
                e{' '}
                <span className="text-white print:text-zinc-900 font-semibold tabular-nums">
                  {babylooks} {babylooks === 1 ? 'babylook' : 'babylooks'}
                </span>{' '}
                na malha <span className="text-white print:text-zinc-900 font-semibold">{activeSpec.name}</span>.
              </p>
            </div>

            <div className="md:text-right">
              <p className="text-xs font-semibold text-zinc-400 print:text-zinc-600 mb-1">
                Total de malha necessária
              </p>
              <p className="text-4xl md:text-5xl font-black text-[#FF4B4B] print:text-zinc-900 tabular-nums tracking-tight">
                {formatMeters(totalMeters)} m
              </p>
            </div>
          </div>

          {/* Tabela de Detalhamento */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#262626] print:border-zinc-300 text-xs font-semibold text-zinc-400 print:text-zinc-600">
                  <th className="py-3 pr-4">Modelo</th>
                  <th className="py-3 px-4 text-right">Quantidade</th>
                  <th className="py-3 px-4">Rendimento Aplicado</th>
                  <th className="py-3 pl-4 text-right">Malha Necessária</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E1E1E] print:divide-zinc-200 text-sm tabular-nums">
                <tr>
                  <td className="py-4 pr-4 font-semibold text-white print:text-zinc-900">Camiseta</td>
                  <td className="py-4 px-4 text-right text-zinc-200 print:text-zinc-800">{camisetas}</td>
                  <td className="py-4 px-4 text-zinc-400 print:text-zinc-600">{activeSpec.camisetaRuleLabel}</td>
                  <td className="py-4 pl-4 text-right font-semibold text-white print:text-zinc-900">
                    {formatMeters(camisetaMeters)} m
                  </td>
                </tr>
                <tr>
                  <td className="py-4 pr-4 font-semibold text-white print:text-zinc-900">Babylook</td>
                  <td className="py-4 px-4 text-right text-zinc-200 print:text-zinc-800">{babylooks}</td>
                  <td className="py-4 px-4 text-zinc-400 print:text-zinc-600">{activeSpec.babylookRuleLabel}</td>
                  <td className="py-4 pl-4 text-right font-semibold text-white print:text-zinc-900">
                    {formatMeters(babylookMeters)} m
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="border-t border-[#262626] print:border-zinc-300 text-sm font-bold tabular-nums">
                  <td className="pt-4 pr-4 text-[#F5F5DC] print:text-zinc-900">Total</td>
                  <td className="pt-4 px-4 text-right text-[#F5F5DC] print:text-zinc-900">{totalPieces} peças</td>
                  <td className="pt-4 px-4 text-zinc-400 print:text-zinc-600 font-normal">{activeSpec.name}</td>
                  <td className="pt-4 pl-4 text-right text-[#FF4B4B] print:text-zinc-900">
                    {formatMeters(totalMeters)} m
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#262626] print:hidden">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('quantities')}
                className="px-5 py-3 bg-[#0D0D0D] border border-[#262626] rounded-xl text-sm font-semibold text-zinc-200 hover:border-zinc-500 transition-colors whitespace-nowrap shrink-0"
              >
                ← Alterar Quantidades
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-3 bg-[#0D0D0D] border border-[#262626] rounded-xl text-sm font-semibold text-zinc-400 hover:text-white hover:border-zinc-500 transition-colors whitespace-nowrap shrink-0"
              >
                Novo Cálculo
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-6 py-3 bg-[#0D0D0D] border border-[#262626] text-white rounded-xl font-bold text-sm tracking-wide hover:border-zinc-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4B4B]"
              >
                Imprimir
              </button>
              <button
                type="button"
                onClick={handleSaveRecord}
                disabled={savedFeedback}
                className="px-7 py-3 bg-[#FF4B4B] text-white rounded-xl font-bold text-sm tracking-wide hover:bg-[#e03e3e] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {savedFeedback ? 'Cálculo Salvo no Histórico' : 'Salvar no Histórico'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Histórico de Cálculos Salvos */}
      <section className="card-premium rounded-[2rem] p-8 border border-[#262626] space-y-6 print:hidden">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-[#F5F5DC]">
            Histórico de Cálculos
          </h3>
          <span className="text-xs text-zinc-400 tabular-nums">
            {history.length} {history.length === 1 ? 'registro' : 'registros'}
          </span>
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-zinc-500 py-4">
            Nenhum cálculo salvo ainda. Após preencher as quantidades, salve o resultado para consultá-lo aqui.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#262626] text-xs font-semibold text-zinc-400">
                  <th className="py-3 pr-4">Malha</th>
                  <th className="py-3 px-4">Referência</th>
                  <th className="py-3 px-4 text-right">Camisetas</th>
                  <th className="py-3 px-4 text-right">Babylooks</th>
                  <th className="py-3 px-4 text-right">Total de Malha</th>
                  <th className="py-3 pl-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E1E1E] text-sm tabular-nums">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 pr-4 font-semibold text-white">
                      {item.fabricLabel}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400">
                      {item.referenceNote || new Date(item.timestamp).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-3.5 px-4 text-right text-zinc-200">
                      {item.camisetas}
                    </td>
                    <td className="py-3.5 px-4 text-right text-zinc-200">
                      {item.babylooks}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#FF4B4B]">
                      {formatMeters(item.totalMeters)} m
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord(item.id)}
                        className="text-xs font-semibold text-zinc-500 hover:text-[#FF4B4B] transition-colors"
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default FabricCalculator;
