import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpCircle,
  Building2,
  CheckCircle2,
  Footprints,
  Repeat,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { FLOOR_LABELS, type DirectionCue } from '../data/campusFcap';
import type { AccessibilityMode } from '../hooks/useAccessibilityMode';
import type { ComputedRoute } from '../utils/dijkstra';
import { LibrasCueCard } from './LibrasCueCard';

interface NavigationPanelProps {
  route: ComputedRoute | null;
  currentStepIndex: number;
  mode: AccessibilityMode;
  liveAnnouncement: string;
  onSelectStep: (stepIndex: number) => void;
  onNextStep: () => void;
  onRepeatSpeech: () => void;
  onReadBarrierAlerts: () => void;
}

function BigDirectionIcon({
  cue,
  className,
}: {
  cue: DirectionCue | 'chegou';
  className?: string;
}) {
  switch (cue) {
    case 'esquerda':
      return <ArrowLeft className={className} aria-hidden="true" />;
    case 'direita':
      return <ArrowRight className={className} aria-hidden="true" />;
    case 'subir':
      return <ArrowUpCircle className={className} aria-hidden="true" />;
    case 'descer':
      return <ArrowDownCircle className={className} aria-hidden="true" />;
    case 'atencao':
      return <AlertTriangle className={className} aria-hidden="true" />;
    case 'chegou':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'seguir':
    default:
      return <ArrowUp className={className} aria-hidden="true" />;
  }
}

export function NavigationPanel({
  route,
  currentStepIndex,
  mode,
  liveAnnouncement,
  onSelectStep,
  onNextStep,
  onRepeatSpeech,
  onReadBarrierAlerts,
}: NavigationPanelProps) {
  const isBlind = mode === 'blind';
  const isDeaf = mode === 'deaf';

  if (!route) {
    return (
      <section
        aria-label="Painel de navegação"
        className={
          isBlind
            ? 'rounded-2xl border-4 border-[#FFD700] bg-black p-6 text-[#FFD700]'
            : 'rounded-2xl border border-slate-200 bg-white p-6 text-slate-700 shadow-sm'
        }
      >
        <p className="text-lg font-bold">
          Não foi possível calcular uma rota entre os pontos selecionados.
        </p>
      </section>
    );
  }

  const currentStep = route.steps[currentStepIndex] ?? route.steps[0];
  const hasNextStep = currentStepIndex < route.steps.length - 1;
  const isBarrierStep = currentStep.isBarrier;
  const floorsSummary = route.floorsVisited.map((f) => FLOOR_LABELS[f]).join(' → ');

  return (
    <section
      aria-label="Instruções de navegação passo a passo"
      className={
        isBlind
          ? 'flex flex-col gap-4 rounded-2xl border-4 border-[#FFD700] bg-black p-4 text-white sm:p-6'
          : 'flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5'
      }
    >
      {/* Região aria-live="assertive" obrigatória para leitores de tela */}
      <div className="sr-only" aria-live="assertive" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Resumo da rota */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 ${
          isBlind
            ? 'border-2 border-[#FFD700] bg-neutral-950 text-[#FFD700]'
            : 'border border-slate-200 bg-slate-50 text-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold sm:text-base">
            <Footprints className="h-5 w-5 shrink-0" aria-hidden="true" />
            {route.totalDistanceMeters} m ({route.steps.length} passos)
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
              isBlind
                ? 'border border-[#FFD700] text-[#FFD700]'
                : 'bg-blue-100 text-blue-900'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            {floorsSummary}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {route.usesElevator && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${
                isBlind
                  ? 'border-2 border-white bg-black text-white'
                  : 'border border-teal-300 bg-teal-100 text-teal-900'
              }`}
            >
              Elevador Acessível
            </span>
          )}

          {route.hasInaccessibleSegments ? (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                isBlind
                  ? 'border-2 border-[#FFD700] bg-black text-[#FFD700]'
                  : 'border border-red-300 bg-red-100 text-red-900'
              }`}
            >
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              Contém {route.barrierNodes.length} barreira(s) / escada(s)
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                isBlind
                  ? 'border-2 border-white bg-black text-white'
                  : 'border border-emerald-300 bg-emerald-100 text-emerald-900'
              }`}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Rota 100% Acessível
            </span>
          )}
        </div>
      </div>

      {/* MODO SURDO: Cartão em alto destaque visual + Alerta pulsante + Card Libras */}
      {isDeaf && (
        <div className="space-y-4">
          <div
            className={`rounded-2xl border-4 p-5 transition-all ${
              isBarrierStep
                ? 'animate-barrier-alert border-red-600 bg-amber-50 text-slate-950'
                : 'border-blue-600 bg-blue-50 text-slate-950'
            }`}
          >
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div
                className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-white shadow-md ${
                  isBarrierStep ? 'bg-red-600' : 'bg-blue-600'
                }`}
              >
                <BigDirectionIcon cue={currentStep.librasCue} className="h-12 w-12" />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <div className="text-xs font-black uppercase tracking-wider text-blue-800">
                  Passo {currentStepIndex + 1} de {route.steps.length} • {currentStep.node.block} (
                  {FLOOR_LABELS[currentStep.node.floor]})
                </div>
                <p className="mt-1 text-2xl font-extrabold leading-snug text-slate-950 sm:text-3xl">
                  {currentStep.instruction}
                </p>
              </div>
            </div>

            {isBarrierStep && currentStep.barrierAlert && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-3 rounded-xl border-2 border-red-600 bg-red-600 p-3 text-white"
              >
                <AlertTriangle className="h-7 w-7 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-xs font-black uppercase tracking-wider">
                    Alerta Visual & Tátil —{' '}
                    {currentStep.node.barrierCode
                      ? `Barreira ${currentStep.node.barrierCode}`
                      : 'Escada sem elevador'}
                  </div>
                  <div className="text-base font-bold">{currentStep.barrierAlert}</div>
                </div>
              </div>
            )}
          </div>

          <LibrasCueCard cue={currentStep.librasCue} isBarrierAlert={isBarrierStep} />
        </div>
      )}

      {/* MODO CEGO: Alto Contraste WCAG AAA + Botões Amplos >= 56px + TTS */}
      {isBlind && (
        <div className="space-y-4">
          <div className="rounded-2xl border-4 border-[#FFD700] bg-black p-5">
            <div className="text-sm font-extrabold uppercase tracking-wider text-[#FFD700]">
              Passo {currentStepIndex + 1} de {route.steps.length} — {currentStep.node.block} (
              {FLOOR_LABELS[currentStep.node.floor]})
            </div>
            <p className="mt-2 text-2xl font-extrabold leading-relaxed text-white">
              {currentStep.instruction}
            </p>

            {isBarrierStep && currentStep.barrierAlert && (
              <div
                role="alert"
                className="mt-4 rounded-xl border-4 border-[#FFD700] bg-[#FFD700] p-4 text-black"
              >
                <div className="flex items-center gap-2 text-base font-black uppercase">
                  <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <span>
                    Alerta de Barreira {currentStep.node.barrierCode ?? '(Escada)'}
                  </span>
                </div>
                <p className="mt-1 text-lg font-bold">{currentStep.barrierAlert}</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={onRepeatSpeech}
              className="inline-flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-4 border-[#FFD700] bg-black px-4 py-3 text-base font-extrabold text-[#FFD700] hover:bg-neutral-900"
            >
              <Repeat className="h-5 w-5" aria-hidden="true" />
              <span>Repetir Instrução</span>
            </button>

            <button
              type="button"
              onClick={onNextStep}
              disabled={!hasNextStep}
              className="inline-flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-4 border-[#FFD700] bg-[#FFD700] px-4 py-3 text-base font-extrabold text-black disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SkipForward className="h-5 w-5" aria-hidden="true" />
              <span>Próximo Passo</span>
            </button>

            <button
              type="button"
              onClick={onReadBarrierAlerts}
              className="inline-flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-4 border-white bg-black px-4 py-3 text-base font-extrabold text-white hover:bg-neutral-900"
            >
              <Volume2 className="h-5 w-5" aria-hidden="true" />
              <span>Ler Alertas de Barreira</span>
            </button>
          </div>
        </div>
      )}

      {/* MODO PADRÃO: Passo ativo destacado */}
      {!isDeaf && !isBlind && (
        <div
          className={`rounded-xl border-2 p-4 ${
            isBarrierStep ? 'border-amber-400 bg-amber-50' : 'border-blue-200 bg-blue-50'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${
                isBarrierStep ? 'bg-amber-600' : 'bg-blue-600'
              }`}
            >
              <BigDirectionIcon cue={currentStep.librasCue} className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Passo {currentStepIndex + 1} de {route.steps.length} • {currentStep.node.block} (
                {FLOOR_LABELS[currentStep.node.floor]})
              </div>
              <p className="mt-0.5 text-base font-bold text-slate-900">{currentStep.instruction}</p>
              {isBarrierStep && currentStep.barrierAlert && (
                <p className="mt-1.5 text-sm font-semibold text-red-800">
                  ⚠ {currentStep.barrierAlert}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lista completa de etapas */}
      <div>
        <h2
          className={`mb-2 text-sm font-extrabold uppercase tracking-wider ${
            isBlind ? 'text-[#FFD700]' : 'text-slate-600'
          }`}
        >
          Roteiro Completo ({route.steps.length} etapas)
        </h2>

        <ol className="space-y-2">
          {route.steps.map((step) => {
            const isActive = step.stepIndex === currentStepIndex;
            const isPast = step.stepIndex < currentStepIndex;

            const itemStyle = isBlind
              ? isActive
                ? 'border-4 border-[#FFD700] bg-[#FFD700] text-black font-extrabold'
                : 'border-2 border-white bg-black text-white hover:border-[#FFD700]'
              : isActive
                ? 'border-2 border-blue-600 bg-blue-50 text-slate-950 font-semibold'
                : isPast
                  ? 'border border-slate-200 bg-slate-50 text-slate-500'
                  : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50';

            return (
              <li key={`${step.node.id}-${step.stepIndex}`}>
                <button
                  type="button"
                  onClick={() => onSelectStep(step.stepIndex)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`flex w-full cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    isBlind ? 'min-h-[56px]' : ''
                  } ${itemStyle}`}
                >
                  <span
                    className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      isBlind
                        ? isActive
                          ? 'bg-black text-[#FFD700]'
                          : 'bg-[#FFD700] text-black'
                        : isActive
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {step.stepIndex + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold">{step.node.name}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          isBlind
                            ? isActive
                              ? 'bg-black text-[#FFD700]'
                              : 'border border-[#FFD700] text-[#FFD700]'
                            : 'bg-slate-200/80 text-slate-700'
                        }`}
                      >
                        {step.node.block} • {FLOOR_LABELS[step.node.floor]}
                      </span>
                      {step.distanceFromPrevMeters > 0 && (
                        <span
                          className={`text-xs ${
                            isBlind
                              ? isActive
                                ? 'text-black'
                                : 'text-[#FFD700]'
                              : 'text-slate-500'
                          }`}
                        >
                          ({step.distanceFromPrevMeters} m)
                        </span>
                      )}
                      {step.edgeFromPrev?.transitionType === 'elevator' && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-extrabold ${
                            isBlind
                              ? 'border border-current bg-black text-white'
                              : 'bg-teal-100 text-teal-900'
                          }`}
                        >
                          Elevador
                        </span>
                      )}
                      {step.isBarrier && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-extrabold ${
                            isBlind
                              ? 'border border-current bg-black text-[#FFD700]'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {step.node.barrierCode ?? 'Escada'}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm leading-snug">{step.instruction}</p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
