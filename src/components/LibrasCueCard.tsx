import {
  AlertTriangle,
  ArrowDown,
  ArrowDownCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpCircle,
  CheckCircle2,
  Hand,
} from 'lucide-react';
import type { LibrasCue } from '../data/campusFcap';

interface LibrasCueCardProps {
  cue: LibrasCue;
  isBarrierAlert?: boolean;
}

const CUE_CONFIG: Record<
  LibrasCue,
  {
    title: string;
    gloss: string;
    gestureHint: string;
    bgClass: string;
    borderClass: string;
  }
> = {
  seguir: {
    title: 'Seguir em frente',
    gloss: 'LIBRAS: SINAL DE SEGUIR / FRENTE',
    gestureHint: 'Mão aberta apontando para a frente com movimento contínuo.',
    bgClass: 'bg-sky-50 text-sky-950',
    borderClass: 'border-sky-400',
  },
  esquerda: {
    title: 'Virar à esquerda',
    gloss: 'LIBRAS: SINAL DE ESQUERDA',
    gestureHint: 'Mão em configuração direcional apontando e girando para a esquerda.',
    bgClass: 'bg-indigo-50 text-indigo-950',
    borderClass: 'border-indigo-400',
  },
  direita: {
    title: 'Virar à direita',
    gloss: 'LIBRAS: SINAL DE DIREITA',
    gestureHint: 'Mão em configuração direcional apontando e girando para a direita.',
    bgClass: 'bg-indigo-50 text-indigo-950',
    borderClass: 'border-indigo-400',
  },
  subir: {
    title: 'Subir de andar (Elevador / Escada)',
    gloss: 'LIBRAS: SINAL DE SUBIR / ANDAR SUPERIOR',
    gestureHint: 'Mão com palma para cima elevando-se verticalmente indicando pavimento superior.',
    bgClass: 'bg-teal-50 text-teal-950',
    borderClass: 'border-teal-500',
  },
  descer: {
    title: 'Descer de andar (Elevador / Escada)',
    gloss: 'LIBRAS: SINAL DE DESCER / ANDAR INFERIOR',
    gestureHint: 'Mão com palma voltada para baixo descendo suavemente indicando pavimento inferior.',
    bgClass: 'bg-teal-50 text-teal-950',
    borderClass: 'border-teal-500',
  },
  atencao: {
    title: 'Atenção: Barreira física',
    gloss: 'LIBRAS: SINAL DE ATENÇÃO / CUIDADO',
    gestureHint: 'Expressão facial de alerta e mãos indicando obstáculo à frente.',
    bgClass: 'bg-amber-50 text-amber-950',
    borderClass: 'border-amber-500',
  },
  chegou: {
    title: 'Você chegou ao destino',
    gloss: 'LIBRAS: SINAL DE CHEGAR / CONCLUÍDO',
    gestureHint: 'Mãos encontrando o ponto final indicando chegada ao local.',
    bgClass: 'bg-emerald-50 text-emerald-950',
    borderClass: 'border-emerald-500',
  },
};

function LibrasAnimatedVisual({ cue }: { cue: LibrasCue }) {
  switch (cue) {
    case 'seguir':
      return (
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-inner">
          <ArrowUp className="h-12 w-12 animate-bounce" aria-hidden="true" />
          <Hand className="absolute bottom-1.5 right-1.5 h-5 w-5 opacity-90" aria-hidden="true" />
        </div>
      );
    case 'esquerda':
      return (
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-inner">
          <ArrowLeft className="h-12 w-12 animate-pulse" aria-hidden="true" />
          <Hand className="absolute bottom-1.5 right-1.5 h-5 w-5 opacity-90" aria-hidden="true" />
        </div>
      );
    case 'direita':
      return (
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-inner">
          <ArrowRight className="h-12 w-12 animate-pulse" aria-hidden="true" />
          <Hand className="absolute bottom-1.5 right-1.5 h-5 w-5 opacity-90" aria-hidden="true" />
        </div>
      );
    case 'subir':
      return (
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-inner">
          <ArrowUpCircle className="h-12 w-12 animate-bounce" aria-hidden="true" />
          <Hand className="absolute bottom-1.5 right-1.5 h-5 w-5 opacity-90" aria-hidden="true" />
        </div>
      );
    case 'descer':
      return (
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-inner">
          <ArrowDownCircle className="h-12 w-12 animate-bounce" aria-hidden="true" />
          <Hand className="absolute bottom-1.5 right-1.5 h-5 w-5 opacity-90" aria-hidden="true" />
        </div>
      );
    case 'atencao':
      return (
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-red-600 text-white shadow-inner">
          <AlertTriangle className="h-12 w-12 animate-pulse" aria-hidden="true" />
          <ArrowDown className="sr-only" aria-hidden="true" />
        </div>
      );
    case 'chegou':
      return (
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-inner">
          <CheckCircle2 className="h-12 w-12" aria-hidden="true" />
          <Hand className="absolute bottom-1.5 right-1.5 h-5 w-5 opacity-90" aria-hidden="true" />
        </div>
      );
  }
}

export function LibrasCueCard({ cue, isBarrierAlert = false }: LibrasCueCardProps) {
  const config = CUE_CONFIG[cue];

  return (
    <div
      data-libras-cue={cue}
      aria-label={`Sinal em Libras: ${config.title}`}
      className={`rounded-2xl border-2 p-4 transition-all ${config.bgClass} ${config.borderClass} ${
        isBarrierAlert ? 'animate-barrier-alert' : ''
      }`}
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div className="shrink-0">
          <LibrasAnimatedVisual cue={cue} />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide">
            <Hand className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sinal em Libras</span>
          </div>
          <h3 className="mt-1 text-xl font-extrabold">{config.title}</h3>
          <p className="text-xs font-bold tracking-wide opacity-80">{config.gloss}</p>
          <p className="mt-1 text-sm">{config.gestureHint}</p>
          <p className="mt-2 text-xs opacity-75">
            Intérprete 3D completo disponível no botão flutuante do <strong>VLibras (Gov.br)</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
