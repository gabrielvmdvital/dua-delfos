import { EarOff, EyeOff, Map as MapIcon } from 'lucide-react';
import type { AccessibilityMode } from '../hooks/useAccessibilityMode';

interface ModeSelectorProps {
  mode: AccessibilityMode;
  onSelectMode: (mode: AccessibilityMode) => void;
}

const MODE_OPTIONS: Array<{
  id: AccessibilityMode;
  label: string;
  shortDesc: string;
  icon: typeof MapIcon;
}> = [
  {
    id: 'standard',
    label: 'Modo Padrão',
    shortDesc: 'Mapa completo e filtros de rota',
    icon: MapIcon,
  },
  {
    id: 'deaf',
    label: 'Modo Surdo / Libras',
    shortDesc: 'Setas grandes, alertas táteis e Libras',
    icon: EarOff,
  },
  {
    id: 'blind',
    label: 'Modo Cego / Voz',
    shortDesc: 'Alto contraste WCAG AAA e voz pt-BR',
    icon: EyeOff,
  },
];

export function ModeSelector({ mode, onSelectMode }: ModeSelectorProps) {
  const isBlind = mode === 'blind';

  return (
    <nav aria-label="Seletor de modo de acessibilidade" className="w-full">
      <div
        role="radiogroup"
        aria-label="Modo de operação acessível"
        className="grid grid-cols-1 gap-2 sm:grid-cols-3"
      >
        {MODE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const active = mode === option.id;

          const baseClasses =
            'flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all cursor-pointer focus-visible:outline-none';

          const styleClasses = isBlind
            ? active
              ? 'min-h-[56px] border-4 border-[#FFD700] bg-[#FFD700] text-black font-extrabold'
              : 'min-h-[56px] border-2 border-[#FFD700] bg-black text-[#FFD700] hover:bg-neutral-900 font-bold'
            : active
              ? 'border-2 border-blue-600 bg-blue-600 text-white shadow-md'
              : 'border-2 border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50';

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${option.label}: ${option.shortDesc}`}
              onClick={() => onSelectMode(option.id)}
              className={`${baseClasses} ${styleClasses}`}
            >
              <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-sm font-bold leading-tight sm:text-base">{option.label}</div>
                <div
                  className={`text-xs leading-snug ${
                    isBlind
                      ? active
                        ? 'text-black'
                        : 'text-white'
                      : active
                        ? 'text-blue-100'
                        : 'text-slate-500'
                  }`}
                >
                  {option.shortDesc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
