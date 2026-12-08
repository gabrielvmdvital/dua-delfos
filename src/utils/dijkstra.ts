import {
  CAMPUS_EDGES,
  CAMPUS_NODES,
  FLOOR_LABELS,
  type CampusEdge,
  type CampusNode,
  type FloorLevel,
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
  floorsVisited: FloorLevel[];
  usesElevator: boolean;
  usesStairs: boolean;
}

const INACCESSIBLE_EDGE_PENALTY = 10000;

/**
 * Calcula a menor rota (inclusive multi-andar) entre dois nós do campus usando Dijkstra.
 * Quando `avoidBarriers` é true, arestas com `accessible: false` (barreiras P1–P6 ou escadas)
 * recebem penalidade alta para priorizar trajetos acessíveis e elevadores do Bloco C.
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
    const isBarrier = origin.type === 'barrier' || Boolean(origin.barrierCode);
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
          instruction: `Você já está no destino: ${origin.name} (${origin.block} — ${FLOOR_LABELS[origin.floor]}).`,
          distanceFromPrevMeters: 0,
          isBarrier,
          barrierAlert: origin.barrierAlert,
          librasCue: 'chegou',
        },
      ],
      totalDistanceMeters: 0,
      barrierNodes: isBarrier ? [origin] : [],
      hasInaccessibleSegments: false,
      avoidBarriersRequested: avoidBarriers,
      floorsVisited: [origin.floor],
      usesElevator: false,
      usesStairs: false,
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
    const isStairTransition = edgeFromPrev?.transitionType === 'stairs' && !edgeFromPrev.accessible;
    const isBarrier =
      node.type === 'barrier' || Boolean(node.barrierCode) || Boolean(isStairTransition);

    let instruction: string;
    if (index === 0) {
      instruction = `Ponto de partida: ${node.name} (${node.block} — ${FLOOR_LABELS[node.floor]}).`;
    } else if (isLast) {
      instruction = `${edgeFromPrev!.instruction} Você chegou ao destino: ${node.name}.`;
    } else {
      instruction = edgeFromPrev!.instruction;
    }

    let librasCue: LibrasCue = 'seguir';
    if (isLast) {
      librasCue = 'chegou';
    } else if (edgeFromPrev?.directionCue === 'subir' || edgeFromPrev?.directionCue === 'descer') {
      librasCue = edgeFromPrev.directionCue;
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
      barrierAlert:
        node.barrierAlert ??
        (isStairTransition
          ? 'Atenção: este trecho utiliza escadas (sem elevador ou plataforma elevatória neste bloco).'
          : undefined),
      librasCue,
    };
  });

  const totalDistanceMeters = pathEdges.reduce((sum, edge) => sum + edge.distanceMeters, 0);
  const barrierNodes = pathNodes.filter(
    (n, idx) =>
      n.type === 'barrier' ||
      Boolean(n.barrierCode) ||
      (idx > 0 && pathEdges[idx - 1]?.transitionType === 'stairs' && !pathEdges[idx - 1]?.accessible),
  );
  const hasInaccessibleSegments = pathEdges.some((e) => !e.accessible);
  const floorsVisited = Array.from(new Set(pathNodes.map((n) => n.floor))).sort((a, b) => a - b);
  const usesElevator = pathEdges.some((e) => e.transitionType === 'elevator');
  const usesStairs = pathEdges.some((e) => e.transitionType === 'stairs');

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
    floorsVisited,
    usesElevator,
    usesStairs,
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
 * Encontra o nó térreo do campus mais próximo de uma coordenada GPS.
 */
export function findNearestCampusNode(
  lat: number,
  lng: number,
  nodes: CampusNode[] = CAMPUS_NODES,
): { node: CampusNode; distanceMeters: number } | null {
  const groundNodes = nodes.filter((n) => n.floor === 0);
  const candidates = groundNodes.length > 0 ? groundNodes : nodes;
  if (candidates.length === 0) return null;

  let nearest = candidates[0];
  let bestDistance = haversineDistanceMeters(lat, lng, nearest.lat, nearest.lng);

  for (let i = 1; i < candidates.length; i++) {
    const candidate = candidates[i];
    const dist = haversineDistanceMeters(lat, lng, candidate.lat, candidate.lng);
    if (dist < bestDistance) {
      bestDistance = dist;
      nearest = candidate;
    }
  }

  return { node: nearest, distanceMeters: Math.round(bestDistance) };
}
