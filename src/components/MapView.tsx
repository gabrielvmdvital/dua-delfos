import { useEffect, useMemo } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import {
  CAMPUS_NODES,
  CAMPUS_NODE_MAP,
  FCAP_CENTER,
  type CampusNode,
} from '../data/campusFcap';
import type { ComputedRoute } from '../utils/dijkstra';

interface MapViewProps {
  route: ComputedRoute | null;
  currentNodeId: string;
  onSelectNodeAsOrigin?: (nodeId: string) => void;
}

function createKeyNodeIcon(isOrigin: boolean, isDestination: boolean): L.DivIcon {
  const bg = isOrigin ? '#0284c7' : isDestination ? '#16a34a' : '#2563eb';
  const badge = isOrigin ? 'INÍCIO' : isDestination ? 'FIM' : '';

  return L.divIcon({
    className: 'custom-campus-marker',
    html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
      <div style="width:24px;height:24px;border-radius:9999px;background:${bg};border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>
      ${
        badge
          ? `<span style="margin-top:2px;padding:1px 5px;border-radius:4px;background:${bg};color:#fff;font-size:10px;font-weight:800;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.3);">${badge}</span>`
          : ''
      }
    </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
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
      map.setView([route.nodes[0].lat, route.nodes[0].lng], 18, { animate: true });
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

export function MapView({ route, currentNodeId, onSelectNodeAsOrigin }: MapViewProps) {
  const currentNode = CAMPUS_NODE_MAP[currentNodeId] ?? CAMPUS_NODES[0];

  const routeSegments = useMemo(() => {
    if (!route) return [];
    return route.edges
      .map((edge, idx) => {
        const fromNode = CAMPUS_NODE_MAP[edge.from];
        const toNode = CAMPUS_NODE_MAP[edge.to];
        if (!fromNode || !toNode) return null;
        return {
          key: `${edge.from}-${edge.to}-${idx}`,
          positions: [
            [fromNode.lat, fromNode.lng],
            [toNode.lat, toNode.lng],
          ] as [[number, number], [number, number]],
          accessible: edge.accessible,
        };
      })
      .filter((seg): seg is NonNullable<typeof seg> => seg !== null);
  }, [route]);

  const renderNodeMarker = (node: CampusNode) => {
    const isBarrier = node.type === 'barrier' || Boolean(node.barrierCode);
    const isOrigin = route?.origin.id === node.id;
    const isDestination = route?.destination.id === node.id;

    const icon = isBarrier
      ? createBarrierIcon(node.barrierCode ?? '!')
      : createKeyNodeIcon(Boolean(isOrigin), Boolean(isDestination));

    return (
      <Marker key={node.id} position={[node.lat, node.lng]} icon={icon}>
        <Popup>
          <div className="min-w-[210px] space-y-1.5 text-sm">
            <div className="font-bold text-slate-900">{node.name}</div>
            {node.barrierAlert && (
              <div className="rounded bg-red-50 p-2 text-xs font-semibold text-red-800 border border-red-200">
                {node.barrierAlert}
              </div>
            )}
            {node.description && <p className="text-xs text-slate-600">{node.description}</p>}
            {node.qrCodeId && (
              <p className="text-[11px] font-mono text-slate-500">Totem QR: {node.qrCodeId}</p>
            )}
            {onSelectNodeAsOrigin && (
              <button
                type="button"
                onClick={() => onSelectNodeAsOrigin(node.id)}
                className="mt-1 w-full rounded bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Definir como Origem
              </button>
            )}
          </div>
        </Popup>
      </Marker>
    );
  };

  return (
    <div
      className="relative h-[380px] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm sm:h-[460px] lg:h-[540px]"
      aria-label="Mapa interativo do campus FCAP - UPE com rotas e barreiras de acessibilidade"
    >
      <MapContainer
        center={FCAP_CENTER}
        zoom={18}
        scrollWheelZoom
        className="h-full w-full"
      >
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
              weight: 6,
              opacity: 0.9,
              dashArray: seg.accessible ? undefined : '10, 8',
            }}
          />
        ))}

        {CAMPUS_NODES.map(renderNodeMarker)}

        {currentNode && (
          <Marker
            position={[currentNode.lat, currentNode.lng]}
            icon={USER_MARKER_ICON}
            zIndexOffset={1000}
          >
            <Popup>
              <div className="text-xs font-bold text-slate-900">
                Sua posição atual: {currentNode.name}
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Legenda flutuante do mapa */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap gap-2 rounded-xl bg-white/95 px-3 py-2 text-xs font-semibold text-slate-800 shadow-md backdrop-blur">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-blue-600 border border-white shadow" />
          Pontos-Chave
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-red-600 border border-yellow-300 shadow" />
          Barreiras P1–P6
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-5 rounded bg-emerald-600" />
          Rota Acessível
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-5 border-b-2 border-dashed border-red-600" />
          Trecho com Barreira
        </span>
      </div>
    </div>
  );
}
