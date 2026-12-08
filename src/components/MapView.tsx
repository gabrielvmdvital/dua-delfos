import { useEffect, useMemo } from 'react';
import L from 'leaflet';
import { Layers } from 'lucide-react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import {
  ALL_FLOORS,
  CAMPUS_NODES,
  CAMPUS_NODE_MAP,
  FCAP_CENTER,
  FLOOR_LABELS,
  type CampusNode,
  type FloorLevel,
} from '../data/campusFcap';
import type { ComputedRoute } from '../utils/dijkstra';

interface MapViewProps {
  route: ComputedRoute | null;
  currentNodeId: string;
  activeFloor: FloorLevel;
  onSelectFloor: (floor: FloorLevel) => void;
  onSelectNodeAsOrigin?: (nodeId: string) => void;
  onSelectNodeAsDestination?: (nodeId: string) => void;
}

function getCategoryVisual(node: CampusNode): { color: string; shortTag: string } {
  switch (node.type) {
    case 'elevator':
      return { color: '#0d9488', shortTag: 'ELV' };
    case 'stairs':
      return { color: '#d97706', shortTag: 'ESC' };
    case 'admin':
      return { color: '#7c3aed', shortTag: 'ADM' };
    case 'lab':
      return { color: '#0891b2', shortTag: 'LAB' };
    case 'classroom':
      return { color: '#2563eb', shortTag: 'SAL' };
    case 'auditorium':
      return { color: '#e11d48', shortTag: 'AUD' };
    case 'entrance':
      return { color: '#0284c7', shortTag: 'ENT' };
    case 'building':
      return { color: '#1d4ed8', shortTag: 'BLC' };
    case 'service':
    default:
      return { color: '#3b82f6', shortTag: '' };
  }
}

function createCampusNodeIcon(
  node: CampusNode,
  isOrigin: boolean,
  isDestination: boolean,
): L.DivIcon {
  const { color, shortTag } = getCategoryVisual(node);
  const bg = isOrigin ? '#0284c7' : isDestination ? '#16a34a' : color;
  const badge = isOrigin ? 'INÍCIO' : isDestination ? 'FIM' : '';
  const isSquare = node.type === 'elevator';

  return L.divIcon({
    className: 'custom-campus-marker',
    html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
      <div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:${
        isSquare ? '7px' : '9999px'
      };background:${bg};border:3px solid #ffffff;color:#ffffff;font-size:9px;font-weight:900;box-shadow:0 2px 6px rgba(0,0,0,0.4);">
        ${shortTag}
      </div>
      ${
        badge
          ? `<span style="margin-top:2px;padding:1px 5px;border-radius:4px;background:${bg};color:#fff;font-size:10px;font-weight:800;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.3);">${badge}</span>`
          : ''
      }
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function createBarrierIcon(code: string): L.DivIcon {
  return L.divIcon({
    className: 'custom-barrier-marker',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:#dc2626;border:3px solid #fde047;color:#ffffff;font-size:11px;font-weight:900;box-shadow:0 2px 8px rgba(0,0,0,0.45);transform:translate(-50%,-50%);">
      ${code}
    </div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

const USER_MARKER_ICON = L.divIcon({
  className: 'custom-user-marker',
  html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
    <div style="width:22px;height:22px;border-radius:9999px;background:#facc15;border:4px solid #0f172a;box-shadow:0 0 0 6px rgba(250,204,21,0.45);"></div>
    <span style="margin-top:3px;padding:1px 6px;border-radius:9999px;background:#0f172a;color:#facc15;font-size:10px;font-weight:800;white-space:nowrap;">VOCÊ</span>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

function MapViewportSync({
  route,
  currentNodeId,
}: {
  route: ComputedRoute | null;
  currentNodeId: string;
}) {
  const map = useMap();

  useEffect(() => {
    if (!route || route.nodes.length === 0) return;

    if (route.nodes.length === 1) {
      map.setView([route.nodes[0].lat, route.nodes[0].lng], 19, { animate: true });
      return;
    }

    const bounds = L.latLngBounds(route.nodes.map((n) => [n.lat, n.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 19 });
  }, [map, route]);

  useEffect(() => {
    const activeNode = CAMPUS_NODE_MAP[currentNodeId];
    if (activeNode) {
      map.panTo([activeNode.lat, activeNode.lng], { animate: true });
    }
  }, [map, currentNodeId]);

  return null;
}

export function MapView({
  route,
  currentNodeId,
  activeFloor,
  onSelectFloor,
  onSelectNodeAsOrigin,
  onSelectNodeAsDestination,
}: MapViewProps) {
  const currentNode = CAMPUS_NODE_MAP[currentNodeId] ?? CAMPUS_NODES[0];

  const visibleNodes = useMemo(
    () => CAMPUS_NODES.filter((node) => node.floor === activeFloor),
    [activeFloor],
  );

  const routeSegments = useMemo(() => {
    if (!route) return [];
    return route.edges
      .map((edge, idx) => {
        const fromNode = CAMPUS_NODE_MAP[edge.from];
        const toNode = CAMPUS_NODE_MAP[edge.to];
        if (!fromNode || !toNode) return null;
        const onActiveFloor = fromNode.floor === activeFloor && toNode.floor === activeFloor;
        return {
          key: `${edge.from}-${edge.to}-${idx}`,
          positions: [
            [fromNode.lat, fromNode.lng],
            [toNode.lat, toNode.lng],
          ] as [[number, number], [number, number]],
          accessible: edge.accessible,
          onActiveFloor,
        };
      })
      .filter((seg): seg is NonNullable<typeof seg> => seg !== null);
  }, [route, activeFloor]);

  const renderNodeMarker = (node: CampusNode) => {
    const isBarrier = node.type === 'barrier' || Boolean(node.barrierCode);
    const isOrigin = route?.origin.id === node.id;
    const isDestination = route?.destination.id === node.id;

    const icon = isBarrier
      ? createBarrierIcon(node.barrierCode ?? '!')
      : createCampusNodeIcon(node, Boolean(isOrigin), Boolean(isDestination));

    return (
      <Marker key={node.id} position={[node.lat, node.lng]} icon={icon}>
        <Popup>
          <div className="min-w-[220px] space-y-1.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                {node.block} • {FLOOR_LABELS[node.floor]}
              </span>
            </div>
            <div className="font-bold text-slate-900">{node.name}</div>
            {node.barrierAlert && (
              <div className="rounded border border-red-200 bg-red-50 p-2 text-xs font-semibold text-red-800">
                {node.barrierAlert}
              </div>
            )}
            {node.description && <p className="text-xs text-slate-600">{node.description}</p>}
            {node.qrCodeId && (
              <p className="font-mono text-[11px] text-slate-500">Totem QR: {node.qrCodeId}</p>
            )}
            <div className="mt-1 flex gap-1.5">
              {onSelectNodeAsOrigin && (
                <button
                  type="button"
                  onClick={() => onSelectNodeAsOrigin(node.id)}
                  className="flex-1 cursor-pointer rounded bg-slate-800 px-2 py-1.5 text-xs font-semibold text-white hover:bg-slate-900"
                >
                  Origem
                </button>
              )}
              {onSelectNodeAsDestination && (
                <button
                  type="button"
                  onClick={() => onSelectNodeAsDestination(node.id)}
                  className="flex-1 cursor-pointer rounded bg-blue-600 px-2 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Ir para cá
                </button>
              )}
            </div>
          </div>
        </Popup>
      </Marker>
    );
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Seletor de Pavimentos (Térreo ao 5º Andar) */}
      <div
        role="tablist"
        aria-label="Selecionar pavimento exibido no mapa"
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
      >
        <span className="inline-flex items-center gap-1 px-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">
          <Layers className="h-4 w-4 text-blue-600" aria-hidden="true" />
          Pavimento:
        </span>

        {ALL_FLOORS.map((floor) => {
          const isSelected = activeFloor === floor;
          const isOnRoute = route?.floorsVisited.includes(floor) ?? false;
          const floorCount = CAMPUS_NODES.filter((n) => n.floor === floor).length;

          return (
            <button
              key={floor}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-label={`Exibir ${FLOOR_LABELS[floor]} (${floorCount} pontos mapeados)`}
              onClick={() => onSelectFloor(floor)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-blue-50'
              }`}
            >
              <span>{FLOOR_LABELS[floor]}</span>
              {isOnRoute && (
                <span
                  title="Pavimento utilizado na rota atual"
                  className={`h-2 w-2 rounded-full ${isSelected ? 'bg-amber-300' : 'bg-emerald-500'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Container Leaflet */}
      <div
        className="relative h-[380px] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm sm:h-[460px] lg:h-[520px]"
        aria-label={`Mapa interativo do campus FCAP - UPE — exibindo ${FLOOR_LABELS[activeFloor]}`}
      >
        <MapContainer center={FCAP_CENTER} zoom={18} scrollWheelZoom className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={20}
          />

          <MapViewportSync route={route} currentNodeId={currentNodeId} />

          {routeSegments.map((seg) => (
            <Polyline
              key={seg.key}
              positions={seg.positions}
              pathOptions={{
                color: seg.accessible ? '#16a34a' : '#dc2626',
                weight: seg.onActiveFloor ? 6 : 3,
                opacity: seg.onActiveFloor ? 0.92 : 0.28,
                dashArray: !seg.accessible
                  ? '10, 8'
                  : seg.onActiveFloor
                    ? undefined
                    : '4, 6',
              }}
            />
          ))}

          {visibleNodes.map(renderNodeMarker)}

          {currentNode && currentNode.floor === activeFloor && (
            <Marker
              position={[currentNode.lat, currentNode.lng]}
              icon={USER_MARKER_ICON}
              zIndexOffset={1000}
            >
              <Popup>
                <div className="text-xs font-bold text-slate-900">
                  Sua posição atual ({FLOOR_LABELS[currentNode.floor]}): {currentNode.name}
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>

        {/* Legenda flutuante do mapa */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap gap-2 rounded-xl bg-white/95 px-3 py-2 text-xs font-semibold text-slate-800 shadow-md backdrop-blur">
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded bg-teal-600" />
            ELV Elevador
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-violet-600" />
            ADM Diretoria/Sec.
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-cyan-600" />
            LAB Labs
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            SAL Salas
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-full border border-yellow-300 bg-red-600" />
            Barreiras P1–P6
          </span>
        </div>
      </div>
    </div>
  );
}
