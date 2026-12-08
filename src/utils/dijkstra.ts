import {
  CAMPUS_EDGES,
  CAMPUS_NODES,
  type CampusEdge,
  type CampusNode,
  type LibrasCue,
} from '../data/campusFcap';

export interface RouteStep {
  stepIndex: number;
  node: CampusNode;
  edgeFromPrev: CampusEdge | null;
  instruction: string;
  distanceFromPrevMeters: number;
  isBarrier: boolean;
  barrierAlert?: string;
  librasCue: LibrasCue;
}

export interface ComputedRoute {
  origin: CampusNode;
  destination: CampusNode;
  nodes: CampusNode[];
  edges: CampusEdge[];
  steps: RouteStep[];
  totalDistanceMeters: number;
  barrierNodes: CampusNode[];
  hasInaccessibleSegments: boolean;
  avoidBarriersRequested: boolean;
}

const INACCESSIBLE_EDGE_PENALTY = 10000;

/**
 * Calcula a menor rota entre dois nós do campus usando Dijkstra.
 * Quando `avoidBarriers` é true, arestas com `accessible: false` recebem
 * penalidade alta para priorizar trajetos acessíveis, mantendo fallback caso
 * o próprio destino/origem só seja alcançável por trecho com barreira.
 */
export function findAccessibleRoute(
  originId: string,
  destinationId: string,
  avoidBarriers: boolean,
  nodes: CampusNode[] = CAMPUS_NODES,
  edges: CampusEdge[] = CAMPUS_EDGES,
): ComputedRoute | null {
  const nodeMap = new Map<string, CampusNode>(nodes.map((node) => [node.id, node]));
  const origin = nodeMap.get(originId);
  const destination = nodeMap.get(destinationId);

  if (!origin || !destination) {
    return null;
  }

  if (originId === destinationId) {
    return {
      origin,
      destination,
      nodes: [origin],
      edges: [],
      steps: [
        {
          stepIndex: 0,
          node: origin,
          edgeFromPrev: null,
          instruction: `Você já está no destino: ${origin.name}.`,
          distanceFromPrevMeters: 0,
          isBarrier: origin.type === 'barrier',
          barrierAlert: origin.barrierAlert,
          librasCue: 'chegou',
        },
      ],
      totalDistanceMeters: 0,
      barrierNodes: origin.type === 'barrier' ? [origin] : [],
      hasInaccessibleSegments: false,
      avoidBarriersRequested: avoidBarriers,
    };
  }

  const adjacency = new Map<string, CampusEdge[]>();
  for (const node of nodes) {
    adjacency.set(node.id, []);
  }
  for (const edge of edges) {
    const list = adjacency.get(edge.from);
    if (list) {
      list.push(edge);
    }
  }

  const distances = new Map<string, number>();
  const previousEdge = new Map<string, CampusEdge>();
  const unvisited = new Set<string>();

  for (const node of nodes) {
    distances.set(node.id, Infinity);
    unvisited.add(node.id);
  }
  distances.set(originId, 0);

  while (unvisited.size > 0) {
    let currentId: string | null = null;
    let smallestDistance = Infinity;

    for (const candidateId of unvisited) {
      const dist = distances.get(candidateId) ?? Infinity;
      if (dist < smallestDistance) {
        smallestDistance = dist;
        currentId = candidateId;
      }
    }

    if (currentId === null || smallestDistance === Infinity) {
      break;
    }

    if (currentId === destinationId) {
      break;
    }

    unvisited.delete(currentId);

    const neighbors = adjacency.get(currentId) ?? [];
    for (const edge of neighbors) {
      if (!unvisited.has(edge.to)) continue;

      const penalty = avoidBarriers && !edge.accessible ? INACCESSIBLE_EDGE_PENALTY : 0;
      const candidateWeight = smallestDistance + edge.distanceMeters + penalty;
      const currentBest = distances.get(edge.to) ?? Infinity;

      if (candidateWeight < currentBest) {
        distances.set(edge.to, candidateWeight);
        previousEdge.set(edge.to, edge);
      }
    }
  }

  if (!previousEdge.has(destinationId)) {
    return null;
  }

  // Reconstrói o caminho do destino até a origem
  const pathEdges: CampusEdge[] = [];
  const pathNodes: CampusNode[] = [];
  let cursor = destinationId;

  while (cursor !== originId) {
    const node = nodeMap.get(cursor);
    const edge = previousEdge.get(cursor);
    if (!node || !edge) return null;
    pathNodes.unshift(node);
    pathEdges.unshift(edge);
    cursor = edge.from;
  }
  pathNodes.unshift(origin);

  const steps: RouteStep[] = pathNodes.map((node, index) => {
    const edgeFromPrev = index === 0 ? null : pathEdges[index - 1];
    const isLast = index === pathNodes.length - 1;
    const isBarrier = node.type === 'barrier' || Boolean(node.barrierCode);

    let instruction: string;
    if (index === 0) {
      instruction = `Ponto de partida: ${node.name}.`;
    } else if (isLast) {
      instruction = `${edgeFromPrev!.instruction} Você chegou ao destino: ${node.name}.`;
    } else {
      instruction = edgeFromPrev!.instruction;
    }

    let librasCue: LibrasCue = 'seguir';
    if (isLast) {
      librasCue = 'chegou';
    } else if (isBarrier) {
      librasCue = 'atencao';
    } else if (edgeFromPrev) {
      librasCue = edgeFromPrev.directionCue;
    } else if (node.librasCue) {
      librasCue = node.librasCue;
    }

    return {
      stepIndex: index,
      node,
      edgeFromPrev,
      instruction,
      distanceFromPrevMeters: edgeFromPrev ? edgeFromPrev.distanceMeters : 0,
      isBarrier,
      barrierAlert: node.barrierAlert,
      librasCue,
    };
  });

  const totalDistanceMeters = pathEdges.reduce((sum, edge) => sum + edge.distanceMeters, 0);
  const barrierNodes = pathNodes.filter((n) => n.type === 'barrier' || Boolean(n.barrierCode));
  const hasInaccessibleSegments = pathEdges.some((e) => !e.accessible);

  return {
    origin,
    destination,
    nodes: pathNodes,
    edges: pathEdges,
    steps,
    totalDistanceMeters,
    barrierNodes,
    hasInaccessibleSegments,
    avoidBarriersRequested: avoidBarriers,
  };
}

/**
 * Calcula distância aproximada em metros entre duas coordenadas (fórmula de Haversine).
 */
export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Encontra o nó do campus mais próximo de uma coordenada GPS.
 */
export function findNearestCampusNode(
  lat: number,
  lng: number,
  nodes: CampusNode[] = CAMPUS_NODES,
): { node: CampusNode; distanceMeters: number } | null {
  if (nodes.length === 0) return null;

  let nearest = nodes[0];
  let bestDistance = haversineDistanceMeters(lat, lng, nearest.lat, nearest.lng);

  for (let i = 1; i < nodes.length; i++) {
    const candidate = nodes[i];
    const dist = haversineDistanceMeters(lat, lng, candidate.lat, candidate.lng);
    if (dist < bestDistance) {
      bestDistance = dist;
      nearest = candidate;
    }
  }

  return { node: nearest, distanceMeters: Math.round(bestDistance) };
}
