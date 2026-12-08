import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import type { AccessibilityMode } from '../hooks/useAccessibilityMode';
import type { ComputedRoute } from '../utils/dijkstra';

interface DemoSimulatorBarProps {
  route: ComputedRoute | null;
  currentStepIndex: number;
  mode: AccessibilityMode;
  onPrevStep: () => void;
  onNextStep: () => void;
  onReset: () => void;
}

export function DemoSimulatorBar({
  route,
  currentStepIndex,
  mode,
  onPrevStep,
  onNextStep,
  onReset,
}: DemoSimulatorBarProps) {
  const isBlind = mode === 'blind';
  const totalSteps = route?.steps.length ?? 0;
  const currentStep = route?.steps[currentStepIndex];

  const canGoPrev = currentStepIndex > 0;
  const canGoNext = route !== null && currentStepIndex < totalSteps - 1;

  const btnClass = isBlind
    ? 'inline-flex min-h-[56px] items-center justify-center gap-1.5 rounded-xl border-2 border-[#FFD700] bg-black px-4 py-2 text-sm font-extrabold text-[#FFD700] hover:bg-neutral-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed'
    : 'inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 shadow-sm hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed';

  const primaryBtnClass = isBlind
    ? 'inline-flex min-h-[56px] items-center justify-center gap-1.5 rounded-xl border-4 border-[#FFD700] bg-[#FFD700] px-4 py-2 text-sm font-extrabold text-black disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed'
    : 'inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed';

  return (
    <aside
      aria-label="Simulador de avanço passo a passo para demonstração"
      className={`sticky bottom-0 z-[500] border-t px-4 py-3 shadow-lg ${
        isBlind
          ? 'border-t-4 border-[#FFD700] bg-black text-white'
          : 'border-slate-200 bg-white/95 text-slate-900 backdrop-blur'
      }`}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div
            className={`text-[11px] font-extrabold uppercase tracking-wider ${
              isBlind ? 'text-[#FFD700]' : 'text-slate-500'
            }`}
          >
            Simulador de Rota (Modo Demo)
          </div>
          <div className="truncate text-sm font-bold">
            {currentStep
              ? `Passo ${currentStepIndex + 1}/${totalSteps}: ${currentStep.node.name}`
              : 'Selecione origem e destino para simular'}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPrevStep}
            disabled={!canGoPrev}
            aria-label="Passo anterior na simulação"
            className={btnClass}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Passo Anterior</span>
          </button>

          <button
            type="button"
            onClick={onNextStep}
            disabled={!canGoNext}
            aria-label="Avançar para o próximo passo na simulação"
            className={primaryBtnClass}
          >
            <span>Avançar Passo</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={!route}
            aria-label="Reiniciar simulação no ponto de origem"
            className={btnClass}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
