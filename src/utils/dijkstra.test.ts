import { describe, expect, it } from 'vitest';
import { CAMPUS_NODES } from '../data/campusFcap';
import { findAccessibleRoute, findNearestCampusNode } from './dijkstra';

describe('Campus FCAP Graph & Dijkstra', () => {
  it('calcula rota entre quaisquer dois nós do campus', () => {
    for (const origin of CAMPUS_NODES) {
      for (const destination of CAMPUS_NODES) {
        const route = findAccessibleRoute(origin.id, destination.id, true);
        expect(route).not.toBeNull();
        expect(route!.nodes[0].id).toBe(origin.id);
        expect(route!.nodes[route!.nodes.length - 1].id).toBe(destination.id);
      }
    }
  });

  it('evita barreiras P2 e P3 quando avoidBarriers está ativo entre Portaria e Bloco Central', () => {
    const accessibleRoute = findAccessibleRoute('portaria', 'bloco_central', true);
    const shortRoute = findAccessibleRoute('portaria', 'bloco_central', false);

    expect(accessibleRoute).not.toBeNull();
    expect(shortRoute).not.toBeNull();

    // Rota curta passa pelas barreiras P2 e P3
    expect(shortRoute!.nodes.some((n) => n.id === 'p2_entrada' || n.id === 'p3_corredor')).toBe(
      true,
    );
    expect(shortRoute!.hasInaccessibleSegments).toBe(true);

    // Rota acessível contorna pela lateral oeste sem barreiras
    expect(accessibleRoute!.nodes.some((n) => n.type === 'barrier')).toBe(false);
    expect(accessibleRoute!.hasInaccessibleSegments).toBe(false);
    expect(accessibleRoute!.barrierNodes).toHaveLength(0);
    expect(accessibleRoute!.totalDistanceMeters).toBeGreaterThan(shortRoute!.totalDistanceMeters);
  });

  it('evita barreiras P1, P3 e P6 entre Portaria e Biblioteca quando avoidBarriers está ativo', () => {
    const accessibleRoute = findAccessibleRoute('portaria', 'biblioteca', true);
    expect(accessibleRoute).not.toBeNull();
    expect(accessibleRoute!.hasInaccessibleSegments).toBe(false);
    expect(accessibleRoute!.barrierNodes).toHaveLength(0);
  });

  it('retorna fallback com aviso quando o destino é uma própria barreira (Xerox P4)', () => {
    const route = findAccessibleRoute('portaria', 'p4_xerox', true);
    expect(route).not.toBeNull();
    expect(route!.hasInaccessibleSegments).toBe(true);
    expect(route!.barrierNodes.some((b) => b.barrierCode === 'P4')).toBe(true);
  });

  it('encontra o nó mais próximo via coordenadas GPS', () => {
    const nearest = findNearestCampusNode(-8.06113, -34.90372);
    expect(nearest).not.toBeNull();
    expect(nearest!.node.id).toBe('portaria');
    expect(nearest!.distanceMeters).toBeLessThan(5);
  });
});
