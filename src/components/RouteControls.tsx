import { ArrowRightLeft, LocateFixed, QrCode, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import type { CampusNode } from '../data/campusFcap';
import type { AccessibilityMode } from '../hooks/useAccessibilityMode';

interface RouteControlsProps {
  nodes: CampusNode[];
  originId: string;
  destinationId: string;
  avoidBarriers: boolean;
  mode: AccessibilityMode;
  blindTextOnly: boolean;
  gpsStatus: string | null;
  onChangeOrigin: (id: string) => void;
  onChangeDestination: (id: string) => void;
  onSwapEndpoints: () => void;
  onToggleAvoidBarriers: (value: boolean) => void;
  onOpenQrModal: () => void;
  onUseGps: () => void;
  onToggleBlindTextOnly: () => void;
}

export function RouteControls({
  nodes,
  originId,
  destinationId,
  avoidBarriers,
  mode,
  blindTextOnly,
  gpsStatus,
  onChangeOrigin,
  onChangeDestination,
  onSwapEndpoints,
  onToggleAvoidBarriers,
  onOpenQrModal,
  onUseGps,
  onToggleBlindTextOnly,
}: RouteControlsProps) {
  const isBlind = mode === 'blind';

  const keyNodes = nodes.filter((n) => n.type !== 'barrier');
  const barrierNodes = nodes.filter((n) => n.type === 'barrier');

  const selectClass = isBlind
    ? 'w-full min-h-[56px] rounded-lg border-2 border-[#FFD700] bg-black px-3 py-2 text-lg font-bold text-[#FFD700]'
    : 'w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-sm focus:border-blue-600';

  const actionButtonClass = isBlind
    ? 'inline-flex min-h-[56px] items-center justify-center gap-2 rounded-lg border-2 border-[#FFD700] bg-black px-4 py-3 text-base font-bold text-[#FFD700] hover:bg-neutral-900 cursor-pointer'
    : 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 cursor-pointer';

  return (
    <section
      aria-label="Planejamento de rota e localização"
      className={
        isBlind
          ? 'rounded-2xl border-4 border-[#FFD700] bg-black p-4 text-white'
          : 'rounded-2xl border border-slate-200 bg-white p-4 shadow-sm'
      }
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
        <div>
          <label
            htmlFor="origin-select"
            className={`mb-1 block text-sm font-bold ${isBlind ? 'text-[#FFD700]' : 'text-slate-700'}`}
          >
            Origem (Onde você está)
          </label>
          <select
            id="origin-select"
            value={originId}
            onChange={(e) => onChangeOrigin(e.target.value)}
            className={selectClass}
            aria-label="Selecionar ponto de origem no campus"
          >
            <optgroup label="Pontos Principais do Campus">
              {keyNodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Pontos com Barreiras Mapeadas (P1–P6)">
              {barrierNodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={onSwapEndpoints}
            aria-label="Inverter origem e destino"
            title="Inverter origem e destino"
            className={
              isBlind
                ? 'inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-lg border-2 border-[#FFD700] bg-black text-[#FFD700] hover:bg-neutral-900 cursor-pointer'
                : 'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 cursor-pointer'
            }
          >
            <ArrowRightLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div>
          <label
            htmlFor="destination-select"
            className={`mb-1 block text-sm font-bold ${isBlind ? 'text-[#FFD700]' : 'text-slate-700'}`}
          >
            Destino (Para onde quer ir)
          </label>
          <select
            id="destination-select"
            value={destinationId}
            onChange={(e) => onChangeDestination(e.target.value)}
            className={selectClass}
            aria-label="Selecionar ponto de destino no campus"
          >
            <optgroup label="Pontos Principais do Campus">
              {keyNodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Pontos com Barreiras Mapeadas (P1–P6)">
              {barrierNodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <label
          htmlFor="avoid-barriers-checkbox"
          className={`inline-flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 ${
            isBlind
              ? 'min-h-[56px] border-2 border-white bg-black text-[#FFD700]'
              : 'border border-emerald-200 bg-emerald-50 text-emerald-950'
          }`}
        >
          <input
            id="avoid-barriers-checkbox"
            type="checkbox"
            checked={avoidBarriers}
            onChange={(e) => onToggleAvoidBarriers(e.target.checked)}
            className="h-5 w-5 accent-emerald-600"
          />
          <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="text-sm font-bold sm:text-base">
            Priorizar rota acessível (evitar escadas/barreiras)
          </span>
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenQrModal}
            aria-label="Abrir leitor de QR Code do totem para definir localização atual"
            className={
              isBlind
                ? 'inline-flex min-h-[56px] items-center justify-center gap-2 rounded-lg border-4 border-[#FFD700] bg-[#FFD700] px-4 py-3 text-base font-extrabold text-black cursor-pointer'
                : 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer'
            }
          >
            <QrCode className="h-5 w-5" aria-hidden="true" />
            <span>Escanear QR Code (Totem)</span>
          </button>

          <button
            type="button"
            onClick={onUseGps}
            aria-label="Usar GPS do dispositivo para localizar o ponto mais próximo no campus"
            className={actionButtonClass}
          >
            <LocateFixed className="h-5 w-5" aria-hidden="true" />
            <span>Usar meu GPS</span>
          </button>

          {isBlind && (
            <button
              type="button"
              onClick={onToggleBlindTextOnly}
              aria-pressed={blindTextOnly}
              aria-label={
                blindTextOnly
                  ? 'Exibir mapa visual novamente'
                  : 'Alternar para visualização somente texto e lista ocultando o mapa'
              }
              className={actionButtonClass}
            >
              {blindTextOnly ? (
                <>
                  <Eye className="h-5 w-5" aria-hidden="true" />
                  <span>Exibir Mapa Visual</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                  <span>Somente Texto/Lista</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {gpsStatus && (
        <p
          role="status"
          className={`mt-2 text-sm font-medium ${isBlind ? 'text-[#FFD700]' : 'text-slate-600'}`}
        >
          {gpsStatus}
        </p>
      )}
    </section>
  );
}
