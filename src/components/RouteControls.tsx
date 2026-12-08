import { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Eye,
  EyeOff,
  LocateFixed,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { FLOOR_LABELS, type CampusNode } from '../data/campusFcap';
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

const QUICK_DESTINATIONS: Array<{ id: string; label: string }> = [
  { id: 'c_0_diretoria', label: 'Diretoria (Bloco C)' },
  { id: 'biblioteca', label: 'Biblioteca (5º Andar)' },
  { id: 'c_5_informatica', label: 'Lab. Informática (5º Andar)' },
  { id: 'c_0_auditorio', label: 'Auditório Principal' },
  { id: 'c_3_professores', label: 'Sala Professores (Bloco C)' },
  { id: 'ab_1_professores', label: 'Sala Professores (Bloco A)' },
  { id: 'ab_1_informatica', label: 'Lab. Informática (Bloco A)' },
  { id: 'ab_1_secretaria_graduacao', label: 'Secretaria Graduação' },
  { id: 'secretaria', label: 'Pós-Graduação (2º Andar)' },
  { id: 'c_4_mestrado', label: 'Coord. Mestrado' },
];

function groupNodesByBlockAndFloor(nodes: CampusNode[]): Array<{
  label: string;
  items: CampusNode[];
}> {
  const groups = new Map<string, CampusNode[]>();

  for (const node of nodes) {
    const groupLabel =
      node.type === 'barrier'
        ? 'Barreiras Mapeadas (P1–P6 — Térreo)'
        : `${node.block} — ${FLOOR_LABELS[node.floor]}`;

    const list = groups.get(groupLabel) ?? [];
    list.push(node);
    groups.set(groupLabel, list);
  }

  return Array.from(groups.entries()).map(([label, items]) => ({ label, items }));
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
  const [searchQuery, setSearchQuery] = useState('');

  const groupedNodes = useMemo(() => groupNodesByBlockAndFloor(nodes), [nodes]);

  const searchResults = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return [];
    return nodes
      .filter((node) => {
        const haystack =
          `${node.name} ${node.block} ${FLOOR_LABELS[node.floor]} ${node.description ?? ''}`.toLowerCase();
        return haystack.includes(normalized);
      })
      .slice(0, 8);
  }, [nodes, searchQuery]);

  const selectClass = isBlind
    ? 'w-full min-h-[56px] rounded-lg border-2 border-[#FFD700] bg-black px-3 py-2 text-lg font-bold text-[#FFD700]'
    : 'w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-sm focus:border-blue-600';

  const actionButtonClass = isBlind
    ? 'inline-flex min-h-[56px] items-center justify-center gap-2 rounded-lg border-2 border-[#FFD700] bg-black px-4 py-3 text-base font-bold text-[#FFD700] hover:bg-neutral-900 cursor-pointer'
    : 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 cursor-pointer';

  return (
    <section
      aria-label="Planejamento de rota, busca de salas e localização"
      className={
        isBlind
          ? 'rounded-2xl border-4 border-[#FFD700] bg-black p-4 text-white'
          : 'rounded-2xl border border-slate-200 bg-white p-4 shadow-sm'
      }
    >
      {/* Busca rápida de salas, laboratórios, diretorias e setores */}
      <div className="mb-4">
        <label
          htmlFor="room-search-input"
          className={`mb-1 flex items-center gap-1.5 text-sm font-bold ${
            isBlind ? 'text-[#FFD700]' : 'text-slate-700'
          }`}
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>Buscar sala, laboratório, diretoria, secretaria ou bloco</span>
        </label>
        <input
          id="room-search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Ex.: Diretoria, Informática, Professores, Sala C-201, Mestrado, Auditório..."
          aria-label="Buscar destino interno por nome de sala, setor ou bloco"
          className={
            isBlind
              ? 'w-full min-h-[56px] rounded-lg border-2 border-[#FFD700] bg-black px-3 py-2 text-base font-bold text-white placeholder:text-neutral-400'
              : 'w-full min-h-[42px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white'
          }
        />

        {searchResults.length > 0 && (
          <ul
            aria-label="Resultados da busca de salas"
            className={`mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 ${
              isBlind ? 'border-2 border-[#FFD700] p-2 rounded-xl' : ''
            }`}
          >
            {searchResults.map((node) => (
              <li key={node.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChangeDestination(node.id);
                    setSearchQuery('');
                  }}
                  className={
                    isBlind
                      ? 'flex w-full min-h-[56px] items-center justify-between rounded-lg border-2 border-white bg-black px-3 py-2 text-left text-sm font-bold text-[#FFD700] hover:bg-neutral-900 cursor-pointer'
                      : 'flex w-full items-center justify-between rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-left text-xs font-semibold text-slate-900 hover:bg-blue-100 cursor-pointer'
                  }
                >
                  <span className="truncate pr-2">{node.name}</span>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-bold ${
                      isBlind ? 'bg-[#FFD700] text-black' : 'bg-white text-blue-800'
                    }`}
                  >
                    Ir para cá
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Atalhos rápidos de destinos mais procurados */}
      <div className="mb-4">
        <div
          className={`mb-1.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider ${
            isBlind ? 'text-[#FFD700]' : 'text-slate-500'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Destinos Rápidos (Plantas dos Blocos A, B e C)</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_DESTINATIONS.map((item) => {
            const active = destinationId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeDestination(item.id)}
                aria-pressed={active}
                className={
                  isBlind
                    ? active
                      ? 'min-h-[48px] rounded-lg border-2 border-[#FFD700] bg-[#FFD700] px-3 py-1.5 text-xs font-extrabold text-black cursor-pointer'
                      : 'min-h-[48px] rounded-lg border-2 border-[#FFD700] bg-black px-3 py-1.5 text-xs font-bold text-[#FFD700] hover:bg-neutral-900 cursor-pointer'
                    : active
                      ? 'rounded-full bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm cursor-pointer'
                      : 'rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 cursor-pointer'
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Seletores completos Origem / Destino agrupados por Bloco e Pavimento */}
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
            {groupedNodes.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.items.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.name}
                  </option>
                ))}
              </optgroup>
            ))}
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
            Destino (Sala, Laboratório ou Setor)
          </label>
          <select
            id="destination-select"
            value={destinationId}
            onChange={(e) => onChangeDestination(e.target.value)}
            className={selectClass}
            aria-label="Selecionar ponto de destino no campus"
          >
            {groupedNodes.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.items.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.name}
                  </option>
                ))}
              </optgroup>
            ))}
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
            Priorizar rota acessível (evitar escadas/barreiras e usar elevadores)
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
